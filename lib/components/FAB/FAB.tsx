import { cn } from "clsx-for-tailwind";
import React, {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  getVariantClasses,
  type ButtonColor,
  type ButtonVariant,
} from "../Button/Button";

const FABSizes = {
  sm: {
    main: "w-11 h-11 text-sm",
    mainIcon: "w-5 h-5",
    item: "w-9 h-9 text-xs",
  },
  md: {
    main: "w-14 h-14 text-base",
    mainIcon: "w-6 h-6",
    item: "w-11 h-11 text-sm",
  },
  lg: {
    main: "w-16 h-16 text-lg",
    mainIcon: "w-7 h-7",
    item: "w-12 h-12 text-base",
  },
} as const;

const FABPositions = {
  "bottom-right": "fixed bottom-6 right-6",
  "bottom-left": "fixed bottom-6 left-6",
  "top-right": "fixed top-6 right-6",
  "top-left": "fixed top-6 left-6",
  static: "relative inline-flex",
} as const;

export type FABDirection = "horizontal" | "vertical";
export type FABSize = keyof typeof FABSizes;
export type FABPosition = keyof typeof FABPositions;

export type FABItemProps = {
  icon: ReactNode;
  label?: string;
  onClick?: () => void;
  variant?: ButtonVariant;
  color?: ButtonColor;
  disabled?: boolean;
  ariaLabel?: string;
};

type InternalFABItemProps = FABItemProps & {
  size?: FABSize;
  isRightAligned?: boolean;
};

const FABItem: React.FC<InternalFABItemProps> = ({
  icon,
  label,
  onClick,
  variant = "solid",
  color = "neutral",
  disabled = false,
  ariaLabel,
  size = "md",
  isRightAligned = true,
}) => {
  const variantClasses = getVariantClasses(variant, color);
  const itemSizeClass = FABSizes[size].item;

  return (
    <div
      className={cn(
        "flex items-center gap-2.5",
        isRightAligned ? "flex-row" : "flex-row-reverse"
      )}
    >
      {label && (
        <span
          onClick={!disabled ? onClick : undefined}
          className={cn(
            "px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shadow-md border transition-colors select-none",
            "bg-white border-gray-200 text-gray-800",
            "dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100",
            disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
          )}
        >
          {label}
        </span>
      )}

      <button
        type="button"
        role="menuitem"
        disabled={disabled}
        aria-label={ariaLabel ?? label ?? "Floating action item"}
        onClick={onClick}
        className={cn(
          "shrink-0 rounded-full shadow-md flex items-center justify-center transition-all duration-200 select-none",
          "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 dark:focus-visible:ring-primary-dark/50",
          disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer active:scale-95",
          itemSizeClass,
          variantClasses
        )}
      >
        {icon}
      </button>
    </div>
  );
};

FABItem.displayName = "FABItem";

export type FABProps = {
  children?: ReactNode;
  direction?: FABDirection;
  position?: FABPosition;
  size?: FABSize;
  variant?: ButtonVariant;
  color?: ButtonColor;
  /** @deprecated Gunakan `color` agar seragam dengan komponen Alope UI lainnya */
  variantType?: ButtonColor;
  isOpen: boolean;
  onOpen: () => void;
  closeOnOutsideClick?: boolean;
  icon?: ReactNode;
  activeIcon?: ReactNode;
  disabled?: boolean;
  ariaLabel?: string;
};

export const FAB: React.FC<FABProps> & {
  Item: React.FC<FABItemProps>;
} = ({
  children,
  direction = "vertical",
  position = "bottom-right",
  size = "md",
  variant = "solid",
  color,
  variantType = "primary",
  isOpen,
  onOpen,
  closeOnOutsideClick = true,
  icon,
  activeIcon,
  disabled = false,
  ariaLabel = "Toggle floating actions",
}) => {
    const [shouldRender, setShouldRender] = useState(isOpen);
    const [isEntered, setIsEntered] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const validChildren = Children.toArray(children).filter(isValidElement);
    const resolvedColor = color ?? variantType;
    const sizeConfig = FABSizes[size];
    const variantClasses = getVariantClasses(variant, resolvedColor);
    const isDefaultIcon = icon === undefined;

    const isTop = position === "top-left" || position === "top-right";
    const isRightAligned =
      position === "bottom-right" || position === "top-right" || position === "static";

    // Kelola mount & animasi masuk/keluar secara bertahap
    useEffect(() => {
      if (isOpen) {
        setShouldRender(true);
        const frame = requestAnimationFrame(() => {
          setIsEntered(true);
        });
        return () => cancelAnimationFrame(frame);
      }

      setIsEntered(false);
      const totalDuration = 220 + Math.max(0, validChildren.length - 1) * 55;
      const timeout = setTimeout(() => {
        setShouldRender(false);
      }, totalDuration);

      return () => clearTimeout(timeout);
    }, [isOpen, validChildren.length]);

    // Tutup otomatis saat klik di luar FAB atau tekan tombol Escape
    useEffect(() => {
      if (!isOpen) return;

      const handleClickOutside = (e: MouseEvent) => {
        if (
          closeOnOutsideClick &&
          containerRef.current &&
          !containerRef.current.contains(e.target as Node)
        ) {
          onOpen();
        }
      };

      const handleEsc = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          onOpen();
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEsc);

      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
        document.removeEventListener("keydown", handleEsc);
      };
    }, [isOpen, closeOnOutsideClick, onOpen]);

    const animatedChildren = validChildren.map((child, index, arr) => {
      const reverseIndex = arr.length - 1 - index;
      const delayMs = isEntered ? index * 55 : reverseIndex * 55;

      const enhancedChild =
        child.type === FABItem
          ? cloneElement(child as React.ReactElement<InternalFABItemProps>, {
            size,
            isRightAligned,
          })
          : child;

      const hiddenTranslateClass =
        direction === "vertical"
          ? isTop
            ? "-translate-y-2"
            : "translate-y-2"
          : isRightAligned
            ? "translate-x-2"
            : "-translate-x-2";

      return (
        <div
          key={child.key ?? index}
          style={{ transitionDelay: `${delayMs}ms` }}
          className={cn(
            "transition-all duration-200 ease-out transform",
            isEntered
              ? "opacity-100 scale-100 translate-x-0 translate-y-0"
              : cn("opacity-0 scale-90 pointer-events-none", hiddenTranslateClass)
          )}
        >
          {enhancedChild}
        </div>
      );
    });

    const getContainerDirectionClass = () => {
      if (direction === "vertical") {
        return cn(
          isTop ? "flex-col-reverse" : "flex-col",
          isRightAligned ? "items-end" : "items-start"
        );
      }

      return cn(
        isRightAligned ? "flex-row" : "flex-row-reverse",
        "items-center"
      );
    };

    const getMenuDirectionClass = () => {
      if (direction === "vertical") {
        return cn(
          isTop ? "flex-col" : "flex-col-reverse",
          isRightAligned ? "items-end" : "items-start"
        );
      }

      return cn(
        isRightAligned ? "flex-row-reverse" : "flex-row",
        "items-center"
      );
    };

    return (
      <div
        ref={containerRef}
        className={cn(
          "z-50 flex gap-3",
          FABPositions[position],
          getContainerDirectionClass()
        )}
      >
        {/* Action items container */}
        {shouldRender && validChildren.length > 0 && (
          <div role="menu" className={cn("flex gap-2.5", getMenuDirectionClass())}>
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
          aria-haspopup={validChildren.length > 0 ? "menu" : undefined}
          className={cn(
            "shrink-0 rounded-full shadow-lg flex items-center justify-center font-semibold transition-all duration-200 select-none",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 dark:focus-visible:ring-primary-dark/50",
            disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer active:scale-95",
            sizeConfig.main,
            variantClasses
          )}
        >
          <span
            className={cn(
              "inline-flex items-center justify-center transition-transform duration-300",
              isDefaultIcon && (isOpen ? "rotate-45" : "rotate-0")
            )}
          >
            {isDefaultIcon ? (
              <svg
                className={sizeConfig.mainIcon}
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
            ) : isOpen && activeIcon ? (
              activeIcon
            ) : (
              icon
            )}
          </span>
        </button>
      </div>
    );
  };

FAB.Item = FABItem;