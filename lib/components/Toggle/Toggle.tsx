import { cn } from "clsx-for-tailwind";
import React, { type InputHTMLAttributes } from "react";

const ToggleColor = {
  primary: {
    track: "peer-checked:bg-primary dark:peer-checked:bg-primary-dark",
    thumb: "after:bg-white",
    ring: "peer-focus-visible:ring-primary/40 dark:peer-focus-visible:ring-primary-dark/40",
  },
  neutral: {
    track: "peer-checked:bg-gray-900 dark:peer-checked:bg-neutral-100",
    thumb: "after:bg-white dark:peer-checked:after:bg-neutral-900",
    ring: "peer-focus-visible:ring-gray-500/40 dark:peer-focus-visible:ring-neutral-400/40",
  },
  secondary: {
    track: "peer-checked:bg-secondary dark:peer-checked:bg-secondary-dark",
    thumb: "after:bg-white",
    ring: "peer-focus-visible:ring-secondary/40 dark:peer-focus-visible:ring-secondary-dark/40",
  },
  error: {
    track: "peer-checked:bg-error dark:peer-checked:bg-error-dark",
    thumb: "after:bg-white",
    ring: "peer-focus-visible:ring-error/40 dark:peer-focus-visible:ring-error-dark/40",
  },
  warning: {
    track: "peer-checked:bg-warning dark:peer-checked:bg-warning-dark",
    thumb: "after:bg-white",
    ring: "peer-focus-visible:ring-warning/40 dark:peer-focus-visible:ring-warning-dark/40",
  },
  success: {
    track: "peer-checked:bg-success dark:peer-checked:bg-success-dark",
    thumb: "after:bg-white",
    ring: "peer-focus-visible:ring-success/40 dark:peer-focus-visible:ring-success-dark/40",
  },
  info: {
    track: "peer-checked:bg-info dark:peer-checked:bg-info-dark",
    thumb: "after:bg-white",
    ring: "peer-focus-visible:ring-info/40 dark:peer-focus-visible:ring-info-dark/40",
  },
} as const;

const ToggleShape = {
  stadium: "rounded-full after:rounded-full",
  rounded: "rounded-md after:rounded-sm",
} as const;

const ToggleSize = {
  sm: "w-9 h-5 after:h-4 after:w-4 after:start-[2px] after:top-[2px] peer-checked:after:translate-x-[16px] rtl:peer-checked:after:-translate-x-[16px]",
  md: "w-11 h-6 after:h-5 after:w-5 after:start-[2px] after:top-[2px] peer-checked:after:translate-x-[20px] rtl:peer-checked:after:-translate-x-[20px]",
  lg: "w-14 h-7 after:h-6 after:w-6 after:start-[2px] after:top-[2px] peer-checked:after:translate-x-[28px] rtl:peer-checked:after:-translate-x-[28px]",
} as const;

export type ToggleColorType = keyof typeof ToggleColor;
export type ToggleSizeType = keyof typeof ToggleSize;
export type ToggleShapeType = keyof typeof ToggleShape;

export type ToggleProps = {
  size?: ToggleSizeType;
  variant?: ToggleColorType;
  color?: ToggleColorType;
  shape?: ToggleShapeType;
  label?: React.ReactNode;
  description?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "size" | "color">;

export const Toggle = React.forwardRef<HTMLInputElement, ToggleProps>(
  (
    {
      variant,
      color = "primary",
      size = "md",
      shape = "stadium",
      label,
      description,
      disabled,
      ...props
    },
    ref
  ) => {
    const resolvedColor = variant ?? color;
    const colorClasses = ToggleColor[resolvedColor];
    const hasTextContent = Boolean(label || description);

    return (
      <label
        className={cn(
          "relative inline-flex select-none",
          description ? "items-start" : "items-center",
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
        )}
      >
        <input
          {...props}
          ref={ref}
          type="checkbox"
          role="switch"
          disabled={disabled}
          className="sr-only peer pointer-events-none"
        />
        <div
          className={cn(
            "relative shrink-0 transition-colors duration-300",
            "bg-gray-200 dark:bg-neutral-800",
            "peer-focus-visible:ring-2",
            "after:content-[''] after:absolute after:shadow-xs after:transition-all after:duration-300",
            description && "mt-0.5",
            ToggleSize[size],
            ToggleShape[shape],
            colorClasses.track,
            colorClasses.thumb,
            colorClasses.ring
          )}
        />
        {hasTextContent && (
          <div className="ms-3 flex flex-col gap-0.5">
            {label && (
              <span className="text-sm font-medium text-gray-900 dark:text-neutral-100 leading-snug">
                {label}
              </span>
            )}
            {description && (
              <span className="text-xs text-gray-500 dark:text-neutral-400 leading-relaxed">
                {description}
              </span>
            )}
          </div>
        )}
      </label>
    );
  }
);

Toggle.displayName = "Toggle";