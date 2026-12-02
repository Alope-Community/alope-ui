import { cn } from "clsx-for-tailwind";
import React, { type InputHTMLAttributes } from "react";

const ToggleVariant = {
  primary: 'peer-checked:bg-primary dark:peer-checked:bg-primary-dark',
  error: 'peer-checked:bg-error dark:peer-checked:bg-error-dark',
  warning: 'peer-checked:bg-warning dark:peer-checked:bg-warning-dark',
  success: 'peer-checked:bg-success dark:peer-checked:bg-success-dark',
  info: 'peer-checked:bg-info dark:peer-checked:bg-info-dark',
  secondary: 'peer-checked:bg-secondary dark:peer-checked:bg-secondary-dark',
};

const ToggleShape = {
  stadium: 'rounded-full after:rounded-full',
  rounded: 'rounded-md after:rounded-sm',
};

const ToggleSize = {
  sm: 'w-9 h-5 after:h-4 after:w-4 after:start-[2px] after:top-[2px] peer-checked:after:translate-x-[16px] rtl:peer-checked:after:-translate-x-[16px]',
  md: 'w-11 h-6 after:h-5 after:w-5 after:start-[2px] after:top-[2px] peer-checked:after:translate-x-[20px] rtl:peer-checked:after:-translate-x-[20px]',
  lg: 'w-14 h-7 after:h-6 after:w-6 after:start-[2px] after:top-[2px] peer-checked:after:translate-x-[28px] rtl:peer-checked:after:-translate-x-[28px]',
};

export type ToggleProps = {
  size?: keyof typeof ToggleSize;
  variant?: keyof typeof ToggleVariant;
  shape?: keyof typeof ToggleShape;
  label?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'size'>;

export const Toggle: React.FC<ToggleProps> = ({
  variant = 'primary',
  size: size = 'md',
  shape = 'stadium',
  label,
  disabled,
  ...props
}) => {
  return (
    <label
      className={cn(
        "relative inline-flex items-center select-none",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
      )}
    >
      <input
        type="checkbox"
        disabled={disabled}
        className="sr-only peer pointer-events-none"
        {...props}
      />
      <div
        className={cn(
          "relative shrink-0 transition-colors duration-300",
          "bg-gray-300 dark:bg-neutral-800",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50 dark:peer-focus-visible:ring-primary-dark/50",
          "after:content-[''] after:absolute after:bg-white after:shadow-xs after:transition-transform after:duration-300",
          ToggleSize[size],
          ToggleVariant[variant],
          ToggleShape[shape]
        )}
      />
      {label && (
        <span className="ms-3 text-sm font-medium text-gray-900 dark:text-neutral-100">
          {label}
        </span>
      )}
    </label>
  );
};