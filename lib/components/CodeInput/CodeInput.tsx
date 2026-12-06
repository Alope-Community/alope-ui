import { cn } from "clsx-for-tailwind";
import React, { useRef, type InputHTMLAttributes, type KeyboardEvent } from "react";

const CodeInputSize = {
    sm: "w-10 h-10 text-sm",
    md: "w-12 h-12 text-base",
    lg: "w-14 h-14 text-lg",
    xl: "w-16 h-16 text-xl",
} as const;

export type CodeInputSizeType = keyof typeof CodeInputSize;

export type CodeInputProps = {
    label?: string;
    error?: string;
    value: string;
    length: number;
    onCodeChange: (code: string) => void;
    inputSize?: CodeInputSizeType;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "className" | "value" | "maxLength">;

export const CodeInput: React.FC<CodeInputProps> = ({
    id,
    label,
    error,
    length,
    value = "",
    disabled,
    name,
    onCodeChange,
    inputSize = "md",
    inputMode = "numeric",
    ...props
}) => {
    const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
    const inputSizeClasses = CodeInputSize[inputSize];

    const handleInputChange = (index: number, newChar: string) => {
        const sanitizedChar = newChar.slice(-1);
        const chars = Array.from({ length }, (_, i) => value[i] ?? "");
        chars[index] = sanitizedChar;

        const nextCode = chars.join("");
        onCodeChange(nextCode);

        if (sanitizedChar && index < length - 1) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleFocus = (index: number) => {
        const firstEmptyIndex = Array.from({ length }, (_, i) => i).find(
            (i) => !value[i]
        );

        if (firstEmptyIndex !== undefined && firstEmptyIndex < index) {
            inputRefs.current[firstEmptyIndex]?.focus();
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === "Backspace") {
            if (value[index]) {
                const chars = Array.from({ length }, (_, i) => value[i] ?? "");
                chars[index] = "";
                onCodeChange(chars.join(""));
            } else if (index > 0) {
                inputRefs.current[index - 1]?.focus();
            }
        } else if (e.key === "ArrowLeft" && index > 0) {
            e.preventDefault();
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === "ArrowRight" && index < length - 1) {
            e.preventDefault();
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (disabled) return;

        const pastedData = e.clipboardData.getData("text").trim().slice(0, length);
        if (!pastedData) return;

        const chars = Array.from({ length }, (_, i) => pastedData[i] ?? value[i] ?? "");
        onCodeChange(chars.join(""));

        const nextFocusIndex = Math.min(pastedData.length, length - 1);
        inputRefs.current[nextFocusIndex]?.focus();
    };

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={id || name ? `${id || name}-0` : undefined}
                    className="block text-sm font-medium mb-1.5 text-gray-900 dark:text-neutral-100"
                >
                    {label}
                </label>
            )}

            <div className="flex flex-wrap gap-2" onPaste={handlePaste}>
                {Array.from({ length }, (_, index) => (
                    <input
                        key={index}
                        id={id || name ? `${id || name}-${index}` : undefined}
                        name={name ? `${name}[${index}]` : undefined}
                        ref={(el) => {
                            inputRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode={inputMode}
                        autoComplete={index === 0 ? "one-time-code" : "off"}
                        aria-label={`${label ?? "Code"} digit ${index + 1}`}
                        disabled={disabled}
                        value={value[index] ?? ""}
                        maxLength={1}
                        onChange={(e) => handleInputChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        onFocus={() => handleFocus(index)}
                        className={cn(
                            "text-center font-semibold border rounded-md shadow-sm transition-colors",
                            "bg-white border-gray-200 text-gray-900 placeholder:text-gray-400",
                            "dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-500",
                            "focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary dark:focus:ring-primary-dark dark:focus:border-primary-dark",
                            inputSizeClasses,
                            error &&
                            "border-error dark:border-error-dark focus:ring-error focus:border-error dark:focus:ring-error-dark dark:focus:border-error-dark",
                            disabled && "opacity-50 bg-gray-100 dark:bg-neutral-800 cursor-not-allowed"
                        )}
                        {...props}
                    />
                ))}
            </div>

            {error && (
                <p className="mt-1.5 text-sm text-error dark:text-error-dark">
                    {error}
                </p>
            )}
        </div>
    );
};