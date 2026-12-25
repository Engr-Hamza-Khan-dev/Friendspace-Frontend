import { cn } from '@/lib/utils';

export interface SectionLabelProps {
  children: React.ReactNode;
  className?: string;
}

export function SectionLabel({ children, className }: SectionLabelProps) {
  return (
    <div
      className={cn(
        'px-4 py-2 text-xs font-semibold text-gray-600 uppercase tracking-wider',
        className
      )}
    >
      {children}
    </div>
  );
}
