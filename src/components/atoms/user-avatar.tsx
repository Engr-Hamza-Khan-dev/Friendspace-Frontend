'use client';

import { Users } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface UserAvatarProps {
  id?: string;
  name: string;
  src?: string;
  initials?: string;
  size?: 'sm' | 'md' | 'lg';
  online?: boolean;
  isGroup?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function UserAvatar({
  name,
  src,
  initials,
  size = 'md',
  online = false,
  isGroup = false,
  className,
}: UserAvatarProps) {
  const displayInitials = initials || getInitials(name);

  return (
    <div className="relative inline-flex shrink-0">
      <div
        className={cn(
          'rounded-full flex items-center justify-center font-semibold select-none overflow-hidden',
          isGroup
            ? 'bg-[#DCFCE7] text-[#15803D]'
            : 'bg-slate-200 text-[#172033]',
          SIZE_CLASSES[size],
          className
        )}
      >
        {src && src.startsWith('http') ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={name}
            className="w-full h-full object-cover"
          />
        ) : isGroup ? (
          <Users className="w-4 h-4" />
        ) : (
          <span>{displayInitials}</span>
        )}
      </div>

      {online && !isGroup && (
        <span
          className={cn(
            'absolute bottom-0 right-0 block rounded-full bg-[#16A34A] ring-2 ring-white',
            size === 'sm' ? 'w-2 h-2' : 'w-2.5 h-2.5'
          )}
        />
      )}
    </div>
  );
}
