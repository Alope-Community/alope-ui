import { cn } from "clsx-for-tailwind";
import React, {
    useEffect,
    useId,
    useImperativeHandle,
    useRef,
    useState,
    type InputHTMLAttributes,
} from "react";

const NumberInputSizes = {
    sm: {
        container: "h-9 text-xs",
        input: "px-2.5",
        button: "w-8 text-xs",
        stackedBtn: "w-7",
        icon: "w-3.5 h-3.5",
    },
    md: {
        container: "h-10 text-sm",
        input: "px-3",
        button: "w-10 text-sm",
        stackedBtn: "w-8",
        icon: "w-4 h-4",
    },
    lg: {
        container: "h-12 text-base",
        input: "px-3.5",
        button: "w-12 text-base",
        stackedBtn: "w-9",
        icon: "w-4 h-4",
    },
} as const;

const NumberInputFocusColors = {
    primary:
        "focus-within:ring-1 focus-within:ring-primary focus-within:border-primary dark:focus-within:ring-primary-dark dark:focus-within:border-primary-dark",
    neutral:
        "focus-within:ring-1 focus-within:ring-gray-900 focus-within:border-gray-900 dark:focus-within:ring-neutral-400 dark:focus-within:border-neutral-400",
    secondary:
        "focus-within:ring-1 focus-within:ring-secondary focus-within:border-secondary dark:focus-within:ring-secondary-dark dark:focus-within:border-secondary-dark",
    success:
        "focus-within:ring-1 focus-within:ring-success focus-within:border-success dark:focus-within:ring-success-dark dark:focus-within:border-success-dark",
    warning:
        "focus-within:ring-1 focus-within:ring-warning focus-within:border-warning dark:focus-within:ring-warning-dark dark:focus-within:border-warning-dark",
    error:
        "focus-within:ring-1 focus-within:ring-error focus-within:border-error dark:focus-within:ring-error-dark dark:focus-within:border-error-dark",
    info:
        "focus-within:ring-1 focus-within:ring-info focus-within:border-info dark:focus-within:ring-info-dark dark:focus-within:border-info-dark",
} as const;

export type NumberInputSize = keyof typeof NumberInputSizes;
export type NumberInputColor = keyof typeof NumberInputFocusColors;
export type NumberInputControlsLayout = "split" | "stacked";

export type NumberInputProps = {
    label?: string;
    helperText?: string;
    error?: string;
    floatingLabel?: boolean;
    value?: number | null;
    defaultValue?: number;
    min?: number;
    max?: number;
    step?: number;
    precision?: number;
    /** Locale untuk Intl.NumberFormat (default: 'id-ID') */
    locale?: string;
    /** Kode mata uang ISO 4217, misal: 'IDR', 'USD', 'EUR' */
    currency?: string;
    /** Opsi lanjutan Intl.NumberFormat */
    formatOptions?: Intl.NumberFormatOptions;
    /** Tampilan tombol + / - (default: 'split') */
    controlsLayout?: NumberInputControlsLayout;
    /** Sembunyikan tombol + / - jika diperlukan */
    showControls?: boolean;
    inputSize?: NumberInputSize;
    color?: NumberInputColor;
    onValueChange?: (value: number | null) => void;
} & Omit<
    InputHTMLAttributes<HTMLInputElement>,
    "className" | "size" | "type" | "value" | "defaultValue" | "onChange" | "color" | "min" | "max" | "step"
>;

function clampValue(val: number, min?: number, max?: number): number {
    let next = val;
    if (typeof min === "number") next = Math.max(min, next);
    if (typeof max === "number") next = Math.min(max, next);
    return next;
}

function roundToPrecision(val: number, precision?: number): number {
    if (typeof precision === "number" && precision >= 0) {
        const factor = Math.pow(10, precision);
        return Math.round(val * factor) / factor;
    }
    return Number(val.toFixed(10));
}

export const NumberInput = React.forwardRef<HTMLInputElement, NumberInputProps>(
    (
        {
            label,
            helperText,
            error,
            floatingLabel = false,
            id,
            name,
            value: controlledValue,
            defaultValue,
            min,
            max,
            step = 1,
            precision,
            locale = "id-ID",
            currency,
            formatOptions,
            controlsLayout = "split",
            showControls = true,
            inputSize = "md",
            color = "primary",
            disabled = false,
            readOnly = false,
            placeholder,
            onValueChange,
            onFocus,
            onBlur,
            ...props
        },
        ref
    ) => {
        const generatedId = useId();
        const inputId = id || name || generatedId;
        const internalRef = useRef<HTMLInputElement>(null);
        useImperativeHandle(ref, () => internalRef.current as HTMLInputElement);

        const isControlled = controlledValue !== undefined;
        const [internalValue, setInternalValue] = useState<number | null>(
            defaultValue !== undefined ? defaultValue : null
        );
        const [isFocused, setIsFocused] = useState(false);
        const [draftText, setDraftText] = useState("");

        const currentValue = isControlled ? controlledValue : internalValue;

        const formatNumber = (num: number | null): string => {
            if (num === null || Number.isNaN(num)) return "";

            const resolvedOptions: Intl.NumberFormatOptions = {
                ...(currency ? { style: "currency", currency } : {}),
                ...(typeof precision === "number"
                    ? { minimumFractionDigits: precision, maximumFractionDigits: precision }
                    : {}),
                ...formatOptions,
            };

            try {
                return new Intl.NumberFormat(locale, resolvedOptions).format(num);
            } catch {
                return String(num);
            }
        };

        useEffect(() => {
            if (!isFocused) {
                setDraftText(formatNumber(currentValue));
            }
        }, [currentValue, isFocused, locale, currency, precision]);

        const commitValue = (next: number | null) => {
            if (next !== null) {
                const clamped = roundToPrecision(clampValue(next, min, max), precision);
                if (!isControlled) setInternalValue(clamped);
                onValueChange?.(clamped);
                setDraftText(isFocused ? String(clamped) : formatNumber(clamped));
                return;
            }

            if (!isControlled) setInternalValue(null);
            onValueChange?.(null);
            setDraftText("");
        };

        const handleStep = (direction: 1 | -1) => {
            if (disabled || readOnly) return;
            const base = currentValue ?? (typeof min === "number" ? min : 0);
            const next = roundToPrecision(base + step * direction, precision);
            commitValue(next);
        };

        const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const raw = e.target.value;
            setDraftText(raw);

            if (raw.trim() === "" || raw === "-") {
                if (!isControlled) setInternalValue(null);
                onValueChange?.(null);
                return;
            }

            const normalized = raw.replace(/,/g, ".");
            const parsed = Number(normalized);
            if (!Number.isNaN(parsed)) {
                if (!isControlled) setInternalValue(parsed);
                onValueChange?.(parsed);
            }
        };

        const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
            setIsFocused(true);
            setDraftText(currentValue !== null && !Number.isNaN(currentValue) ? String(currentValue) : "");
            onFocus?.(e);
        };

        const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
            setIsFocused(false);
            const raw = draftText.trim();

            if (raw === "" || raw === "-") {
                commitValue(null);
            } else {
                const normalized = raw.replace(/,/g, ".");
                const parsed = Number(normalized);
                commitValue(Number.isNaN(parsed) ? currentValue : parsed);
            }

            onBlur?.(e);
        };

        const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
            if (e.key === "ArrowUp") {
                e.preventDefault();
                handleStep(1);
            } else if (e.key === "ArrowDown") {
                e.preventDefault();
                handleStep(-1);
            }
        };

        const sizeClasses = NumberInputSizes[inputSize];
        const isAtMin = typeof min === "number" && currentValue !== null && currentValue <= min;
        const isAtMax = typeof max === "number" && currentValue !== null && currentValue >= max;

        const displayedValue = isFocused ? draftText : formatNumber(currentValue);

        const buttonBaseClass = cn(
            "inline-flex shrink-0 items-center justify-center transition-colors select-none",
            "text-gray-600 hover:bg-gray-100 hover:text-gray-900",
            "dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
            "disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent dark:disabled:hover:bg-transparent",
            !disabled && !readOnly ? "cursor-pointer" : "cursor-not-allowed"
        );

        return (
            <div className="w-full">
                {label && !floatingLabel && (
                    <label
                        htmlFor={inputId}
                        className="block text-sm font-medium mb-1 text-gray-900 dark:text-neutral-100"
                    >
                        {label}
                    </label>
                )}

                <div className="relative">
                    <div
                        className={cn(
                            "flex items-stretch w-full overflow-hidden rounded-md border shadow-sm transition-colors",
                            "bg-white border-gray-200 text-gray-900",
                            "dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100",
                            sizeClasses.container,
                            error
                                ? "border-error dark:border-error-dark focus-within:ring-1 focus-within:ring-error focus-within:border-error dark:focus-within:ring-error-dark dark:focus-within:border-error-dark"
                                : NumberInputFocusColors[color],
                            disabled && "opacity-50 bg-gray-100 dark:bg-neutral-800 cursor-not-allowed"
                        )}
                    >
                        {/* Tombol Decrement (kiri pada mode split) */}
                        {showControls && controlsLayout === "split" && (
                            <button
                                type="button"
                                aria-label="Decrease value"
                                disabled={disabled || readOnly || isAtMin}
                                onClick={() => handleStep(-1)}
                                className={cn(
                                    buttonBaseClass,
                                    sizeClasses.button,
                                    "border-r border-gray-200 dark:border-neutral-800"
                                )}
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    className={sizeClasses.icon}
                                >
                                    <path strokeLinecap="round" d="M5 12h14" />
                                </svg>
                            </button>
                        )}

                        <input
                            {...props}
                            ref={internalRef}
                            id={inputId}
                            name={name}
                            type="text"
                            inputMode="decimal"
                            role="spinbutton"
                            aria-valuemin={min}
                            aria-valuemax={max}
                            aria-valuenow={currentValue ?? undefined}
                            disabled={disabled}
                            readOnly={readOnly}
                            value={displayedValue}
                            placeholder={floatingLabel ? placeholder || " " : placeholder}
                            onChange={handleInputChange}
                            onFocus={handleFocus}
                            onBlur={handleBlur}
                            onKeyDown={handleKeyDown}
                            className={cn(
                                "peer w-full min-w-0 bg-transparent focus:outline-none tabular-nums",
                                sizeClasses.input,
                                controlsLayout === "split" && showControls ? "text-center" : "text-left",
                                floatingLabel
                                    ? "placeholder:text-transparent focus:placeholder:text-gray-400 dark:focus:placeholder:text-neutral-500"
                                    : "placeholder:text-gray-400 dark:placeholder:text-neutral-500",
                                disabled && "cursor-not-allowed"
                            )}
                        />

                        {/* Tombol Increment (kanan pada mode split) */}
                        {showControls && controlsLayout === "split" && (
                            <button
                                type="button"
                                aria-label="Increase value"
                                disabled={disabled || readOnly || isAtMax}
                                onClick={() => handleStep(1)}
                                className={cn(
                                    buttonBaseClass,
                                    sizeClasses.button,
                                    "border-l border-gray-200 dark:border-neutral-800"
                                )}
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.2"
                                    className={sizeClasses.icon}
                                >
                                    <path strokeLinecap="round" d="M12 5v14M5 12h14" />
                                </svg>
                            </button>
                        )}

                        {/* Tombol Stacked (naik/turun di sisi kanan) */}
                        {showControls && controlsLayout === "stacked" && (
                            <div className="flex flex-col shrink-0 border-l border-gray-200 dark:border-neutral-800">
                                <button
                                    type="button"
                                    aria-label="Increase value"
                                    disabled={disabled || readOnly || isAtMax}
                                    onClick={() => handleStep(1)}
                                    className={cn(
                                        buttonBaseClass,
                                        sizeClasses.stackedBtn,
                                        "flex-1 border-b border-gray-200 dark:border-neutral-800"
                                    )}
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.4"
                                        className="w-3 h-3"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m18 15-6-6-6 6" />
                                    </svg>
                                </button>
                                <button
                                    type="button"
                                    aria-label="Decrease value"
                                    disabled={disabled || readOnly || isAtMin}
                                    onClick={() => handleStep(-1)}
                                    className={cn(buttonBaseClass, sizeClasses.stackedBtn, "flex-1")}
                                >
                                    <svg
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.4"
                                        className="w-3 h-3"
                                    >
                                        <path strokeLinecap="round" strokeLinejoin="round" d="m6 9 6 6 6-6" />
                                    </svg>
                                </button>
                            </div>
                        )}
                    </div>

                    {label && floatingLabel && (
                        <label
                            htmlFor={inputId}
                            className={cn(
                                "pointer-events-none absolute top-0 -translate-y-1/2 px-1 text-xs font-medium transition-all duration-200 select-none",
                                "bg-white dark:bg-neutral-900",
                                showControls && controlsLayout === "split" ? "start-12" : "start-2.5",
                                error
                                    ? "text-error dark:text-error-dark"
                                    : isFocused
                                        ? "text-primary dark:text-primary-dark"
                                        : "text-gray-500 dark:text-neutral-400"
                            )}
                        >
                            {label}
                        </label>
                    )}
                </div>

                {error ? (
                    <p className="mt-1 text-sm text-error dark:text-error-dark">{error}</p>
                ) : (
                    helperText && (
                        <p className="mt-1 text-xs text-gray-500 dark:text-neutral-400">{helperText}</p>
                    )
                )}
            </div>
        );
    }
);

NumberInput.displayName = "NumberInput";
