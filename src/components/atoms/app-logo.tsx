export interface AppLogoProps {
  size?: 'sm' | 'md' | 'lg';
  withText?: boolean;
}

export function AppLogo({ size = 'md', withText = true }: AppLogoProps) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10',
  };

  const textSizeClasses = {
    sm: 'text-sm',
    md: 'text-base',
    lg: 'text-lg',
  };

  return (
    <div className="flex items-center gap-2">
      <div
        className={`${sizeClasses[size]} rounded-md bg-green-600 flex items-center justify-center text-white font-bold`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="w-full h-full p-1"
        >
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
          <path d="M12 6v6l4 2.4" />
        </svg>
      </div>
      {withText && (
        <span className={`font-semibold text-gray-900 ${textSizeClasses[size]}`}>
          FriendSpace
        </span>
      )}
    </div>
  );
}
