import { cn } from "clsx-for-tailwind";
import React from "react";

const SpinnerSize = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-3",
  lg: "h-8 w-8 border-4",
} as const;

const SpinnerColor = {
  primary: "border-primary dark:border-primary-dark",
  error: "border-error dark:border-error-dark",
  warning: "border-warning dark:border-warning-dark",
  success: "border-success dark:border-success-dark",
  info: "border-info dark:border-info-dark",
  secondary: "border-secondary dark:border-secondary-dark",
} as const;

const SpinnerTextSize = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
} as const;

const LabelPosition = {
  right: "flex-row",
  left: "flex-row-reverse",
  bottom: "flex-col",
  top: "flex-col-reverse",
} as const;

export type SpinnerProps = {
  size?: keyof typeof SpinnerSize;
  color?: keyof typeof SpinnerColor;
  duration?: number;
  thickness?: number;
  label?: React.ReactNode;
  labelPosition?: keyof typeof LabelPosition;
};

export const Spinner: React.FC<SpinnerProps> = ({
  color = "primary",
  size = "md",
  duration = 1000,
  thickness,
  label,
  labelPosition = "right",
}) => {
  const spinnerColor = SpinnerColor[color];
  const spinnerSize = SpinnerSize[size];
  const spinnerTextSize = SpinnerTextSize[size];
  const positionClass = LabelPosition[labelPosition];
  const animationDuration = `${duration}ms`;
  const borderWidth = thickness ? `${thickness}px` : undefined;

  const spinnerCircle = (
    <span
      aria-hidden={Boolean(label)}
      role={label ? undefined : "status"}
      aria-label={label ? undefined : "Loading"}
      className={cn(
        spinnerSize,
        spinnerColor,
        "inline-block shrink-0 rounded-full animate-spin border-t-transparent dark:border-t-transparent"
      )}
      style={{ animationDuration, borderWidth }}
    />
  );

  if (!label) {
    return spinnerCircle;
  }

  return (
    <div
      role="status"
      className={cn(
        "inline-flex items-center justify-center gap-2",
        positionClass
      )}
    >
      {spinnerCircle}
      <span
        className={cn(
          spinnerTextSize,
          "text-gray-700 dark:text-neutral-200 font-medium select-none"
        )}
      >
        {label}
      </span>
    </div>
  );
};