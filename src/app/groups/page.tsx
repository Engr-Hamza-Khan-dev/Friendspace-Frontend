'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Menu, Users, MessageSquare } from 'lucide-react';
import { AppSidebar } from '@/components/organisms/app-sidebar';
import { SearchInput } from '@/components/molecules/search-input';
import { UserAvatar } from '@/components/atoms/user-avatar';
import { IconButton } from '@/components/atoms/icon-button';
import { Button } from '@/components/ui/button';
import { CreateGroupDialog } from '@/components/organisms/create-group-dialog';
import { useApp } from '@/context/app-provider';
import { mockUsers } from '@/data/mock-users';
import type { GroupConversation } from '@/types';

export default function GroupsPage() {
  const router = useRouter();
  const {
    user,
    conversations,
    setSelectedConversationId,
    createGroup,
    totalUnreadCount,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  const handleNavClick = (section: string) => {
    router.push(section === 'chats' ? '/' : `/${section}`);
  };

  const groups = conversations.filter(
    (c): c is GroupConversation => c.type === 'group'
  );

  const filteredGroups = groups.filter(
    (g) =>
      g.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (g.description || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleOpenGroup = (groupId: string) => {
    setSelectedConversationId(groupId);
    router.push('/');
  };

  return (
    <div className="h-screen flex overflow-hidden bg-white">
      <div className="hidden lg:block lg:w-[15%] lg:min-w-[200px] lg:max-w-[240px] shrink-0 h-full">
        <AppSidebar
          currentUser={user}
          activeSection="groups"
          onSectionChange={handleNavClick}
          unreadChatsCount={totalUnreadCount}
          open={true}
        />
      </div>

      <div className="lg:hidden">
        <AppSidebar
          currentUser={user}
          activeSection="groups"
          onSectionChange={handleNavClick}
          onClose={() => setSidebarOpen(false)}
          unreadChatsCount={totalUnreadCount}
          open={sidebarOpen}
        />
      </div>

      <div className="flex-1 flex flex-col overflow-hidden bg-[#F8FAFC]">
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
              <h1 className="text-xl font-bold text-[#172033]">My Groups</h1>
              <p className="text-xs text-[#64748B]">
                {groups.length} active group conversations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <div className="flex-1 sm:w-64">
              <SearchInput
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search groups..."
              />
            </div>
            <Button
              onClick={() => setCreateOpen(true)}
              className="bg-[#16A34A] hover:bg-[#15803D] text-white shrink-0"
              size="sm"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Create Group
            </Button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {filteredGroups.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-xl border border-[#E5E7EB]">
              <Users className="w-10 h-10 text-[#64748B] mx-auto mb-2 opacity-60" />
              <p className="text-sm font-semibold text-[#172033]">
                No groups found
              </p>
              <p className="text-xs text-[#64748B] mt-1">
                Create a new group to start collaborating.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredGroups.map((group) => (
                <div
                  key={group.id}
                  className="p-5 rounded-xl bg-white border border-[#E5E7EB] flex flex-col justify-between gap-4 hover:border-[#16A34A]/40 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <UserAvatar
                          name={group.name}
                          size="md"
                          isGroup
                        />
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[#172033] truncate">
                            {group.name}
                          </h3>
                          <p className="text-xs text-[#64748B]">
                            {group.participantIds.length} members
                          </p>
                        </div>
                      </div>
                      {group.lastMessageTime && (
                        <span className="text-[11px] text-[#64748B] shrink-0">
                          {group.lastMessageTime}
                        </span>
                      )}
                    </div>

                    {group.description && (
                      <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                        {group.description}
                      </p>
                    )}

                    {group.lastMessage && (
                      <p className="text-xs text-[#172033] bg-[#F8FAFC] px-3 py-2 rounded-lg border border-[#E5E7EB] truncate">
                        {group.lastMessage}
                      </p>
                    )}
                  </div>

                  <Button
                    size="sm"
                    onClick={() => handleOpenGroup(group.id)}
                    className="w-full bg-[#DCFCE7] hover:bg-[#16A34A] text-[#15803D] hover:text-white transition-colors"
                  >
                    <MessageSquare className="w-3.5 h-3.5 mr-1.5" />
                    Open Group
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CreateGroupDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreateGroup={(name, desc, memberIds) => {
          createGroup(name, desc, memberIds);
          setCreateOpen(false);
        }}
      />
    </div>
  );
}
