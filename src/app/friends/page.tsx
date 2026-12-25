'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  Users,
  Menu,
  UserPlus,
  MessageSquare,
  Check,
  X,
  Clock,
} from 'lucide-react';
import { AppSidebar } from '@/components/organisms/app-sidebar';
import { SearchInput } from '@/components/molecules/search-input';
import { UserAvatar } from '@/components/atoms/user-avatar';
import { IconButton } from '@/components/atoms/icon-button';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useApp } from '@/context/app-provider';
import { getUserById, mockUsers } from '@/data/mock-users';
import { usersApi } from '@/lib/api';
import { mapBackendUser } from '@/lib/mappers';
import type { User } from '@/types';
import { cn } from '@/lib/utils';

type FriendsTab = 'all' | 'received' | 'sent';

export default function FriendsPage() {
  const router = useRouter();
  const {
    user,
    friendIds,
    friendRequests,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    cancelFriendRequest,
    startDirectConversation,
    totalUnreadCount,
  } = useApp();

  const [activeTab, setActiveTab] = useState<FriendsTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [addFriendOpen, setAddFriendOpen] = useState(false);
  const [discoverQuery, setDiscoverQuery] = useState('');

  const handleNavClick = (section: string) => {
    router.push(section === 'chats' ? '/' : `/${section}`);
  };

  const friendsList = friendIds
    .map((id) => getUserById(id))
    .filter((u): u is NonNullable<typeof u> => Boolean(u))
    .filter(
      (u) =>
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.username.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const receivedRequests = friendRequests.filter(
    (r) => r.direction === 'received' && r.status === 'pending'
  );
  const sentRequests = friendRequests.filter(
    (r) => r.direction === 'sent' && r.status === 'pending'
  );

  const [backendDiscoverUsers, setBackendDiscoverUsers] = useState<User[]>([]);
  const isBackendEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  useEffect(() => {
    if (!isBackendEnabled) return;
    const q = discoverQuery.trim();
    if (!q) {
      setBackendDiscoverUsers([]);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await usersApi.search(q);
        if (!cancelled && res.data) {
          const rawData = res.data as unknown as
            | Record<string, unknown>[]
            | { users?: Record<string, unknown>[] };
          const list = Array.isArray(rawData) ? rawData : rawData.users || [];
          setBackendDiscoverUsers(list.map(mapBackendUser));
        }
      } catch {
        // Keep current results on transient error
      }
    }, 250);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isBackendEnabled, discoverQuery]);

  const discoverableUsers = isBackendEnabled
    ? backendDiscoverUsers.filter(
        (u) => u.id !== user.id && !friendIds.includes(u.id)
      )
    : mockUsers.filter(
        (u) =>
          u.id !== user.id &&
          !friendIds.includes(u.id) &&
          (u.name.toLowerCase().includes(discoverQuery.toLowerCase()) ||
            u.username.toLowerCase().includes(discoverQuery.toLowerCase()))
      );

  const handleMessageFriend = (friendId: string) => {
    startDirectConversation(friendId);
    router.push('/');
  };

  return (
    <div className="h-screen flex overflow-hidden bg-white">
      <div className="hidden lg:block lg:w-[15%] lg:min-w-[200px] lg:max-w-[240px] shrink-0 h-full">
        <AppSidebar
          currentUser={user}
          activeSection="friends"
          onSectionChange={handleNavClick}
          unreadChatsCount={totalUnreadCount}
          open={true}
        />
      </div>

      <div className="lg:hidden">
        <AppSidebar
          currentUser={user}
          activeSection="friends"
          onSectionChange={handleNavClick}
          onClose={() => setSidebarOpen(false)}
          unreadChatsCount={totalUnreadCount}
          open={sidebarOpen}
        />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden bg-[#F8FAFC]">
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="lg:hidden">
              <IconButton
                icon={<Menu className="w-5 h-5" />}
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
              />
            </div>
            <div>
              <h1 className="text-xl font-bold text-[#172033]">Friends</h1>
              <p className="text-xs text-[#64748B]">
                {friendIds.length} friends • {receivedRequests.length} pending
                requests
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex-1 sm:w-64">
              <SearchInput
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search friends..."
              />
            </div>
            <Button
              onClick={() => setAddFriendOpen(true)}
              className="bg-[#16A34A] hover:bg-[#15803D] text-white shrink-0"
              size="sm"
            >
              <UserPlus className="w-4 h-4 mr-1.5" />
              Add Friend
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 bg-white border-b border-[#E5E7EB] flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('all')}
            className={cn(
              'px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors',
              activeTab === 'all'
                ? 'border-[#16A34A] text-[#16A34A]'
                : 'border-transparent text-[#64748B] hover:text-[#172033]'
            )}
          >
            All Friends ({friendIds.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('received')}
            className={cn(
              'px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors',
              activeTab === 'received'
                ? 'border-[#16A34A] text-[#16A34A]'
                : 'border-transparent text-[#64748B] hover:text-[#172033]'
            )}
          >
            Requests Received ({receivedRequests.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('sent')}
            className={cn(
              'px-3.5 py-2 text-xs font-semibold border-b-2 transition-colors',
              activeTab === 'sent'
                ? 'border-[#16A34A] text-[#16A34A]'
                : 'border-transparent text-[#64748B] hover:text-[#172033]'
            )}
          >
            Requests Sent ({sentRequests.length})
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {activeTab === 'all' && (
            <>
              {friendsList.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-xl border border-[#E5E7EB]">
                  <Users className="w-10 h-10 text-[#64748B] mx-auto mb-2 opacity-60" />
                  <p className="text-sm font-semibold text-[#172033]">
                    No friends found
                  </p>
                  <p className="text-xs text-[#64748B] mt-1">
                    Try adjusting your search or add new friends.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {friendsList.map((friend) => (
                    <div
                      key={friend.id}
                      className="p-4 rounded-xl bg-white border border-[#E5E7EB] flex items-center justify-between gap-3 hover:border-[#16A34A]/40 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <UserAvatar
                          name={friend.name}
                          size="md"
                          online={friend.online}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#172033] truncate">
                            {friend.name}
                          </p>
                          <p className="text-xs text-[#64748B] truncate">
                            {friend.username}
                          </p>
                          <p className="text-[11px] text-[#64748B] mt-0.5">
                            {friend.online ? (
                              <span className="text-[#16A34A] font-medium">
                                Online
                              </span>
                            ) : (
                              `Last seen ${friend.lastSeen || 'recently'}`
                            )}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleMessageFriend(friend.id)}
                        className="shrink-0 border-[#E5E7EB] hover:bg-[#DCFCE7]/50 hover:text-[#15803D] hover:border-[#16A34A]/40"
                      >
                        <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                        Message
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {activeTab === 'received' && (
            <div className="space-y-3 max-w-2xl">
              {receivedRequests.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-[#E5E7EB]">
                  <p className="text-sm font-semibold text-[#172033]">
                    No pending friend requests
                  </p>
                </div>
              ) : (
                receivedRequests.map((req) => {
                  const sender = getUserById(req.userId);
                  if (!sender) return null;
                  return (
                    <div
                      key={req.id}
                      className="p-4 rounded-xl bg-white border border-[#E5E7EB] flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <UserAvatar
                          name={sender.name}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#172033] truncate">
                            {sender.name}
                          </p>
                          <p className="text-xs text-[#64748B] truncate">
                            {sender.username}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          size="sm"
                          onClick={() => acceptFriendRequest(req.id)}
                          className="bg-[#16A34A] hover:bg-[#15803D] text-white"
                        >
                          <Check className="w-3.5 h-3.5 mr-1" />
                          Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => rejectFriendRequest(req.id)}
                        >
                          <X className="w-3.5 h-3.5 mr-1" />
                          Decline
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'sent' && (
            <div className="space-y-3 max-w-2xl">
              {sentRequests.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-[#E5E7EB]">
                  <p className="text-sm font-semibold text-[#172033]">
                    No sent friend requests
                  </p>
                </div>
              ) : (
                sentRequests.map((req) => {
                  const target = getUserById(req.userId);
                  if (!target) return null;
                  return (
                    <div
                      key={req.id}
                      className="p-4 rounded-xl bg-white border border-[#E5E7EB] flex items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <UserAvatar
                          name={target.name}
                          size="md"
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#172033] truncate">
                            {target.name}
                          </p>
                          <p className="text-xs text-[#64748B] truncate">
                            {target.username}
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => cancelFriendRequest(req.id)}
                      >
                        Cancel Request
                      </Button>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* Add Friend Dialog */}
      <Dialog open={addFriendOpen} onOpenChange={setAddFriendOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Find & Add Friends</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <SearchInput
              value={discoverQuery}
              onChange={(e) => setDiscoverQuery(e.target.value)}
              placeholder="Search by name or @username..."
            />
            <div className="space-y-2 max-h-72 overflow-y-auto">
              {discoverableUsers.length === 0 ? (
                <p className="text-xs text-[#64748B] text-center py-6">
                  No users found.
                </p>
              ) : (
                discoverableUsers.map((u) => {
                  const alreadySent = friendRequests.some(
                    (r) =>
                      r.userId === u.id &&
                      r.direction === 'sent' &&
                      r.status === 'pending'
                  );
                  return (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-[#E5E7EB] bg-[#F8FAFC]"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserAvatar name={u.name} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#172033] truncate">
                            {u.name}
                          </p>
                          <p className="text-xs text-[#64748B] truncate">
                            {u.username}
                          </p>
                        </div>
                      </div>
                      {alreadySent ? (
                        <Button size="sm" variant="outline" disabled>
                          <Clock className="w-3.5 h-3.5 mr-1" />
                          Request Sent
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          onClick={() => sendFriendRequest(u.id)}
                          className="bg-[#16A34A] hover:bg-[#15803D] text-white"
                        >
                          <UserPlus className="w-3.5 h-3.5 mr-1" />
                          Add Friend
                        </Button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
