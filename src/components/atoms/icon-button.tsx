import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  variant?: 'ghost' | 'default' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  tooltip?: string;
}

export function IconButton({
  icon,
  variant = 'ghost',
  size = 'md',
  tooltip,
  className,
  ...props
}: IconButtonProps) {
  const sizeClasses = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
  };

  const variantClasses = {
    ghost: 'hover:bg-gray-100 text-gray-600 hover:text-gray-900',
    default: 'bg-green-600 text-white hover:bg-green-700',
    outline:
      'border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-lg transition-colors flex-shrink-0',
        sizeClasses[size],
        variantClasses[variant],
        className
      )}
      title={tooltip}
      {...props}
    >
      {icon}
    </button>
  );
}
