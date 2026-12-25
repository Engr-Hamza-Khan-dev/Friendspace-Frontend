import { cn } from '@/lib/utils';

export interface UnreadBadgeProps {
  count: number;
  className?: string;
}

export function UnreadBadge({ count, className }: UnreadBadgeProps) {
  if (count <= 0) return null;

  return (
    <div
      className={cn(
        'inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-green-600 text-white text-xs font-bold',
        className
      )}
    >
      {count > 99 ? '99+' : count}
    </div>
  );
}
