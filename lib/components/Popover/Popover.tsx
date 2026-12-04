import React, { useEffect, useId, useRef, useState } from "react";
import { cn } from "clsx-for-tailwind";

export type PopoverPlacement = "top" | "bottom" | "left" | "right";
export type PopoverTrigger = "click" | "hover";
export type PopoverArrow = "arrow" | "no-arrow";

export type PopoverProps = {
    title?: string;
    content?: string;
    placement?: PopoverPlacement;
    trigger?: PopoverTrigger;
    dismissible?: boolean;
    disabled?: boolean;
    offset?: string;
    arrow?: PopoverArrow;
    children: React.ReactNode;
};

const placementClasses: Record<PopoverPlacement, string> = {
    top: "left-1/2 -translate-x-1/2",
    bottom: "left-1/2 -translate-x-1/2",
    left: "top-1/2 -translate-y-1/2",
    right: "top-1/2 -translate-y-1/2",
};

const arrowPlacementClasses: Record<PopoverPlacement, string> = {
    top: "-bottom-[5px] left-1/2 -translate-x-1/2 border-r border-b",
    bottom: "-top-[5px] left-1/2 -translate-x-1/2 border-l border-t",
    left: "-right-[5px] top-1/2 -translate-y-1/2 border-t border-r",
    right: "-left-[5px] top-1/2 -translate-y-1/2 border-b border-l",
};

export const Popover: React.FC<PopoverProps> = ({
    title = "",
    content = "",
    placement = "top",
    trigger = "click",
    dismissible = false,
    disabled = false,
    offset = "8",
    arrow = "arrow",
    children,
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const popoverId = useId();

    const numericOffset = Number.isNaN(Number(offset)) ? 8 : Number(offset);

    const getOffsetStyle = (): React.CSSProperties => {
        const distance = `calc(100% + ${numericOffset}px)`;
        switch (placement) {
            case "top":
                return { bottom: distance };
            case "bottom":
                return { top: distance };
            case "left":
                return { right: distance };
            case "right":
                return { left: distance };
        }
    };

    useEffect(() => {
        if (disabled && isOpen) {
            setIsOpen(false);
        }
    }, [disabled, isOpen]);

    useEffect(() => {
        if (!isOpen || !dismissible) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEsc);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEsc);
        };
    }, [isOpen, dismissible]);

    useEffect(() => {
        return () => {
            if (hoverTimeoutRef.current) {
                clearTimeout(hoverTimeoutRef.current);
            }
        };
    }, []);

    const handleTriggerClick = () => {
        if (disabled || trigger !== "click") return;
        setIsOpen((prev) => !prev);
    };

    const handleMouseEnter = () => {
        if (disabled || trigger !== "hover") return;
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
        }
        setIsOpen(true);
    };

    const handleMouseLeave = () => {
        if (disabled || trigger !== "hover") return;
        hoverTimeoutRef.current = setTimeout(() => {
            setIsOpen(false);
        }, 100);
    };

    const hasHeader = Boolean(title);
    const hasContent = Boolean(content);

    return (
        <div
            ref={containerRef}
            className="relative inline-flex"
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            {/* Trigger Element */}
            <div
                onClick={handleTriggerClick}
                aria-expanded={isOpen}
                aria-describedby={isOpen ? popoverId : undefined}
                className={cn(
                    "inline-flex",
                    disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                )}
            >
                {children}
            </div>

            {/* Popover Panel */}
            {isOpen && !disabled && (hasHeader || hasContent) && (
                <div
                    id={popoverId}
                    role="tooltip"
                    style={getOffsetStyle()}
                    className={cn(
                        "absolute z-30 w-max max-w-xs rounded-lg border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-lg transition-opacity duration-150",
                        placementClasses[placement]
                    )}
                >
                    {hasHeader && (
                        <div
                            className={cn(
                                "px-3.5 py-2 text-sm font-semibold text-gray-900 dark:text-neutral-100",
                                hasContent && "border-b border-gray-200 dark:border-neutral-800"
                            )}
                        >
                            {title}
                        </div>
                    )}

                    {hasContent && (
                        <div className="px-3.5 py-2.5 text-sm text-gray-700 dark:text-neutral-300 leading-relaxed">
                            {content}
                        </div>
                    )}

                    {arrow === "arrow" && (
                        <span
                            aria-hidden="true"
                            className={cn(
                                "absolute w-2.5 h-2.5 rotate-45 bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-800",
                                arrowPlacementClasses[placement]
                            )}
                        />
                    )}
                </div>
            )}
        </div>
    );
};