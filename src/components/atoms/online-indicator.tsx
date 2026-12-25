import { cn } from '@/lib/utils';

export interface OnlineIndicatorProps {
  online: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function OnlineIndicator({
  online,
  size = 'md',
  className,
}: OnlineIndicatorProps) {
  const sizeClasses = {
    sm: 'w-2 h-2',
    md: 'w-3 h-3',
    lg: 'w-4 h-4',
  };

  return (
    <div
      className={cn(
        'rounded-full',
        sizeClasses[size],
        online ? 'bg-green-500' : 'bg-gray-400',
        className
      )}
    />
  );
}
