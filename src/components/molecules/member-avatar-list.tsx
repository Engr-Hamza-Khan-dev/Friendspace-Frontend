import { UserAvatar } from '@/components/atoms/user-avatar';
import type { User } from '@/types';

export interface MemberAvatarListProps {
  members: User[];
  maxShow?: number;
  size?: 'sm' | 'md' | 'lg';
}

export function MemberAvatarList({
  members,
  maxShow = 4,
  size = 'md',
}: MemberAvatarListProps) {
  const shown = members.slice(0, maxShow);
  const remaining = Math.max(0, members.length - maxShow);

  return (
    <div className="flex -space-x-2">
      {shown.map((member) => (
        <UserAvatar
          key={member.id}
          name={member.name}
          id={member.id}
          size={size}
          className="border-2 border-white"
        />
      ))}
      {remaining > 0 && (
        <div
          className={`flex items-center justify-center rounded-full font-semibold bg-gray-200 text-gray-700 border-2 border-white ${
            size === 'sm'
              ? 'w-8 h-8 text-xs'
              : size === 'lg'
                ? 'w-12 h-12 text-lg'
                : 'w-10 h-10 text-base'
          }`}
        >
          +{remaining}
        </div>
      )}
    </div>
  );
}
