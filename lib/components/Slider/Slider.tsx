import { cn } from "clsx-for-tailwind";
import React, { useState, type InputHTMLAttributes } from "react";
import { Tooltip } from "../Tooltip/Tooltip";
import { TextInput } from "../TextInput/TextInput";

const SliderColor = {
    primary:
        "bg-primary-30 dark:bg-primary-dark-30 " +
        "[&::-webkit-slider-thumb]:bg-primary dark:[&::-webkit-slider-thumb]:bg-primary-dark " +
        "[&::-webkit-slider-thumb]:outline-5 hover:[&::-webkit-slider-thumb]:outline-10 " +
        "[&::-webkit-slider-thumb]:outline-primary-30 dark:[&::-webkit-slider-thumb]:outline-primary-dark-30 " +
        "[&::-moz-range-thumb]:bg-primary dark:[&::-moz-range-thumb]:bg-primary-dark",

    neutral:
        "bg-gray-200 dark:bg-neutral-800 " +
        "[&::-webkit-slider-thumb]:bg-gray-900 dark:[&::-webkit-slider-thumb]:bg-neutral-100 " +
        "[&::-webkit-slider-thumb]:outline-5 hover:[&::-webkit-slider-thumb]:outline-10 " +
        "[&::-webkit-slider-thumb]:outline-gray-900/20 dark:[&::-webkit-slider-thumb]:outline-neutral-100/20 " +
        "[&::-moz-range-thumb]:bg-gray-900 dark:[&::-moz-range-thumb]:bg-neutral-100",

    secondary:
        "bg-secondary-30 dark:bg-secondary-dark-30 " +
        "[&::-webkit-slider-thumb]:bg-secondary-700 dark:[&::-webkit-slider-thumb]:bg-secondary-dark-700 " +
        "[&::-webkit-slider-thumb]:outline-5 hover:[&::-webkit-slider-thumb]:outline-10 " +
        "[&::-webkit-slider-thumb]:outline-secondary-30 dark:[&::-webkit-slider-thumb]:outline-secondary-dark-30 " +
        "[&::-moz-range-thumb]:bg-secondary-700 dark:[&::-moz-range-thumb]:bg-secondary-dark-700",

    error:
        "bg-error-30 dark:bg-error-dark-30 " +
        "[&::-webkit-slider-thumb]:bg-error dark:[&::-webkit-slider-thumb]:bg-error-dark " +
        "[&::-webkit-slider-thumb]:outline-5 hover:[&::-webkit-slider-thumb]:outline-10 " +
        "[&::-webkit-slider-thumb]:outline-error-30 dark:[&::-webkit-slider-thumb]:outline-error-dark-30 " +
        "[&::-moz-range-thumb]:bg-error dark:[&::-moz-range-thumb]:bg-error-dark",

    warning:
        "bg-warning-30 dark:bg-warning-dark-30 " +
        "[&::-webkit-slider-thumb]:bg-warning dark:[&::-webkit-slider-thumb]:bg-warning-dark " +
        "[&::-webkit-slider-thumb]:outline-5 hover:[&::-webkit-slider-thumb]:outline-10 " +
        "[&::-webkit-slider-thumb]:outline-warning-30 dark:[&::-webkit-slider-thumb]:outline-warning-dark-30 " +
        "[&::-moz-range-thumb]:bg-warning dark:[&::-moz-range-thumb]:bg-warning-dark",

    success:
        "bg-success-30 dark:bg-success-dark-30 " +
        "[&::-webkit-slider-thumb]:bg-success dark:[&::-webkit-slider-thumb]:bg-success-dark " +
        "[&::-webkit-slider-thumb]:outline-5 hover:[&::-webkit-slider-thumb]:outline-10 " +
        "[&::-webkit-slider-thumb]:outline-success-30 dark:[&::-webkit-slider-thumb]:outline-success-dark-30 " +
        "[&::-moz-range-thumb]:bg-success dark:[&::-moz-range-thumb]:bg-success-dark",

    info:
        "bg-info-30 dark:bg-info-dark-30 " +
        "[&::-webkit-slider-thumb]:bg-info dark:[&::-webkit-slider-thumb]:bg-info-dark " +
        "[&::-webkit-slider-thumb]:outline-5 hover:[&::-webkit-slider-thumb]:outline-10 " +
        "[&::-webkit-slider-thumb]:outline-info-30 dark:[&::-webkit-slider-thumb]:outline-info-dark-30 " +
        "[&::-moz-range-thumb]:bg-info dark:[&::-moz-range-thumb]:bg-info-dark",
} as const;

const SliderMarkColor = {
    primary: "bg-primary/50 dark:bg-primary-dark/60",
    neutral: "bg-gray-400 dark:bg-neutral-500",
    secondary: "bg-secondary/60 dark:bg-secondary-dark/60",
    error: "bg-error/50 dark:bg-error-dark/60",
    warning: "bg-warning/50 dark:bg-warning-dark/60",
    success: "bg-success/50 dark:bg-success-dark/60",
    info: "bg-info/50 dark:bg-info-dark/60",
} as const;

const SliderSize = {
    sm: "h-1 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:h-3",
    md: "h-2 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:h-4",
    lg: "h-3 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:h-5",
    xl: "h-4 [&::-webkit-slider-thumb]:w-6 [&::-webkit-slider-thumb]:h-6 [&::-moz-range-thumb]:w-6 [&::-moz-range-thumb]:h-6",
} as const;

export type SliderColorType = keyof typeof SliderColor;
export type SliderSizeType = keyof typeof SliderSize;

export type SliderProps = {
    label?: string;
    prefixIcon?: React.ReactNode;
    suffixIcon?: React.ReactNode;
    color?: SliderColorType;
    sliderSize?: SliderSizeType;
    showTooltip?: boolean;
    showMarks?: boolean;
    showInput?: boolean;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "size" | "type" | "color">;

export const Slider: React.FC<SliderProps> = ({
    id,
    name,
    label,
    min = 0,
    max = 100,
    step = 1,
    value: controlledValue,
    defaultValue,
    disabled = false,
    showTooltip = true,
    showMarks = true,
    showInput = true,
    onChange,
    color = "primary",
    prefixIcon,
    suffixIcon,
    sliderSize = "md",
    ...props
}) => {
    const [internalValue, setInternalValue] = useState<number>(
        defaultValue !== undefined ? Number(defaultValue) : Number(min)
    );
    const [isInteracting, setIsInteracting] = useState(false);

    const isControlled = controlledValue !== undefined;
    const currentValue = isControlled ? Number(controlledValue) : internalValue;

    const sliderColorClassName = SliderColor[color];
    const sliderSizeClassName = SliderSize[sliderSize];

    const thumbWidthMap = { sm: 12, md: 16, lg: 20, xl: 24 };
    const thumbWidth = thumbWidthMap[sliderSize];

    const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!isControlled) {
            const parsed = Number(e.target.value);
            setInternalValue(Number.isNaN(parsed) ? Number(min) : parsed);
        }
        onChange?.(e);
    };

    const getTooltipStyle = (): React.CSSProperties => {
        const numericMin = Number(min);
        const numericMax = Number(max);
        const range = numericMax - numericMin;
        const clampedValue = Math.min(numericMax, Math.max(numericMin, currentValue || 0));
        const percentage = range === 0 ? 0 : (clampedValue - numericMin) / range;
        const offset = percentage * -thumbWidth + thumbWidth / 2;

        return {
            left: `calc(${percentage * 100}% + ${offset}px)`,
            opacity: isInteracting ? 1 : 0,
            pointerEvents: "none",
        };
    };

    const renderMarks = () => {
        const numericStep = Number(step);
        const numericMin = Number(min);
        const numericMax = Number(max);
        const range = numericMax - numericMin;

        if (!showMarks || numericStep <= 1 || range <= 0) return null;

        const stepCount = Math.floor(range / numericStep);
        if (stepCount <= 0 || stepCount > 50) return null;

        const marks = Array.from({ length: stepCount + 1 }, (_, i) => {
            const left = (i / stepCount) * 100;
            return (
                <span
                    key={i}
                    className={cn(
                        "absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-[2px] h-1.5 rounded-full",
                        disabled ? "bg-gray-300 dark:bg-neutral-700" : SliderMarkColor[color]
                    )}
                    style={{ left: `${left}%` }}
                />
            );
        });

        return (
            <div
                aria-hidden="true"
                className="absolute top-full mt-2 pointer-events-none"
                style={{
                    left: `${thumbWidth / 2}px`,
                    right: `${thumbWidth / 2}px`,
                }}
            >
                {marks}
            </div>
        );
    };

    const inputId = id || name || "slider-range";

    return (
        <div className={cn("w-full", showMarks && Number(step) > 1 && "pb-3")}>
            {label && (
                <label
                    htmlFor={inputId}
                    className="block text-sm font-medium mb-2 text-gray-900 dark:text-neutral-100"
                >
                    {label}
                </label>
            )}

            <div className="flex items-center gap-3">
                {prefixIcon && (
                    <span className="shrink-0 text-gray-500 dark:text-neutral-400">
                        {prefixIcon}
                    </span>
                )}

                <div
                    className="relative w-full flex items-center py-2"
                    onMouseEnter={() => !disabled && setIsInteracting(true)}
                    onMouseLeave={() => setIsInteracting(false)}
                >
                    {showTooltip && !disabled && (
                        <div
                            className="absolute z-20 -top-6 transition-opacity duration-200"
                            style={getTooltipStyle()}
                        >
                            <Tooltip
                                text={String(currentValue)}
                                isOpen={isInteracting}
                                placement="top"
                                color={color === "secondary" ? "neutral" : color}
                            >
                                <span className="block w-0 h-0" />
                            </Tooltip>
                        </div>
                    )}

                    <input
                        {...props}
                        id={inputId}
                        name={name}
                        type="range"
                        disabled={disabled}
                        min={min}
                        max={max}
                        step={step}
                        value={currentValue}
                        onChange={handleValueChange}
                        onMouseDown={() => !disabled && setIsInteracting(true)}
                        onMouseUp={() => setIsInteracting(false)}
                        onTouchStart={() => !disabled && setIsInteracting(true)}
                        onTouchEnd={() => setIsInteracting(false)}
                        onFocus={() => !disabled && setIsInteracting(true)}
                        onBlur={() => setIsInteracting(false)}
                        className={cn(
                            "w-full rounded-full appearance-none transition-all duration-200",
                            "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:transition-all [&::-webkit-slider-thumb]:duration-200",
                            "[&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:appearance-none [&::-moz-range-thumb]:border-0",
                            sliderSizeClassName,
                            disabled
                                ? cn(
                                    "bg-gray-200 dark:bg-neutral-800 [&::-webkit-slider-thumb]:bg-gray-400 dark:[&::-webkit-slider-thumb]:bg-neutral-600 [&::-moz-range-thumb]:bg-gray-400 dark:[&::-moz-range-thumb]:bg-neutral-600",
                                    "opacity-50 cursor-not-allowed"
                                )
                                : cn(sliderColorClassName, "cursor-pointer")
                        )}
                    />

                    {renderMarks()}
                </div>

                {suffixIcon && (
                    <span className="shrink-0 text-gray-500 dark:text-neutral-400">
                        {suffixIcon}
                    </span>
                )}

                {showInput && (
                    <div className="w-24 shrink-0">
                        <TextInput
                            type="number"
                            aria-label={label ? `${label} value` : "Slider value"}
                            min={min}
                            max={max}
                            step={step}
                            disabled={disabled}
                            value={Number.isNaN(currentValue) ? "" : currentValue}
                            onChange={handleValueChange}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};