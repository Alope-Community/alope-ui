import { cn } from 'clsx-for-tailwind';
import React, { Children, isValidElement, useEffect, useState } from 'react';
import { getVariantClasses, type ButtonVariant, type ButtonColor } from '../Button/Button';

const FABSizes = {
  sm: 'w-11 h-11 text-sm font-medium rounded-full',
  md: 'w-14 h-14 text-base font-semibold tracking-[.2px] rounded-full',
  lg: 'w-16 h-16 text-lg font-semibold rounded-full',
} as const;

export type FABDirection = 'horizontal' | 'vertical';
export type FABSize = keyof typeof FABSizes;

export type FABProps = {
  children: React.ReactNode;
  direction?: FABDirection;
  size?: FABSize;
  variant?: ButtonVariant;
  variantType?: ButtonColor;
  isOpen: boolean;
  onOpen: () => void;
  icon?: React.ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
};

export const FAB: React.FC<FABProps> = ({
  children,
  direction = 'vertical',
  size = 'md',
  variant = 'solid',
  variantType = 'primary',
  isOpen,
  onOpen,
  icon,
  disabled = false,
  ariaLabel = 'Toggle floating actions',
}) => {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isAnimatingOut, setIsAnimatingOut] = useState(false);

  const validChildren = Children.toArray(children).filter(isValidElement);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      setIsAnimatingOut(false);
    } else if (shouldRender) {
      setIsAnimatingOut(true);
      const totalDuration = 300 + Math.max(0, validChildren.length - 1) * 100;
      const timeout = setTimeout(() => {
        setShouldRender(false);
        setIsAnimatingOut(false);
      }, totalDuration);
      return () => clearTimeout(timeout);
    }
  }, [isOpen, shouldRender, validChildren.length]);

  const sizeClasses = FABSizes[size];
  const variantClasses = getVariantClasses(variant, variantType);
  const isDefaultIcon = icon === undefined;

  const animatedChildren = validChildren.map((child, index, arr) => {
    const reverseIndex = arr.length - 1 - index;
    return (
      <div
        key={child.key ?? index}
        style={{
          animationDelay: `${isAnimatingOut ? reverseIndex * 100 : index * 100}ms`,
          animationFillMode: 'forwards',
        }}
        className={cn(
          !isAnimatingOut && 'opacity-0',
          isAnimatingOut ? 'animate-pop-out' : 'animate-pop'
        )}
      >
        {child}
      </div>
    );
  });

  return (
    <div
      className={cn(
        'fixed bottom-8 right-8 z-50 flex gap-3',
        direction === 'vertical' ? 'flex-col items-end' : 'flex-row items-center'
      )}
    >
      {/* Action buttons container */}
      {shouldRender && (
        <div
          role="menu"
          className={cn(
            'flex items-center gap-2.5',
            direction === 'vertical' ? 'flex-col-reverse' : 'flex-row-reverse'
          )}
        >
          {animatedChildren}
        </div>
      )}

      {/* Main FAB button */}
      <button
        type="button"
        onClick={onOpen}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-expanded={isOpen}
        aria-haspopup="menu"
        className={cn(
          'shrink-0 shadow-lg flex items-center justify-center transition-all duration-200 select-none',
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer active:scale-95',
          sizeClasses,
          variantClasses
        )}
      >
        <span
          className={cn(
            'inline-flex items-center justify-center transition-transform duration-300',
            isDefaultIcon && (isOpen ? 'rotate-45' : 'rotate-0')
          )}
        >
          {isDefaultIcon ? (
            <svg
              className="w-6 h-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
            >
              <path
                d="M12 5v14M5 12h14"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            icon
          )}
        </span>
      </button>
    </div>
  );
};