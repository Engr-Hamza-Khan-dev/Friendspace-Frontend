'use client';

import { BellOff } from 'lucide-react';
import { UserAvatar } from '@/components/atoms/user-avatar';
import { UnreadBadge } from '@/components/atoms/unread-badge';
import { cn } from '@/lib/utils';
import type { Conversation, User } from '@/types';

interface ConversationItemProps {
  conversation: Conversation;
  otherUser?: User;
  isSelected: boolean;
  onClick: () => void;
}

export function ConversationItem({
  conversation,
  otherUser,
  isSelected,
  onClick,
}: ConversationItemProps) {
  const title =
    conversation.type === 'group'
      ? conversation.name
      : otherUser?.name || 'Unknown User';

  const avatar =
    conversation.type === 'group'
      ? conversation.avatar || conversation.name.slice(0, 2).toUpperCase()
      : otherUser?.avatar || 'U';

  const isOnline =
    conversation.type === 'direct' ? Boolean(otherUser?.online) : false;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors',
        isSelected
          ? 'bg-[#DCFCE7]/70'
          : 'hover:bg-[#F8FAFC]'
      )}
    >
      <UserAvatar
        src={avatar}
        name={title}
        size="md"
        online={isOnline}
        isGroup={conversation.type === 'group'}
      />

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span
            className={cn(
              'text-sm font-semibold truncate',
              isSelected ? 'text-[#15803D]' : 'text-[#172033]'
            )}
          >
            {title}
          </span>
          <span className="text-[11px] text-[#64748B] shrink-0">
            {conversation.lastMessageTime || ''}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 mt-0.5">
          <p className="text-xs text-[#64748B] truncate">
            {conversation.lastMessage || 'No messages yet'}
          </p>
          <div className="flex items-center gap-1.5 shrink-0">
            {conversation.muted && (
              <BellOff className="w-3.5 h-3.5 text-[#64748B]" />
            )}
            {conversation.unreadCount > 0 && (
              <UnreadBadge count={conversation.unreadCount} />
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
