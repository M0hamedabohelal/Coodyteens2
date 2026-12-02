import React from 'react';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'circular' | 'rectangular';
  width?: string | number;
  height?: string | number;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'rectangular',
  width,
  height,
  className = '',
  style,
  ...props
}) => {
  const variantClasses = {
    text: 'h-4 rounded-md',
    circular: 'rounded-full',
    rectangular: 'rounded-xl',
  };

  return (
    <div
      className={`animate-pulse bg-[var(--line)]/60 dark:bg-[var(--line)] ${variantClasses[variant]} ${className}`}
      style={{
        width,
        height,
        ...style,
      }}
      // A skeleton is a purely visual loading placeholder with no content
      // to announce; hide it from assistive tech.
      aria-hidden="true"
      {...props}
    />
  );
};

export default Skeleton;
