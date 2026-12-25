'use client';

import { useState } from 'react';
import {
  MessageSquare,
  Users,
  UsersRound,
  Sparkles,
  Settings,
  ChevronDown,
  User,
  Palette,
  LogOut,
  X,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/context/app-provider';
import { AppLogo } from '@/components/atoms/app-logo';
import { UserAvatar } from '@/components/atoms/user-avatar';
import { UnreadBadge } from '@/components/atoms/unread-badge';
import { cn } from '@/lib/utils';
import type { CurrentUser } from '@/types';

interface AppSidebarProps {
  currentUser: CurrentUser;
  activeSection: string;
  onSectionChange: (section: string) => void;
  unreadChatsCount?: number;
  open?: boolean;
  onClose?: () => void;
}

const NAV_ITEMS = [
  { id: 'chats', label: 'Chats', icon: MessageSquare },
  { id: 'friends', label: 'Friends', icon: Users },
  { id: 'groups', label: 'Groups', icon: UsersRound },
  { id: 'ai-summary', label: 'AI Summary', icon: Sparkles },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function AppSidebar({
  currentUser,
  activeSection,
  onSectionChange,
  unreadChatsCount = 0,
  open = true,
  onClose,
}: AppSidebarProps) {
  const { logout } = useApp();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      {open && onClose && (
        <div
          className="fixed inset-0 z-30 bg-black/25 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-[#E5E7EB] bg-white transition-transform duration-200 lg:static lg:w-[15%] lg:min-w-[200px] lg:translate-x-0',
          open ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between px-4 border-b border-[#E5E7EB]/60">
          <button
            type="button"
            onClick={() => onSectionChange('chats')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <AppLogo size="md" />
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-[#64748B] hover:bg-[#F8FAFC] lg:hidden"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSectionChange(item.id);
                  onClose?.();
                }}
                className={cn(
                  'flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#DCFCE7] text-[#15803D]'
                    : 'text-[#64748B] hover:bg-[#F8FAFC] hover:text-[#172033]'
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={cn(
                      'h-[18px] w-[18px]',
                      isActive ? 'text-[#16A34A]' : 'text-[#64748B]'
                    )}
                  />
                  <span>{item.label}</span>
                </span>
                {item.id === 'chats' && unreadChatsCount > 0 && (
                  <UnreadBadge count={unreadChatsCount} />
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom User Profile */}
        <div className="relative border-t border-[#E5E7EB] p-3">
          {menuOpen && (
            <div className="absolute bottom-16 left-3 right-3 z-50 rounded-xl border border-[#E5E7EB] bg-white p-1.5 shadow-lg">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  router.push('/settings');
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#172033] hover:bg-[#F8FAFC]"
              >
                <User className="h-4 w-4 text-[#64748B]" />
                My Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  router.push('/settings');
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#172033] hover:bg-[#F8FAFC]"
              >
                <Settings className="h-4 w-4 text-[#64748B]" />
                Account Settings
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  router.push('/settings');
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#172033] hover:bg-[#F8FAFC]"
              >
                <Palette className="h-4 w-4 text-[#64748B]" />
                Appearance
              </button>
              <div className="my-1 border-t border-[#E5E7EB]" />
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void logout();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#EF4444] hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Log Out
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-xl p-1.5 text-left transition-colors hover:bg-[#F8FAFC]"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <UserAvatar
                name={currentUser.name}
                online={currentUser.online}
                size="sm"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#172033]">
                  {currentUser.name}
                </p>
                <p className="flex items-center gap-1 text-xs text-[#64748B]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#16A34A]" />
                  Online
                </p>
              </div>
            </div>
            <ChevronDown
              className={cn(
                'h-4 w-4 shrink-0 text-[#64748B] transition-transform',
                menuOpen && 'rotate-180'
              )}
            />
          </button>
        </div>
      </aside>
    </>
  );
}
