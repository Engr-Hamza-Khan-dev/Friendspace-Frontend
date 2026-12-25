import { cn } from '@/lib/utils';
import { UnreadBadge } from '@/components/atoms/unread-badge';
import type { ReactNode } from 'react';

export interface NavigationItemProps {
  icon: ReactNode;
  label: string;
  active?: boolean;
  unreadCount?: number;
  onClick?: () => void;
  className?: string;
}

export function NavigationItem({
  icon,
  label,
  active = false,
  unreadCount = 0,
  onClick,
  className,
}: NavigationItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-left',
        active
          ? 'bg-green-50 text-green-700'
          : 'text-gray-700 hover:bg-gray-50',
        className
      )}
    >
      <div
        className={cn(
          'w-6 h-6 flex items-center justify-center flex-shrink-0',
          active ? 'text-green-600' : 'text-gray-500'
        )}
      >
        {icon}
      </div>
      <span className={cn('text-sm font-medium flex-1', active && 'text-green-700')}>
        {label}
      </span>
      {unreadCount > 0 && <UnreadBadge count={unreadCount} />}
    </button>
  );
}
