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
    const isMovingFocusRef = useRef(false);
    const inputSizeClasses = CodeInputSize[inputSize];

    const moveFocusTo = (targetIndex: number) => {
        if (targetIndex < 0 || targetIndex >= length) return;
        isMovingFocusRef.current = true;
        inputRefs.current[targetIndex]?.focus();
        inputRefs.current[targetIndex]?.select();
        requestAnimationFrame(() => {
            isMovingFocusRef.current = false;
        });
    };

    const handleInputChange = (index: number, rawValue: string) => {
        const sanitized = rawValue.replace(/\s/g, "");
        if (!sanitized) {
            const chars = Array.from({ length }, (_, i) => value[i] ?? "");
            chars[index] = "";
            onCodeChange(chars.join(""));
            return;
        }

        // Ambil karakter terakhir jika user menimpa kotak yang sudah terisi,
        // atau sebar jika user mengetik cepat / autofill beberapa digit sekaligus
        const existingChar = value[index] ?? "";
        const incomingChars =
            sanitized.length > 1 && existingChar && sanitized.startsWith(existingChar)
                ? sanitized.slice(existingChar.length)
                : sanitized.length > 1 && existingChar && sanitized.endsWith(existingChar)
                    ? sanitized.slice(0, sanitized.length - existingChar.length)
                    : sanitized;

        const chars = Array.from({ length }, (_, i) => value[i] ?? "");
        const charsToInsert = incomingChars.slice(0, length - index).split("");

        charsToInsert.forEach((char, offset) => {
            chars[index + offset] = char;
        });

        onCodeChange(chars.join(""));

        const nextIndex = Math.min(index + charsToInsert.length, length - 1);
        if (index + charsToInsert.length < length) {
            moveFocusTo(nextIndex);
        } else {
            inputRefs.current[nextIndex]?.select();
        }
    };

    const handleFocus = (index: number) => {
        if (isMovingFocusRef.current) return;

        const firstEmptyIndex = Array.from({ length }, (_, i) => i).find(
            (i) => !value[i]
        );

        if (firstEmptyIndex !== undefined && firstEmptyIndex < index) {
            moveFocusTo(firstEmptyIndex);
        } else {
            inputRefs.current[index]?.select();
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === "Backspace") {
            e.preventDefault();
            const chars = Array.from({ length }, (_, i) => value[i] ?? "");
            if (chars[index]) {
                chars[index] = "";
                onCodeChange(chars.join(""));
            } else if (index > 0) {
                chars[index - 1] = "";
                onCodeChange(chars.join(""));
                moveFocusTo(index - 1);
            }
        } else if (e.key === "ArrowLeft" && index > 0) {
            e.preventDefault();
            moveFocusTo(index - 1);
        } else if (e.key === "ArrowRight" && index < length - 1) {
            e.preventDefault();
            moveFocusTo(index + 1);
        } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            // Jika karakter yang diketik sama persis dengan isi kotak saat ini,
            // onChange tidak akan terpicu oleh browser — langsung lompat ke kotak berikutnya
            if (value[index] === e.key && index < length - 1) {
                e.preventDefault();
                moveFocusTo(index + 1);
            }
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (disabled) return;

        const pastedData = e.clipboardData.getData("text").replace(/\s/g, "").slice(0, length);
        if (!pastedData) return;

        const chars = Array.from({ length }, (_, i) => pastedData[i] ?? value[i] ?? "");
        onCodeChange(chars.join(""));

        const nextFocusIndex = Math.min(pastedData.length, length - 1);
        moveFocusTo(nextFocusIndex);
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