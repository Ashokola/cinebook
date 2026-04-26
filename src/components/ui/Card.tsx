import type { HTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

interface Props extends HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
}

export function Card({ className, padded = true, ...rest }: Props) {
  return (
    <div
      className={cn(
        'surface rounded-2xl border border-line',
        padded && 'p-6',
        className,
      )}
      {...rest}
    />
  );
}
