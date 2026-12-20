import { cn } from "clsx-for-tailwind";
import React, { useId, useState } from "react";

const RatingColors = {
    warning: "text-warning dark:text-warning-dark",
    primary: "text-primary dark:text-primary-dark",
    neutral: "text-gray-900 dark:text-neutral-100",
    secondary: "text-secondary-700 dark:text-secondary",
    success: "text-success dark:text-success-dark",
    error: "text-error dark:text-error-dark",
    info: "text-info dark:text-info-dark",
} as const;

const RatingSizes = {
    sm: {
        star: "w-4 h-4",
        gap: "gap-0.5",
        valueText: "text-xs",
    },
    md: {
        star: "w-6 h-6",
        gap: "gap-1",
        valueText: "text-sm",
    },
    lg: {
        star: "w-8 h-8",
        gap: "gap-1.5",
        valueText: "text-base",
    },
} as const;

export type RatingColor = keyof typeof RatingColors;
export type RatingSize = keyof typeof RatingSizes;

export type RatingProps = {
    label?: string;
    helperText?: string;
    error?: string;
    value?: number;
    defaultValue?: number;
    max?: number;
    allowHalf?: boolean;
    allowClear?: boolean;
    readOnly?: boolean;
    disabled?: boolean;
    showValue?: boolean;
    /** Label teks untuk tiap bintang, misal: ['Buruk', 'Kurang', 'Cukup', 'Baik', 'Sangat Baik'] */
    labels?: string[];
    color?: RatingColor;
    size?: RatingSize;
    onChange?: (value: number) => void;
};

const STAR_PATH =
    "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z";

export const Rating: React.FC<RatingProps> = ({
    label,
    helperText,
    error,
    value: controlledValue,
    defaultValue = 0,
    max = 5,
    allowHalf = false,
    allowClear = true,
    readOnly = false,
    disabled = false,
    showValue = false,
    labels,
    color = "warning",
    size = "md",
    onChange,
}) => {
    const groupId = useId();
    const isControlled = controlledValue !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue);
    const [hoverValue, setHoverValue] = useState<number | null>(null);

    const currentValue = isControlled ? controlledValue : internalValue;
    const displayValue = hoverValue !== null ? hoverValue : currentValue;
    const isInteractive = !readOnly && !disabled;

    const sizeClasses = RatingSizes[size];
    const activeColorClass = RatingColors[color];

    const commitValue = (next: number) => {
        if (!isInteractive) return;
        const finalValue = allowClear && next === currentValue ? 0 : next;
        if (!isControlled) setInternalValue(finalValue);
        onChange?.(finalValue);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (!isInteractive) return;
        const step = allowHalf ? 0.5 : 1;

        if (e.key === "ArrowRight" || e.key === "ArrowUp") {
            e.preventDefault();
            commitValue(Math.min(max, currentValue + step));
        } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
            e.preventDefault();
            commitValue(Math.max(0, currentValue - step));
        } else if (e.key === "Home") {
            e.preventDefault();
            commitValue(0);
        } else if (e.key === "End") {
            e.preventDefault();
            commitValue(max);
        }
    };

    const getPointerValue = (
        e: React.MouseEvent<HTMLButtonElement>,
        starIndex: number
    ): number => {
        if (!allowHalf) return starIndex;
        const rect = e.currentTarget.getBoundingClientRect();
        const isLeftHalf = e.clientX - rect.left < rect.width / 2;
        return isLeftHalf ? starIndex - 0.5 : starIndex;
    };

    const activeLabelText =
        labels && displayValue > 0
            ? labels[Math.ceil(displayValue) - 1]
            : undefined;

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={groupId}
                    className="block text-sm font-medium mb-1.5 text-gray-900 dark:text-neutral-100"
                >
                    {label}
                </label>
            )}

            <div className="inline-flex flex-wrap items-center gap-2.5">
                <div
                    id={groupId}
                    role="radiogroup"
                    aria-label={label ?? "Rating"}
                    aria-readonly={readOnly}
                    aria-disabled={disabled}
                    tabIndex={isInteractive ? 0 : -1}
                    onKeyDown={handleKeyDown}
                    onMouseLeave={() => isInteractive && setHoverValue(null)}
                    className={cn(
                        "inline-flex items-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 dark:focus-visible:ring-primary-dark/40",
                        sizeClasses.gap,
                        disabled && "opacity-50 cursor-not-allowed"
                    )}
                >
                    {Array.from({ length: max }, (_, idx) => {
                        const starIndex = idx + 1;
                        const fillRatio = Math.min(
                            1,
                            Math.max(0, displayValue - (starIndex - 1))
                        );
                        const isFull = fillRatio === 1;
                        const isHalf = fillRatio > 0 && fillRatio < 1;

                        return (
                            <button
                                key={starIndex}
                                type="button"
                                role="radio"
                                tabIndex={-1}
                                disabled={disabled}
                                aria-checked={currentValue === starIndex}
                                aria-label={`${starIndex} star${starIndex > 1 ? "s" : ""}`}
                                onMouseMove={(e) => {
                                    if (!isInteractive) return;
                                    setHoverValue(getPointerValue(e, starIndex));
                                }}
                                onClick={(e) => {
                                    if (!isInteractive) return;
                                    commitValue(getPointerValue(e, starIndex));
                                }}
                                className={cn(
                                    "relative inline-flex shrink-0 transition-transform duration-150 focus:outline-none",
                                    isInteractive
                                        ? "cursor-pointer hover:scale-110 active:scale-95"
                                        : "cursor-default"
                                )}
                            >
                                {/* Base Empty Star */}
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="currentColor"
                                    className={cn(
                                        sizeClasses.star,
                                        "text-gray-200 dark:text-neutral-800"
                                    )}
                                >
                                    <path d={STAR_PATH} />
                                </svg>

                                {/* Filled Overlay (Full or Half) */}
                                {(isFull || isHalf) && (
                                    <span
                                        style={{ width: `${fillRatio * 100}%` }}
                                        className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden"
                                    >
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="currentColor"
                                            className={cn(sizeClasses.star, activeColorClass)}
                                        >
                                            <path d={STAR_PATH} />
                                        </svg>
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

                {(showValue || activeLabelText) && (
                    <span
                        className={cn(
                            "font-medium text-gray-600 dark:text-neutral-400 select-none",
                            sizeClasses.valueText
                        )}
                    >
                        {showValue && (
                            <span className="font-semibold text-gray-900 dark:text-neutral-100 tabular-nums">
                                {allowHalf ? displayValue.toFixed(1) : displayValue}
                            </span>
                        )}
                        {showValue && activeLabelText && " · "}
                        {activeLabelText}
                    </span>
                )}
            </div>

            {error ? (
                <p className="mt-1 text-sm text-error dark:text-error-dark">{error}</p>
            ) : (
                helperText && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-neutral-400">
                        {helperText}
                    </p>
                )
            )}
        </div>
    );
};
