'use client';

import {
  Bell,
  BellOff,
  Mail,
  Search,
  Trash2,
  User as UserIcon,
} from 'lucide-react';
import { UserAvatar } from '@/components/atoms/user-avatar';
import { Button } from '@/components/ui/button';
import type { User } from '@/types';

interface ContactDetailsPanelProps {
  contact: User;
  muted?: boolean;
  onToggleMute: () => void;
  onSearchClick: () => void;
  onClearChat: () => void;
}

export function ContactDetailsPanel({
  contact,
  muted = false,
  onToggleMute,
  onSearchClick,
  onClearChat,
}: ContactDetailsPanelProps) {
  return (
    <div className="flex h-full w-full flex-col overflow-y-auto bg-[#F8FAFC] p-4 space-y-4">
      {/* Contact Overview */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 text-center shadow-2xs">
        <div className="flex justify-center">
          <UserAvatar
            name={contact.name}
            initials={contact.avatar}
            online={contact.online}
            size="lg"
          />
        </div>
        <h3 className="mt-3 text-base font-bold text-[#172033]">
          {contact.name}
        </h3>
        <p className="text-xs text-[#64748B]">{contact.username}</p>
        <p className="mt-1 text-xs font-medium text-[#16A34A]">
          {contact.online
            ? 'Online'
            : `Last seen ${contact.lastSeen ?? 'recently'}`}
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#E5E7EB]/70 pt-3">
          <button
            type="button"
            onClick={onSearchClick}
            className="flex flex-col items-center gap-1 rounded-xl p-2 text-xs font-medium text-[#172033] hover:bg-[#F8FAFC]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F8FAFC] border border-[#E5E7EB]">
              <Search className="h-4 w-4" />
            </span>
            Search
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="flex flex-col items-center gap-1 rounded-xl p-2 text-xs font-medium text-[#172033] hover:bg-[#F8FAFC]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F8FAFC] border border-[#E5E7EB]">
              {muted ? (
                <Bell className="h-4 w-4 text-[#16A34A]" />
              ) : (
                <BellOff className="h-4 w-4" />
              )}
            </span>
            {muted ? 'Unmute' : 'Mute'}
          </button>
        </div>
      </div>

      {/* Contact Info */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 space-y-3 shadow-2xs">
        <h4 className="text-sm font-bold text-[#172033]">About</h4>
        {contact.bio && (
          <p className="text-xs text-[#172033] leading-relaxed">{contact.bio}</p>
        )}
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <Mail className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{contact.email}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-[#64748B]">
          <UserIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{contact.username}</span>
        </div>
      </div>

      {/* Actions */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-4 shadow-2xs">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onClearChat}
          className="w-full text-[#EF4444] border-[#EF4444]/30 hover:bg-red-50"
        >
          <Trash2 className="h-4 w-4 mr-1.5" />
          Clear Conversation
        </Button>
      </div>
    </div>
  );
}
