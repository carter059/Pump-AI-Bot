interface AvatarCircleProps {
  username: string;
  size?: 'sm' | 'md' | 'lg';
  colorIndex?: number;
  isBot?: boolean;
}

const avatarColors = [
  'from-violet-400 to-purple-500',
  'from-blue-400 to-cyan-500',
  'from-green-400 to-emerald-500',
  'from-yellow-400 to-orange-500',
  'from-pink-400 to-rose-500',
  'from-indigo-400 to-blue-500',
  'from-teal-400 to-cyan-500',
  'from-red-400 to-pink-500'
];

export function AvatarCircle({ username, size = 'md', colorIndex = 0, isBot = false }: AvatarCircleProps) {
  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'w-8 h-8 text-xs';
      case 'md':
        return 'w-10 h-10 text-sm';
      case 'lg':
        return 'w-14 h-14 text-lg';
      default:
        return 'w-10 h-10 text-sm';
    }
  };

  const getColorClass = () => {
    if (!isBot) return 'from-blue-400 to-cyan-500';
    return avatarColors[colorIndex % avatarColors.length];
  };

  return (
    <div className={`${getSizeClasses()} rounded-xl bg-gradient-to-r ${getColorClass()} flex items-center justify-center shadow-lg flex-shrink-0`}>
      <span className="text-white font-bold">
        {username.charAt(0).toUpperCase()}
      </span>
    </div>
  );
}