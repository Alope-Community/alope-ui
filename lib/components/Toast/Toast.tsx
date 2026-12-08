import { cn } from "clsx-for-tailwind";
import React, { useEffect, useState } from "react";

export type ToastVariantType = keyof typeof ToastVariants;
export type ToastPositionType = keyof typeof ToastPositions;
export type ToastColorType = keyof typeof ToastTypes;

export interface ToastProps {
  title?: string;
  message: string;
  type: ToastColorType;
  position?: ToastPositionType;
  variant?: ToastVariantType;
  icon?: React.ReactNode;
  withClose?: boolean;
  withLoading?: boolean;
  onClose?: () => void;
}

export const ToastVariants = {
  solid: "border border-transparent",
  outline: "border bg-white dark:bg-neutral-900",
  transparent: "backdrop-blur-md border",
} as const;

export const ToastPositions = {
  "top-left": "top-5 left-5",
  "bottom-left": "bottom-5 left-5",
  "top-right": "top-5 right-5",
  "bottom-right": "bottom-5 right-5",
} as const;

export const ToastTypes = {
  success: "bg-success dark:bg-success-dark text-white",
  info: "bg-info dark:bg-info-dark text-white",
  warning: "bg-warning dark:bg-warning-dark text-white",
  error: "bg-error dark:bg-error-dark text-white",
} as const;

export const OutlineToastTypes = {
  success:
    "border-success-700 text-success-700 dark:border-success-dark dark:text-success",
  info:
    "border-info-700 text-info-700 dark:border-info-dark dark:text-info",
  warning:
    "border-warning-700 text-warning-700 dark:border-warning-dark dark:text-warning",
  error:
    "border-error-700 text-error-700 dark:border-error-dark dark:text-error",
} as const;

export const TransparentToastTypes = {
  success:
    "bg-success-30/50 border-success-700/40 text-success-700 dark:bg-success/10 dark:border-success-500/40 dark:text-success",
  info:
    "bg-info-30/50 border-info-700/40 text-info-700 dark:bg-info/10 dark:border-info-500/40 dark:text-info",
  warning:
    "bg-warning-30/50 border-warning-700/40 text-warning-700 dark:bg-warning/10 dark:border-warning-500/40 dark:text-warning",
  error:
    "bg-error-30/50 border-error-700/40 text-error-700 dark:bg-error/10 dark:border-error-500/40 dark:text-error",
} as const;

const enterAnimationByPosition: Record<ToastPositionType, string> = {
  "top-right": "translate-x-0",
  "bottom-right": "translate-x-0",
  "top-left": "translate-x-0",
  "bottom-left": "translate-x-0",
};

const exitAnimationByPosition: Record<ToastPositionType, string> = {
  "top-right": "translate-x-40",
  "bottom-right": "translate-x-40",
  "top-left": "-translate-x-40",
  "bottom-left": "-translate-x-40",
};

const initialAnimationByPosition: Record<ToastPositionType, string> = {
  "top-right": "translate-x-10",
  "bottom-right": "translate-x-10",
  "top-left": "-translate-x-10",
  "bottom-left": "-translate-x-10",
};

const Toast: React.FC<ToastProps> = ({
  title,
  message,
  type,
  icon,
  position = "bottom-right",
  variant = "solid",
  withClose = true,
  withLoading = false,
  onClose,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const timeoutRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const enterTimer = setTimeout(() => setIsVisible(true), 50);

    timeoutRef.current = setTimeout(() => {
      handleClose();
    }, 3500);

    return () => {
      clearTimeout(enterTimer);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const handleClose = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      if (onClose) onClose();
    }, 500);
  };

  const handleOnMouseEnter = () => {
    setIsPaused(true);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const handleOnMouseLeave = () => {
    setIsPaused(false);
    timeoutRef.current = setTimeout(() => {
      handleClose();
    }, 3500);
  };

  const variantColorClass =
    variant === "transparent"
      ? TransparentToastTypes[type]
      : variant === "outline"
        ? OutlineToastTypes[type]
        : ToastTypes[type];

  return (
    <div
      role="status"
      onMouseEnter={handleOnMouseEnter}
      onMouseLeave={handleOnMouseLeave}
      className={cn(
        "relative overflow-hidden flex max-w-sm items-start gap-3 p-4 mb-3 rounded-lg shadow-lg transition-all duration-500 transform",
        ToastVariants[variant],
        variantColorClass,
        isFadingOut
          ? `opacity-0 ${exitAnimationByPosition[position]}`
          : isVisible
            ? `opacity-100 ${enterAnimationByPosition[position]}`
            : `opacity-0 ${initialAnimationByPosition[position]}`
      )}
    >
      {icon && <div className="text-2xl mt-0.5 shrink-0">{icon}</div>}

      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold text-base mb-1">{title}</p>}
        <p className="text-sm leading-snug opacity-90">{message}</p>
      </div>

      {withClose && (
        <button
          type="button"
          onClick={handleClose}
          className="ml-2 text-lg leading-none opacity-75 hover:opacity-100 focus:outline-none cursor-pointer"
          aria-label="Close"
        >
          ×
        </button>
      )}

      {withLoading && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-current/20">
          <div
            style={{
              width: isVisible && !isPaused ? "0%" : "100%",
              transition: isPaused ? "none" : "width 3500ms linear",
            }}
            className="h-full bg-current"
          />
        </div>
      )}
    </div>
  );
};

export default Toast;