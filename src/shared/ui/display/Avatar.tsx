import React, { useState } from 'react';
import Image from 'next/image';

export interface AvatarProps {
  src?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  name = 'طالب',
  size = 'md',
  className = '',
}) => {
  const [imageFailed, setImageFailed] = useState(false);

  const sizeClasses = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base font-bold',
  };

  const sizePx = {
    sm: 32,
    md: 40,
    lg: 56,
  };

  const getInitials = (n: string) => {
    const parts = n.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`;
    }
    return n.slice(0, 2);
  };

  if (src && !imageFailed) {
    const isDataOrBlob = src.startsWith('data:') || src.startsWith('blob:');
    return (
      <Image
        src={src}
        alt={name}
        width={sizePx[size]}
        height={sizePx[size]}
        unoptimized={isDataOrBlob}
        onError={() => setImageFailed(true)}
        className={`rounded-full object-cover border border-[var(--line)] ${sizeClasses[size]} ${className}`}
      />
    );
  }

  return (
    <div
      role="img"
      aria-label={name}
      className={`rounded-full bg-[var(--primary-soft)] text-[var(--primary)] font-semibold flex items-center justify-center border border-[var(--primary)]/20 select-none ${sizeClasses[size]} ${className}`}
    >
      {getInitials(name)}
    </div>
  );
};

export default Avatar;
