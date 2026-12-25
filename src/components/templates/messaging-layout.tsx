'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Menu, ChevronLeft, Search, X } from 'lucide-react';
import { AppSidebar } from '@/components/organisms/app-sidebar';
import { ConversationSidebar } from '@/components/organisms/conversation-sidebar';
import { ChatHeader } from '@/components/organisms/chat-header';
import { ChatWindow } from '@/components/organisms/chat-window';
import { ChatInputArea } from '@/components/organisms/chat-input-area';
import { GroupDetailsPanel } from '@/components/organisms/group-details-panel';
import { AISummaryPanel } from '@/components/organisms/ai-summary-panel';
import { CreateGroupDialog } from '@/components/organisms/create-group-dialog';
import { IconButton } from '@/components/atoms/icon-button';
import { useApp } from '@/context/app-provider';
import { getUserById, mockUsers } from '@/data/mock-users';

export function MessagingLayout() {
  const router = useRouter();
  const {
    user,
    conversations,
    selectedConversationId,
    setSelectedConversationId,
    messages,
    sendMessage,
    friendIds,
    friendRequests,
    sendFriendRequest,
    acceptFriendRequest,
    shareSummaryToChat,
    toggleMuteConversation,
    clearConversationMessages,
    createGroup,
    addGroupMembers,
    getSummaryForGroup,
    toggleActionItem,
    regenerateSummary,
    totalUnreadCount,
  } = useApp();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showCreateGroupDialog, setShowCreateGroupDialog] = useState(false);
  const [rightPanelMode, setRightPanelMode] = useState<'details' | 'summary' | 'none'>('details');
  const [showChatOnMobile, setShowChatOnMobile] = useState(false);
  const [showMobileSummary, setShowMobileSummary] = useState(false);
  const [showMobileDetails, setShowMobileDetails] = useState(false);
  const [chatSearchOpen, setChatSearchOpen] = useState(false);
  const [chatSearchQuery, setChatSearchQuery] = useState('');

  const handleSectionChange = (section: string) => {
    if (section === 'chats') {
      router.push('/');
    } else {
      router.push(`/${section}`);
    }
  };

  const selectedConversation = useMemo(
    () =>
      conversations.find((c) => c.id === selectedConversationId) ||
      conversations[0],
    [conversations, selectedConversationId]
  );

  const conversationMessages = useMemo(
    () =>
      selectedConversation
        ? messages.filter((m) => m.conversationId === selectedConversation.id)
        : [],
    [selectedConversation, messages]
  );

  const otherUser = useMemo(() => {
    if (!selectedConversation || selectedConversation.type !== 'direct') {
      return undefined;
    }
    const otherId = selectedConversation.participantIds.find(
      (id) => id !== user.id
    );
    return otherId ? getUserById(otherId) : undefined;
  }, [selectedConversation, user.id]);

  const activeSummary = useMemo(() => {
    if (!selectedConversation || selectedConversation.type !== 'group') {
      return undefined;
    }
    return getSummaryForGroup(selectedConversation.id);
  }, [selectedConversation, getSummaryForGroup]);

  const handleSelectConversation = (id: string) => {
    setSelectedConversationId(id);
    setShowChatOnMobile(true);
    setShowMobileSummary(false);
    setShowMobileDetails(false);
    setChatSearchOpen(false);
    setChatSearchQuery('');
  };

  const handleSendMessage = (content: string, attachment?: import('@/types').MessageAttachment) => {
    if (!selectedConversation) return;
    sendMessage(selectedConversation.id, content, attachment);
  };

  const handleCreateGroup = (
    name: string,
    description: string,
    memberIds: string[]
  ) => {
    createGroup(name, description, memberIds);
    setShowCreateGroupDialog(false);
    setShowChatOnMobile(true);
  };

  const handleOpenAISummary = () => {
    setRightPanelMode('summary');
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      setShowMobileSummary(true);
    }
  };

  return (
    <div className="h-screen w-full flex overflow-hidden bg-white">
      {/* 1. Navigation Sidebar (Desktop 15%) */}
      <div className="hidden lg:block lg:w-[15%] lg:min-w-[200px] lg:max-w-[240px] shrink-0 h-full">
        <AppSidebar
          currentUser={user}
          activeSection="chats"
          onSectionChange={handleSectionChange}
          unreadChatsCount={totalUnreadCount}
          open={true}
        />
      </div>

      {/* Mobile Navigation Drawer */}
      <div className="lg:hidden">
        <AppSidebar
          currentUser={user}
          activeSection="chats"
          onSectionChange={handleSectionChange}
          onClose={() => setSidebarOpen(false)}
          unreadChatsCount={totalUnreadCount}
          open={sidebarOpen}
        />
      </div>

      {/* 2. Conversation Sidebar (Desktop 22%) */}
      <div
        className={`${
          showChatOnMobile ? 'hidden md:flex' : 'flex'
        } w-full md:w-[300px] lg:w-[22%] lg:min-w-[270px] shrink-0 h-full flex-col border-r border-[#E5E7EB]`}
      >
        <div className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-[#E5E7EB] bg-white">
          <div className="flex items-center gap-2.5">
            <IconButton
              icon={<Menu className="w-5 h-5" />}
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
            />
            <span className="font-bold text-base text-[#172033]">
              FriendSpace
            </span>
          </div>
        </div>
        <ConversationSidebar
          conversations={conversations}
          selectedId={selectedConversation?.id ?? ''}
          onSelect={handleSelectConversation}
          onNewGroup={() => setShowCreateGroupDialog(true)}
          currentUserId={user.id}
        />
      </div>

      {/* 3. Main Chat Area (Desktop 39%) */}
      {selectedConversation && (
        <div
          className={`${
            showChatOnMobile ? 'flex' : 'hidden md:flex'
          } flex-1 min-w-0 h-full flex-col bg-white`}
        >
          {/* Mobile Full-Screen AI Summary */}
          {showMobileSummary && selectedConversation.type === 'group' ? (
            <div className="md:hidden h-full w-full">
              <AISummaryPanel
                summary={activeSummary}
                groupName={selectedConversation.name}
                onClose={() => setShowMobileSummary(false)}
                onToggleActionItem={toggleActionItem}
                onRegenerate={() =>
                  regenerateSummary(
                    selectedConversation.id,
                    selectedConversation.name
                  )
                }
                onShareSummary={(s) =>
                  shareSummaryToChat(selectedConversation.id, s)
                }
              />
            </div>
          ) : showMobileDetails ? (
            <div className="md:hidden h-full w-full flex flex-col">
              <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center gap-2">
                <IconButton
                  icon={<ChevronLeft className="w-5 h-5" />}
                  onClick={() => setShowMobileDetails(false)}
                  aria-label="Back to chat"
                />
                <span className="font-semibold text-sm text-[#172033]">
                  {selectedConversation.type === 'group'
                    ? 'Group Info'
                    : 'Contact Info'}
                </span>
              </div>
              <div className="flex-1 overflow-y-auto">
                <GroupDetailsPanel
                  conversation={selectedConversation}
                  otherUser={otherUser}
                  summary={activeSummary}
                  onOpenAISummary={() => {
                    setShowMobileDetails(false);
                    setShowMobileSummary(true);
                  }}
                  onToggleActionItem={toggleActionItem}
                  onAddMembers={addGroupMembers}
                  onToggleMute={toggleMuteConversation}
                  onSearchInChat={() => {
                    setShowMobileDetails(false);
                    setChatSearchOpen(true);
                  }}
                  onClearChat={clearConversationMessages}
                />
              </div>
            </div>
          ) : (
            <>
              <div className="flex items-center border-b border-[#E5E7EB] bg-white">
                <div className="md:hidden pl-2">
                  <IconButton
                    icon={<ChevronLeft className="w-5 h-5" />}
                    onClick={() => setShowChatOnMobile(false)}
                    aria-label="Back to conversations"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <ChatHeader
                    conversation={selectedConversation}
                    otherUser={otherUser}
                    onToggleDetails={() => {
                      if (window.innerWidth < 768) {
                        setShowMobileDetails(true);
                      } else {
                        setRightPanelMode((prev) =>
                          prev === 'details' ? 'none' : 'details'
                        );
                      }
                    }}
                    onOpenAISummary={handleOpenAISummary}
                    onSearchClick={() => setChatSearchOpen((prev) => !prev)}
                    isDetailsOpen={rightPanelMode !== 'none'}
                  />
                </div>
              </div>

              {/* In-chat search bar */}
              {chatSearchOpen && (
                <div className="px-4 py-2 bg-[#F8FAFC] border-b border-[#E5E7EB] flex items-center gap-2">
                  <Search className="w-4 h-4 text-[#64748B]" />
                  <input
                    type="text"
                    value={chatSearchQuery}
                    onChange={(e) => setChatSearchQuery(e.target.value)}
                    placeholder="Search in conversation..."
                    className="flex-1 bg-transparent text-sm text-[#172033] placeholder:text-[#64748B] focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setChatSearchOpen(false);
                      setChatSearchQuery('');
                    }}
                    className="p-1 text-[#64748B] hover:text-[#172033]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <ChatWindow
                messages={conversationMessages}
                currentUserId={user.id}
                isGroup={selectedConversation.type === 'group'}
                searchQuery={chatSearchQuery}
                onOpenSummary={
                  selectedConversation.type === 'group'
                    ? handleOpenAISummary
                    : undefined
                }
              />

              {selectedConversation.type === 'direct' &&
              otherUser &&
              !friendIds.includes(otherUser.id) ? (
                <div className="px-4 py-3 bg-[#F8FAFC] border-t border-[#E5E7EB] flex items-center justify-between gap-3">
                  <p className="text-xs text-[#64748B]">
                    {(() => {
                      const incoming = friendRequests.find(
                        (r) =>
                          r.status === 'pending' &&
                          r.userId === otherUser.id &&
                          r.direction === 'received'
                      );
                      const outgoing = friendRequests.find(
                        (r) =>
                          r.status === 'pending' &&
                          r.userId === otherUser.id &&
                          r.direction === 'sent'
                      );
                      if (incoming) {
                        return `${otherUser.name} sent you a friend request. Accept it to start messaging.`;
                      }
                      if (outgoing) {
                        return `Friend request sent to ${otherUser.name}. You can message once they accept.`;
                      }
                      return `You must be friends with ${otherUser.name} to send messages.`;
                    })()}
                  </p>
                  {(() => {
                    const incoming = friendRequests.find(
                      (r) =>
                        r.status === 'pending' &&
                        r.userId === otherUser.id &&
                        r.direction === 'received'
                    );
                    const outgoing = friendRequests.find(
                      (r) =>
                        r.status === 'pending' &&
                        r.userId === otherUser.id &&
                        r.direction === 'sent'
                    );
                    if (incoming) {
                      return (
                        <button
                          type="button"
                          onClick={() => acceptFriendRequest(incoming.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors shrink-0"
                        >
                          Accept Request
                        </button>
                      );
                    }
                    if (!outgoing) {
                      return (
                        <button
                          type="button"
                          onClick={() => sendFriendRequest(otherUser.id)}
                          className="px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold transition-colors shrink-0"
                        >
                          Add Friend
                        </button>
                      );
                    }
                    return null;
                  })()}
                </div>
              ) : (
                <ChatInputArea onSendMessage={handleSendMessage} />
              )}
            </>
          )}
        </div>
      )}

      {/* 4. Contextual Details / AI Summary Panel (Desktop 24%) */}
      {selectedConversation && rightPanelMode !== 'none' && (
        <div className="hidden lg:block lg:w-[24%] lg:min-w-[320px] lg:max-w-[420px] shrink-0 h-full">
          {rightPanelMode === 'summary' &&
          selectedConversation.type === 'group' ? (
            <AISummaryPanel
              summary={activeSummary}
              groupName={selectedConversation.name}
              onClose={() => setRightPanelMode('details')}
              onToggleActionItem={toggleActionItem}
              onRegenerate={() =>
                regenerateSummary(
                  selectedConversation.id,
                  selectedConversation.name
                )
              }
              onShareSummary={(s) =>
                shareSummaryToChat(selectedConversation.id, s)
              }
            />
          ) : (
            <GroupDetailsPanel
              conversation={selectedConversation}
              otherUser={otherUser}
              summary={activeSummary}
              onOpenAISummary={() => setRightPanelMode('summary')}
              onToggleActionItem={toggleActionItem}
              onAddMembers={addGroupMembers}
              onToggleMute={toggleMuteConversation}
              onSearchInChat={() => setChatSearchOpen(true)}
              onClearChat={clearConversationMessages}
            />
          )}
        </div>
      )}

      <CreateGroupDialog
        open={showCreateGroupDialog}
        onOpenChange={setShowCreateGroupDialog}
        onCreateGroup={handleCreateGroup}
      />
    </div>
  );
}
