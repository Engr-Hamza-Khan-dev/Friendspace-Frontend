'use client';

import { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { MessageBubble } from '@/components/molecules/message-bubble';
import { useApp } from '@/context/app-provider';
import { getUserById } from '@/data/mock-users';
import type { Message } from '@/types';

interface ChatWindowProps {
  messages: Message[];
  currentUserId: string;
  isGroup: boolean;
  searchQuery?: string;
  onOpenSummary?: () => void;
}

export function ChatWindow({
  messages,
  currentUserId,
  isGroup,
  searchQuery = '',
  onOpenSummary,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const { editMessage, deleteMessage, unreadBannerCount } = useApp();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const filteredMessages = searchQuery.trim()
    ? messages.filter((m) =>
        m.content.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : messages;

  return (
    <div className="relative flex-1 overflow-y-auto chat-bg-pattern px-4 sm:px-6 py-4">
      {/* Mobile floating Summarize pill for group chats */}
      {isGroup && onOpenSummary && (
        <div className="md:hidden sticky top-0 z-10 flex justify-end pb-2 pointer-events-none">
          <button
            type="button"
            onClick={onOpenSummary}
            className="pointer-events-auto inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold shadow-md transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Summarize
          </button>
        </div>
      )}

      {filteredMessages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center py-12">
          <p className="text-sm font-medium text-[#64748B]">
            {searchQuery.trim()
              ? 'No messages match your search'
              : 'No messages yet. Say hello!'}
          </p>
        </div>
      ) : (
        <div className="max-w-3xl mx-auto space-y-0.5 pb-2">
          {(() => {
            let firstUnreadIdx = -1;
            if (unreadBannerCount > 0) {
              let remaining = unreadBannerCount;
              for (let i = filteredMessages.length - 1; i >= 0; i -= 1) {
                if (filteredMessages[i].senderId !== currentUserId) {
                  remaining -= 1;
                  if (remaining === 0) {
                    firstUnreadIdx = i;
                    break;
                  }
                }
              }
            }

            return filteredMessages.map((msg, idx) => {
              const prevMsg = idx > 0 ? filteredMessages[idx - 1] : undefined;
              const showSenderInfo =
                !prevMsg ||
                prevMsg.senderId !== msg.senderId ||
                prevMsg.type === 'system';

              return (
                <div key={msg.id}>
                  {idx === firstUnreadIdx && (
                    <div className="flex justify-center my-3">
                      <span className="px-3 py-1 rounded-full bg-white/95 border border-[#E9EDEF] text-[11px] font-semibold text-[#00A884] shadow-2xs">
                        {unreadBannerCount}{' '}
                        {unreadBannerCount === 1 ? 'Unread Message' : 'Unread Messages'}
                      </span>
                    </div>
                  )}
                  <MessageBubble
                    message={msg}
                    isOwn={msg.senderId === currentUserId}
                    isGroup={isGroup}
                    sender={getUserById(msg.senderId)}
                    showSenderInfo={showSenderInfo}
                    onOpenSummary={onOpenSummary ? () => onOpenSummary() : undefined}
                    onEdit={editMessage}
                    onDelete={deleteMessage}
                  />
                </div>
              );
            });
          })()}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
