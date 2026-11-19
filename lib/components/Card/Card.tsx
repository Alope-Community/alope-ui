import { cn } from "clsx-for-tailwind";
import React from "react";

const CardSize = {
  sm: "max-w-xs",
  md: "max-w-sm",
  lg: "max-w-md",
  xl: "max-w-xl",
  full: "w-full",
} as const;

const RibbonColor = {
  primary: "bg-primary dark:bg-primary-dark text-white",
  error: "bg-error dark:bg-error-dark text-white",
  warning: "bg-warning dark:bg-warning-dark text-white",
  success: "bg-success dark:bg-success-dark text-white",
  info: "bg-info dark:bg-info-dark text-white",
  secondary:
    "bg-secondary dark:bg-secondary-dark text-secondary-foreground dark:text-neutral-900",
} as const;

export type CardProps = {
  title?: string;
  description?: string;
  image?: string | React.ReactNode;
  onClick?: () => void;
  horizontal?: boolean;
  footer?: React.ReactNode;
  size?: keyof typeof CardSize;
  ribbon?: string;
  ribbonColor?: keyof typeof RibbonColor;
  children?: React.ReactNode;
};

export const Card: React.FC<CardProps> = ({
  title,
  description,
  image,
  onClick,
  footer,
  horizontal = false,
  size = "md",
  ribbon,
  ribbonColor = "error",
  children,
}) => {
  const isInteractive = Boolean(onClick);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!onClick) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick();
    }
  };

  const renderImage = () => {
    if (!image) return null;

    const wrapperClass = cn(
      "shrink-0 overflow-hidden bg-gray-100 dark:bg-neutral-800",
      horizontal ? "w-full h-48 md:h-auto md:w-2/5" : "w-full h-48"
    );

    if (typeof image === "string") {
      return (
        <div className={wrapperClass}>
          <img
            src={image}
            alt={title || "Card media"}
            className={cn(
              "w-full h-full object-cover",
              isInteractive &&
              "transition-transform duration-300 group-hover:scale-105"
            )}
          />
        </div>
      );
    }

    return <div className={wrapperClass}>{image}</div>;
  };

  return (
    <div
      onClick={onClick}
      onKeyDown={isInteractive ? handleKeyDown : undefined}
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      className={cn(
        "group relative w-full rounded-xl overflow-hidden transition-all duration-200",
        "bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 shadow-md",
        CardSize[size],
        horizontal ? "flex flex-col md:flex-row" : "flex flex-col",
        isInteractive &&
        "cursor-pointer hover:shadow-xl hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-primary-dark"
      )}
    >
      {ribbon && (
        <span
          className={cn(
            "absolute z-10 w-[140px] py-1 text-center text-[11px] font-semibold tracking-wide uppercase shadow-sm select-none",
            RibbonColor[ribbonColor],
            horizontal
              ? "top-3.5 -left-[38px] -rotate-45"
              : "top-3.5 -right-[38px] rotate-45"
          )}
        >
          {ribbon}
        </span>
      )}

      {children ?? (
        <>
          {renderImage()}

          <div className="flex flex-col justify-between flex-1 p-5">
            <div>
              {title && (
                <h3 className="text-lg font-semibold leading-snug text-gray-900 dark:text-neutral-100 line-clamp-1">
                  {title}
                </h3>
              )}
              {description && (
                <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-neutral-400 line-clamp-3">
                  {description}
                </p>
              )}
            </div>

            {footer && (
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-neutral-800">
                {footer}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};