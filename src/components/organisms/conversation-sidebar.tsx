'use client';

import { useState, useMemo, useEffect } from 'react';
import { SquarePen, MessageSquare, UserPlus, Check, Clock, Loader2 } from 'lucide-react';
import { SearchInput } from '@/components/molecules/search-input';
import { ConversationItem } from '@/components/molecules/conversation-item';
import { UserAvatar } from '@/components/atoms/user-avatar';
import { useApp } from '@/context/app-provider';
import { usersApi } from '@/lib/api';
import { mapBackendUser } from '@/lib/mappers';
import { getUserById } from '@/data/mock-users';
import { cn } from '@/lib/utils';
import type { Conversation, User } from '@/types';

export interface ConversationSidebarProps {
  conversations: Conversation[];
  selectedId: string;
  onSelect: (id: string) => void;
  onNewGroup: () => void;
  currentUserId: string;
}

type FilterTab = 'all' | 'direct' | 'group';

export function ConversationSidebar({
  conversations,
  selectedId,
  onSelect,
  onNewGroup,
  currentUserId,
}: ConversationSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [searchedUsers, setSearchedUsers] = useState<User[]>([]);
  const [isSearchingUsers, setIsSearchingUsers] = useState(false);
  const isBackendEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);
  const {
    friendIds,
    friendRequests,
    sendFriendRequest,
    acceptFriendRequest,
    startDirectConversation,
  } = useApp();

  useEffect(() => {
    const q = searchQuery.trim();
    if (!q || q.length < 2 || !isBackendEnabled) {
      setSearchedUsers([]);
      setIsSearchingUsers(false);
      return;
    }

    let cancelled = false;
    setIsSearchingUsers(true);
    const timer = setTimeout(() => {
      usersApi
        .search(q, 1, 10)
        .then((res) => {
          if (cancelled) return;
          const raw = res.data as unknown;
          const list = Array.isArray(raw)
            ? raw
            : Array.isArray((raw as { users?: Record<string, unknown>[] })?.users)
            ? (raw as { users: Record<string, unknown>[] }).users
            : [];
          setSearchedUsers(
            list
              .map((u) => mapBackendUser(u))
              .filter((u) => u.id && u.id !== currentUserId)
          );
        })
        .catch(() => {
          if (!cancelled) setSearchedUsers([]);
        })
        .finally(() => {
          if (!cancelled) setIsSearchingUsers(false);
        });
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchQuery, isBackendEnabled, currentUserId]);

  const filtered = useMemo(() => {
    return conversations.filter((conv) => {
      if (filter === 'direct' && conv.type !== 'direct') return false;
      if (filter === 'group' && conv.type !== 'group') return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();

      if (conv.type === 'group') {
        return (
          conv.name.toLowerCase().includes(q) ||
          (conv.lastMessage || '').toLowerCase().includes(q)
        );
      }

      const otherId = conv.participantIds.find((id) => id !== currentUserId);
      const other = otherId ? getUserById(otherId) : undefined;
      return (
        (other?.name || '').toLowerCase().includes(q) ||
        (conv.lastMessage || '').toLowerCase().includes(q)
      );
    });
  }, [conversations, filter, searchQuery, currentUserId]);

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Header */}
      <div className="p-3.5 space-y-3 bg-[#F0F2F5] border-b border-[#E9EDEF]">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <SearchInput
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search chats or people..."
            />
          </div>
          <button
            type="button"
            onClick={onNewGroup}
            className="p-2 rounded-xl border border-[#E5E7EB] text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC] transition-colors shrink-0"
            title="New group"
            aria-label="New group"
          >
            <SquarePen className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'direct', label: 'Direct' },
              { id: 'group', label: 'Groups' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-semibold transition-colors',
                filter === tab.id
                  ? 'bg-[#00A884] text-white'
                  : 'bg-white text-[#54656F] hover:text-[#111B21]'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {searchQuery.trim().length >= 2 && (isSearchingUsers || searchedUsers.length > 0) && (
          <div className="mb-2 pb-2 border-b border-[#E5E7EB]/70">
            <div className="px-2.5 py-1 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
                People
              </span>
              {isSearchingUsers && (
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#16A34A]" />
              )}
            </div>
            <div className="space-y-1">
              {searchedUsers.map((user) => {
                const isFriend = friendIds.includes(user.id);
                const incomingReq = friendRequests.find(
                  (r) =>
                    r.status === 'pending' &&
                    r.userId === user.id &&
                    r.direction === 'received'
                );
                const outgoingReq = friendRequests.find(
                  (r) =>
                    r.status === 'pending' &&
                    r.userId === user.id &&
                    r.direction === 'sent'
                );

                return (
                  <div
                    key={user.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl hover:bg-[#F8FAFC] transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <UserAvatar
                        name={user.name}
                        src={user.avatar}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#172033] truncate">
                          {user.name}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {user.email || `@${user.username}`}
                        </p>
                      </div>
                    </div>

                    {isFriend ? (
                      <button
                        type="button"
                        onClick={() => startDirectConversation(user.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#DCFCE7] hover:bg-[#bbf7d0] text-[#15803D] text-[11px] font-semibold transition-colors shrink-0"
                      >
                        <MessageSquare className="w-3 h-3" />
                        Message
                      </button>
                    ) : incomingReq ? (
                      <button
                        type="button"
                        onClick={() => acceptFriendRequest(incomingReq.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-semibold transition-colors shrink-0"
                      >
                        <Check className="w-3 h-3" />
                        Accept
                      </button>
                    ) : outgoingReq ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#F1F5F9] text-[#64748B] text-[11px] font-medium shrink-0">
                        <Clock className="w-3 h-3" />
                        Pending
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => sendFriendRequest(user.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-semibold transition-colors shrink-0"
                      >
                        <UserPlus className="w-3 h-3" />
                        Add Friend
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <div className="text-center py-12 px-4">
            <MessageSquare className="w-8 h-8 text-[#64748B] mx-auto mb-2 opacity-50" />
            <p className="text-xs font-semibold text-[#172033]">
              No conversations found
            </p>
            <p className="text-[11px] text-[#64748B] mt-1">
              Try a different search or filter.
            </p>
          </div>
        ) : (
          filtered.map((conv) => {
            const otherId =
              conv.type === 'direct'
                ? conv.participantIds.find((id) => id !== currentUserId)
                : undefined;
            const other = otherId ? getUserById(otherId) : undefined;
            const title =
              conv.type === 'group' ? conv.name : other?.name || 'Unknown';
            const avatar =
              conv.type === 'group'
                ? conv.avatar || conv.name.slice(0, 2)
                : other?.avatar || 'U';

            return (
              <ConversationItem
                key={conv.id}
                conversation={conv}
                otherUser={other}
                isSelected={conv.id === selectedId}
                onClick={() => onSelect(conv.id)}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
