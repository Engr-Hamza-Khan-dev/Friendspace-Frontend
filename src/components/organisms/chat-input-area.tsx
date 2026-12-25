'use client';

import { MessageComposer } from '@/components/molecules/message-composer';
import { cn } from '@/lib/utils';
import type { MessageAttachment } from '@/types';

export interface ChatInputAreaProps {
  onSendMessage?: (message: string, attachment?: MessageAttachment) => void;
  disabled?: boolean;
  className?: string;
}

export function ChatInputArea({
  onSendMessage,
  disabled = false,
  className,
}: ChatInputAreaProps) {
  return (
    <div className={cn('bg-white border-t border-gray-200', className)}>
      <MessageComposer
        onSend={onSendMessage}
        disabled={disabled}
      />
    </div>
  );
}
