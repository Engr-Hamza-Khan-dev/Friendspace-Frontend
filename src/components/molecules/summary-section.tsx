import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

export interface SummarySectionProps {
  title: string;
  icon?: ReactNode;
  items: string[];
  className?: string;
}

export function SummarySection({
  title,
  icon,
  items,
  className,
}: SummarySectionProps) {
  return (
    <div className={cn('', className)}>
      <div className="flex items-center gap-2 mb-2">
        {icon && <div className="text-green-600">{icon}</div>}
        <h4 className="text-sm font-semibold text-gray-900">
          {title}
        </h4>
      </div>
      <ul className="space-y-1">
        {items.map((item, index) => (
          <li key={index} className="text-xs text-gray-600 flex gap-2">
            <span className="text-green-600 flex-shrink-0">•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
