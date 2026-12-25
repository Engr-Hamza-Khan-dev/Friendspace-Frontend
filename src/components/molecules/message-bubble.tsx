'use client';

import { useState } from 'react';
import {
  Check,
  CheckCheck,
  FileText,
  ExternalLink,
  Sparkles,
  Download,
  Pencil,
  Trash2,
  ChevronDown,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { UserAvatar } from '@/components/atoms/user-avatar';
import { getSenderColor } from '@/data/mock-users';
import { cn } from '@/lib/utils';
import type { Message, User } from '@/types';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
  isGroup: boolean;
  sender?: User;
  showSenderInfo?: boolean;
  onOpenSummary?: (summaryId: string) => void;
  onEdit?: (messageId: string, content: string) => void;
  onDelete?: (messageId: string, scope?: 'me' | 'everyone') => void;
}

function formatMessageTime(isoString: string): string {
  if (!isoString) return '';
  const value = /^\d+$/.test(isoString) ? Number(isoString) : isoString;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function MessageBubble({
  message,
  isOwn,
  isGroup,
  sender,
  showSenderInfo = true,
  onOpenSummary,
  onEdit,
  onDelete,
}: MessageBubbleProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(message.content);
  const [menuOpen, setMenuOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  if (message.type === 'system') {
    return (
      <div className="flex justify-center my-3">
        <span className="px-3 py-1 rounded-full bg-white/80 border border-[#E5E7EB] text-[11px] font-medium text-[#64748B] shadow-2xs">
          {message.content}
        </span>
      </div>
    );
  }

  const timeLabel = formatMessageTime(message.createdAt);
  const senderColor = sender ? getSenderColor(sender.id) : 'text-[#16A34A]';

  return (
    <div
      className={cn(
        'flex items-end gap-2 group',
        isOwn ? 'justify-end' : 'justify-start',
        showSenderInfo ? 'mt-3' : 'mt-1'
      )}
    >
      {/* Avatar for incoming group messages */}
      {!isOwn && isGroup && (
        <div className="w-8 shrink-0">
          {showSenderInfo && sender ? (
            <UserAvatar
              src={sender.avatar}
              name={sender.name}
              size="sm"
              className="w-8 h-8"
            />
          ) : null}
        </div>
      )}

      <div
        className={cn(
          'relative max-w-[78%] sm:max-w-[68%] rounded-2xl px-3.5 py-2.5 shadow-2xs border',
          isOwn
            ? 'bg-[#D9FDD3] text-[#111B21] border-[#c6efc0]/80 rounded-br-sm'
            : 'bg-white text-[#111B21] border-[#E9EDEF] rounded-bl-sm'
        )}
      >
        {/* WhatsApp-style top-right chevron menu */}
        {(isOwn || onDelete) &&
          (onEdit || onDelete) &&
          !isEditing &&
          !(message as { isDeleted?: boolean }).isDeleted && (
          <div className="absolute top-1.5 right-1.5 z-10">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              title="Message options"
              className="hidden group-hover:inline-flex p-0.5 rounded-full bg-white/80 hover:bg-white text-[#54656F] hover:text-[#111B21] shadow-2xs"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-full mt-1 z-20 w-32 rounded-lg bg-white border border-[#E5E7EB] shadow-md py-1">
                {isOwn && onEdit && message.type === 'text' && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setEditValue(message.content);
                      setIsEditing(true);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs text-[#111B21] hover:bg-[#F0F2F5] flex items-center gap-2"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setConfirmDeleteOpen(true);
                    }}
                    className="w-full px-3 py-1.5 text-left text-xs text-red-600 hover:bg-red-50 flex items-center gap-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {/* Sender name in group chats */}
        {!isOwn && isGroup && showSenderInfo && sender && (
          <p className={cn('text-xs font-semibold mb-1', senderColor)}>
            {sender.name}
          </p>
        )}

        {/* File / PDF attachment */}
        {message.type === 'file' && message.attachment && (
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] mb-1.5">
            <div className="w-10 h-10 rounded-lg bg-[#16A34A] flex items-center justify-center shrink-0 text-white">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#172033] truncate">
                {message.attachment.name}
              </p>
              <p className="text-xs text-[#64748B]">
                {message.attachment.size}
              </p>
            </div>
            <button
              type="button"
              title="Download attachment"
              className="p-1.5 rounded-lg text-[#64748B] hover:text-[#172033] hover:bg-[#E5E7EB]/60 transition-colors"
            >
              <Download className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Shared link */}
        {message.type === 'link' && message.linkUrl && (
          <a
            href={message.linkUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E5E7EB] mb-1.5 hover:border-[#16A34A]/50 transition-colors"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#16A34A] truncate">
                {message.linkTitle || message.linkUrl}
              </p>
              <p className="text-[11px] text-[#64748B] truncate">
                {message.linkUrl}
              </p>
            </div>
            <ExternalLink className="w-4 h-4 text-[#64748B] shrink-0" />
          </a>
        )}

        {/* Shared AI Summary Card */}
        {message.type === 'summary' && message.sharedSummary && (
          <div className="p-3 rounded-xl bg-[#F8FAFC] border border-[#16A34A]/30 mb-1.5 space-y-2">
            <div className="flex items-center gap-1.5 text-[#16A34A]">
              <Sparkles className="w-4 h-4" />
              <span className="text-xs font-semibold">
                AI Summary • {message.sharedSummary.groupName}
              </span>
            </div>
            <p className="text-xs text-[#172033] leading-relaxed">
              {message.sharedSummary.summaryText}
            </p>
            <div className="flex items-center justify-between pt-1 border-t border-[#E5E7EB]">
              <span className="text-[11px] text-[#64748B]">
                {message.sharedSummary.keyPointsCount} key points •{' '}
                {message.sharedSummary.actionItemsCount} action items
              </span>
              {onOpenSummary && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenSummary(message.sharedSummary!.summaryId)
                  }
                  className="text-[11px] font-semibold text-[#16A34A] hover:underline"
                >
                  View
                </button>
              )}
            </div>
          </div>
        )}

        {/* Message text */}
        {message.type !== 'file' && (
          (message as { isDeleted?: boolean }).isDeleted ? (
            <p className="text-sm italic text-[#667781]">
              This message was deleted
            </p>
          ) : isEditing ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const trimmed = editValue.trim();
                if (trimmed && trimmed !== message.content) {
                  onEdit?.(message.id, trimmed);
                }
                setIsEditing(false);
              }}
              className="flex items-center gap-1.5"
            >
              <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setEditValue(message.content);
                    setIsEditing(false);
                  }
                }}
                autoFocus
                className="flex-1 min-w-[140px] px-2 py-1 text-sm bg-white border border-[#16A34A] rounded-lg focus:outline-none"
              />
              <button
                type="submit"
                className="px-2 py-1 text-xs font-semibold bg-[#16A34A] text-white rounded-lg"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditValue(message.content);
                  setIsEditing(false);
                }}
                className="px-2 py-1 text-xs text-[#64748B] hover:text-[#172033]"
              >
                Cancel
              </button>
            </form>
          ) : (
            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
              {message.content}
            </p>
          )
        )}

        {/* Timestamp, edited label & status */}
        <div
          className={cn(
            'flex items-center justify-end gap-1 mt-1',
            isOwn ? 'text-[#15803D]/80' : 'text-[#64748B]'
          )}
        >
          {(message as { edited?: boolean }).edited && (
            <span className="text-[10px] italic opacity-80">(edited)</span>
          )}
          <span className="text-[10px] leading-none">{timeLabel}</span>
          {isOwn && (
            <span className="inline-flex items-center">
              {message.status === 'read' ? (
                <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
            </span>
          )}
        </div>
      </div>

      {onDelete && (
        <Dialog open={confirmDeleteOpen} onOpenChange={setConfirmDeleteOpen}>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Delete message</DialogTitle>
              <DialogDescription>
                Choose how you want to delete this message.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter className="flex-col sm:flex-col gap-2">
              {isOwn && (
                <Button
                  type="button"
                  variant="destructive"
                  className="w-full"
                  onClick={() => {
                    onDelete(message.id, 'everyone');
                    setConfirmDeleteOpen(false);
                  }}
                >
                  Delete for everyone
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  onDelete(message.id, 'me');
                  setConfirmDeleteOpen(false);
                }}
              >
                Delete for me
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={() => setConfirmDeleteOpen(false)}
              >
                Cancel
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
