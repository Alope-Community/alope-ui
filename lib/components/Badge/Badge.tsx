import React from 'react';
import { cn } from 'clsx-for-tailwind';

const BadgeColors = {
    default: 'bg-gray-100 text-gray-800 dark:bg-neutral-800 dark:text-neutral-100',
    primary: 'bg-primary-30 text-primary-700 dark:bg-primary-dark-30',
    success: 'bg-success-30 text-green-700 dark:bg-success-dark-30',
    error: 'bg-error-30 text-red-700 dark:bg-error-dark-30',
    info: 'bg-info-30 text-blue-700 dark:bg-info-dark-30',
    warning: 'bg-warning-30 text-amber-700 dark:bg-warning-dark-30',
} as const;

const BadgeSizes = {
    sm: 'px-2 py-0.5 text-[11px]',
    md: 'px-2.5 py-0.5 text-xs',
    lg: 'px-3 py-1 text-sm',
} as const;

const BadgePositions = {
    'top-right': 'absolute -top-2.5 -right-2.5',
    'top-left': 'absolute -top-2.5 -left-2.5',
    'bottom-right': 'absolute -bottom-2.5 -right-2.5',
    'bottom-left': 'absolute -bottom-2.5 -left-2.5',
} as const;

export type BadgeColor = keyof typeof BadgeColors;
export type BadgeSize = keyof typeof BadgeSizes;
export type BadgePosition = keyof typeof BadgePositions;

export type BadgeProps = {
    children?: React.ReactNode;
    color?: BadgeColor;
    size?: BadgeSize;
    position?: BadgePosition;
    prefixIcon?: React.ReactNode;
    suffixIcon?: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLSpanElement>, 'className' | 'color'>;

export const Badge: React.FC<BadgeProps> = ({
    children,
    color = 'default',
    size = 'md',
    position,
    prefixIcon,
    suffixIcon,
    ...props
}) => {
    const colorClass = BadgeColors[color];
    const sizeClass = BadgeSizes[size];
    const positionClass = position ? BadgePositions[position] : '';

    return (
        <span
            {...props}
            className={cn(
                'inline-flex items-center gap-1 rounded-full font-semibold leading-none whitespace-nowrap',
                sizeClass,
                colorClass,
                positionClass
            )}
        >
            {prefixIcon && <span className="inline-flex shrink-0">{prefixIcon}</span>}
            {children}
            {suffixIcon && <span className="inline-flex shrink-0">{suffixIcon}</span>}
        </span>
    );
};