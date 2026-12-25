'use client';

import { Video, Phone, Search, MoreVertical, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { UserAvatar } from '@/components/atoms/user-avatar';
import { cn } from '@/lib/utils';
import type { Conversation, User } from '@/types';

export interface ChatHeaderProps {
  conversation: Conversation;
  otherUser?: User;
  onToggleDetails: () => void;
  onOpenAISummary?: () => void;
  onSearchClick?: () => void;
  isDetailsOpen?: boolean;
}

export function ChatHeader({
  conversation,
  otherUser,
  onToggleDetails,
  onOpenAISummary,
  onSearchClick,
  isDetailsOpen = false,
}: ChatHeaderProps) {
  const isGroup = conversation.type === 'group';
  const title = isGroup ? conversation.name : otherUser?.name || 'Unknown';
  const subtitle = isGroup
    ? `${conversation.participantIds.length} members`
    : otherUser?.online
      ? 'Online'
      : `Last seen ${otherUser?.lastSeen || 'recently'}`;

  return (
    <div className="h-16 px-4 flex items-center justify-between bg-white">
      <button
        type="button"
        onClick={onToggleDetails}
        className="flex items-center gap-3 min-w-0 text-left hover:opacity-90 transition-opacity"
      >
        <UserAvatar
          name={title}
          size="md"
          online={!isGroup && otherUser?.online}
          isGroup={isGroup}
        />
        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[#172033] truncate">{title}</h2>
          <p className="text-xs text-[#64748B] truncate">{subtitle}</p>
        </div>
      </button>

      <div className="flex items-center gap-1">
        {isGroup && onOpenAISummary && (
          <button
            type="button"
            onClick={onOpenAISummary}
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 mr-1 rounded-lg bg-[#DCFCE7] text-[#15803D] hover:bg-[#16A34A] hover:text-white text-xs font-semibold transition-colors"
            title="AI Summary"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Summarize</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => toast.info(`Starting video call with ${title}...`)}
          className="p-2 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC] transition-colors"
          aria-label="Video call"
        >
          <Video className="w-[18px] h-[18px]" />
        </button>

        <button
          type="button"
          onClick={() => toast.info(`Starting voice call with ${title}...`)}
          className="p-2 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC] transition-colors"
          aria-label="Voice call"
        >
          <Phone className="w-[18px] h-[18px]" />
        </button>

        <button
          type="button"
          onClick={onSearchClick}
          className="p-2 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC] transition-colors"
          aria-label="Search conversation"
        >
          <Search className="w-[18px] h-[18px]" />
        </button>

        <button
          type="button"
          onClick={onToggleDetails}
          className={cn(
            'p-2 rounded-lg transition-colors',
            isDetailsOpen
              ? 'bg-[#DCFCE7] text-[#15803D]'
              : 'text-[#64748B] hover:text-[#172033] hover:bg-[#F8FAFC]'
          )}
          aria-label="Conversation details"
        >
          <MoreVertical className="w-[18px] h-[18px]" />
        </button>
      </div>
    </div>
  );
}
