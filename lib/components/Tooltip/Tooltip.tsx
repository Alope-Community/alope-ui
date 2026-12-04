import React, { useId, useState } from "react";
import { cn } from "clsx-for-tailwind";

const TooltipColors = {
    neutral: "bg-gray-900 text-white border-gray-900 dark:bg-neutral-800 dark:text-neutral-100 dark:border-neutral-700",
    primary: "bg-primary text-white border-primary dark:bg-primary-dark dark:border-primary-dark",
    secondary: "bg-secondary text-white border-secondary dark:bg-secondary-dark dark:border-secondary-dark",
    success: "bg-success text-white border-success dark:bg-success-dark dark:border-success-dark",
    warning: "bg-warning text-white border-warning dark:bg-warning-dark dark:border-warning-dark",
    error: "bg-error text-white border-error dark:bg-error-dark dark:border-error-dark",
    info: "bg-info text-white border-info dark:bg-info-dark dark:border-info-dark",
} as const;

export type TooltipColor = keyof typeof TooltipColors;
export type TooltipPlacement = "top" | "bottom" | "left" | "right";

export type TooltipProps = {
    children: React.ReactNode;
    text: string;
    showArrow?: boolean;
    placement?: TooltipPlacement;
    offset?: number;
    color?: TooltipColor;
    isOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    disabled?: boolean;
    animationDuration?: number;
    delay?: number;
};

export const Tooltip: React.FC<TooltipProps> = ({
    children,
    text,
    showArrow = true,
    placement = "top",
    offset = 8,
    color = "neutral",
    isOpen: controlledIsOpen,
    onOpenChange,
    disabled = false,
    animationDuration = 200,
    delay = 300,
}) => {
    const [isHovering, setIsHovering] = useState(false);
    const tooltipId = useId();

    const isControlled = controlledIsOpen !== undefined;
    const isVisible = isControlled ? controlledIsOpen : isHovering;

    const handleOpen = () => {
        if (!isControlled) setIsHovering(true);
        onOpenChange?.(true);
    };

    const handleClose = () => {
        if (!isControlled) setIsHovering(false);
        onOpenChange?.(false);
    };

    const getTooltipPosition = (): React.CSSProperties => {
        switch (placement) {
            case "top":
                return { bottom: "100%", left: "50%", transform: "translateX(-50%)", marginBottom: `${offset}px` };
            case "bottom":
                return { top: "100%", left: "50%", transform: "translateX(-50%)", marginTop: `${offset}px` };
            case "left":
                return { right: "100%", top: "50%", transform: "translateY(-50%)", marginRight: `${offset}px` };
            case "right":
                return { left: "100%", top: "50%", transform: "translateY(-50%)", marginLeft: `${offset}px` };
        }
    };

    const getArrowClass = () => {
        switch (placement) {
            case "top":
                return "-bottom-[5px] left-1/2 -translate-x-1/2 border-r border-b";
            case "bottom":
                return "-top-[5px] left-1/2 -translate-x-1/2 border-l border-t";
            case "left":
                return "-right-[5px] top-1/2 -translate-y-1/2 border-t border-r";
            case "right":
                return "-left-[5px] top-1/2 -translate-y-1/2 border-b border-l";
        }
    };

    if (disabled || !text) {
        return <>{children}</>;
    }

    const colorClass = TooltipColors[color];

    return (
        <div
            className="relative inline-flex"
            onMouseEnter={handleOpen}
            onMouseLeave={handleClose}
            onFocus={handleOpen}
            onBlur={handleClose}
            aria-describedby={isVisible ? tooltipId : undefined}
        >
            {children}
            <div
                id={tooltipId}
                role="tooltip"
                className={cn(
                    "absolute z-30 whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium tracking-tight shadow-md pointer-events-none transition-opacity",
                    colorClass,
                    isVisible ? "opacity-100 visible" : "opacity-0 invisible"
                )}
                style={{
                    ...getTooltipPosition(),
                    transitionDelay: isVisible && !isControlled ? `${delay}ms` : "0ms",
                    transitionDuration: `${animationDuration}ms`,
                }}
            >
                {text}
                {showArrow && (
                    <span
                        aria-hidden="true"
                        className={cn(
                            "absolute w-2 h-2 rotate-45",
                            colorClass,
                            getArrowClass()
                        )}
                    />
                )}
            </div>
        </div>
    );
};