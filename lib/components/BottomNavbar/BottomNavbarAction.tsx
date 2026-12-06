import { cn } from "clsx-for-tailwind";
import React from "react";

export interface BottomNavbarActionProps {
  label?: React.ReactNode;
  icon?: React.ReactNode;
  value: string;
  selectedValue?: string;
  onChangeValue?: (value: string) => void;
  disabled?: boolean;
}

export const BottomNavbarAction: React.FC<BottomNavbarActionProps> = ({
  label,
  icon,
  value,
  selectedValue,
  onChangeValue,
  disabled = false,
}) => {
  const isActive = value === selectedValue;

  return (
    <button
      type="button"
      disabled={disabled}
      aria-current={isActive ? "page" : undefined}
      onClick={() => {
        if (!disabled) onChangeValue?.(value);
      }}
      className={cn(
        "inline-flex flex-1 flex-col items-center justify-center gap-1 py-3 px-2 transition-colors select-none",
        disabled
          ? "opacity-50 cursor-not-allowed text-gray-400 dark:text-neutral-600"
          : isActive
            ? "cursor-pointer bg-primary/10 dark:bg-primary/15 text-primary dark:text-primary-dark"
            : "cursor-pointer text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
      )}
    >
      {icon && <span className="inline-flex items-center justify-center">{icon}</span>}
      {label && <span className="text-xs font-medium leading-none">{label}</span>}
    </button>
  );
};