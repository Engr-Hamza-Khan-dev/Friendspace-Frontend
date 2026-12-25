import { Checkbox } from '@/components/ui/checkbox';
import { cn } from '@/lib/utils';

export interface ActionItemProps {
  id: string;
  text: string;
  completed?: boolean;
  onToggle?: (id: string, completed: boolean) => void;
  className?: string;
}

export function ActionItem({
  id,
  text,
  completed = false,
  onToggle,
  className,
}: ActionItemProps) {
  return (
    <label
      className={cn(
        'flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50 cursor-pointer',
        className
      )}
    >
      <Checkbox
        checked={completed}
        onCheckedChange={(checked) => onToggle?.(id, checked === true)}
        className="mt-1 flex-shrink-0"
      />
      <span
        className={cn(
          'text-xs',
          completed
            ? 'line-through text-gray-400'
            : 'text-gray-600'
        )}
      >
        {text}
      </span>
    </label>
  );
}
