import React, { useId, useState, type InputHTMLAttributes } from 'react';
import { cn } from 'clsx-for-tailwind';

export type TextInputProps = {
    label?: string;
    error?: string;
    prefixIcon?: React.ReactNode;
    suffixIcon?: React.ReactNode;
    floatingLabel?: boolean;
    showPasswordToggle?: boolean;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>;

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
    (
        {
            label,
            id,
            name,
            error,
            type = 'text',
            prefixIcon,
            suffixIcon,
            floatingLabel = false,
            showPasswordToggle = true,
            placeholder,
            disabled,
            ...props
        },
        ref
    ) => {
        const [showPassword, setShowPassword] = useState(false);
        const generatedId = useId();
        const inputId = id || name || generatedId;

        const isPassword = type === 'password';
        const hasPasswordToggle = isPassword && showPasswordToggle;
        const resolvedType = isPassword && showPassword ? 'text' : type;

        const hasRightElement = Boolean(suffixIcon || hasPasswordToggle);
        const rightPaddingClass =
            suffixIcon && hasPasswordToggle
                ? 'pe-16'
                : hasRightElement
                    ? 'pe-10'
                    : 'pe-3';

        return (
            <div className="w-full">
                {/* Standard Label */}
                {label && !floatingLabel && (
                    <label
                        htmlFor={inputId}
                        className="block text-sm font-medium mb-1 text-gray-900 dark:text-neutral-100"
                    >
                        {label}
                    </label>
                )}

                <div className="relative flex items-center">
                    {/* Prefix Icon */}
                    {prefixIcon && (
                        <span
                            className={cn(
                                'pointer-events-none absolute start-3 inline-flex items-center justify-center text-gray-400 dark:text-neutral-500',
                                disabled && 'opacity-50'
                            )}
                        >
                            {prefixIcon}
                        </span>
                    )}

                    <input
                        ref={ref}
                        id={inputId}
                        name={name}
                        type={resolvedType}
                        disabled={disabled}
                        placeholder={floatingLabel ? placeholder || ' ' : placeholder}
                        className={cn(
                            'peer block w-full border rounded-md shadow-sm sm:text-sm transition-colors',
                            'bg-white border-gray-200 text-gray-900',
                            'dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100',
                            'focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary dark:focus:ring-primary-dark dark:focus:border-primary-dark',
                            floatingLabel
                                ? 'py-2.5 placeholder:text-transparent focus:placeholder:text-gray-400 dark:focus:placeholder:text-neutral-500'
                                : 'py-2 placeholder:text-gray-400 dark:placeholder:text-neutral-500',
                            prefixIcon ? 'ps-10' : 'ps-3',
                            rightPaddingClass,
                            error &&
                            'border-error dark:border-error-dark focus:ring-error focus:border-error dark:focus:ring-error-dark dark:focus:border-error-dark',
                            disabled &&
                            'opacity-50 bg-gray-100 dark:bg-neutral-800 cursor-not-allowed'
                        )}
                        {...props}
                    />

                    {/* Floating Label */}
                    {label && floatingLabel && (
                        <label
                            htmlFor={inputId}
                            className={cn(
                                'pointer-events-none absolute top-0 -translate-y-1/2 px-1 text-xs font-medium transition-all duration-200 select-none',
                                'bg-white dark:bg-neutral-900',
                                'peer-placeholder-shown:top-1/2 peer-placeholder-shown:-translate-y-1/2 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal peer-placeholder-shown:bg-transparent',
                                'peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:font-medium peer-focus:bg-white dark:peer-focus:bg-neutral-900',
                                prefixIcon
                                    ? 'start-2.5 peer-placeholder-shown:start-10 peer-focus:start-2.5'
                                    : 'start-2.5',
                                error
                                    ? 'text-error dark:text-error-dark'
                                    : 'text-gray-500 dark:text-neutral-400 peer-focus:text-primary dark:peer-focus:text-primary-dark',
                                disabled && 'opacity-50'
                            )}
                        >
                            {label}
                        </label>
                    )}

                    {/* Suffix Icon & Password Toggle */}
                    {hasRightElement && (
                        <div className="absolute end-3 flex items-center gap-1.5">
                            {hasPasswordToggle && (
                                <button
                                    type="button"
                                    tabIndex={-1}
                                    disabled={disabled}
                                    onClick={() => setShowPassword((prev) => !prev)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    className={cn(
                                        'inline-flex items-center justify-center rounded p-0.5 text-gray-400 hover:text-gray-700 dark:text-neutral-500 dark:hover:text-neutral-200 transition-colors',
                                        disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
                                    )}
                                >
                                    {showPassword ? (
                                        <svg
                                            className="w-4 h-4"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                                            <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                                            <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
                                            <line x1="1" y1="1" x2="23" y2="23" />
                                        </svg>
                                    ) : (
                                        <svg
                                            className="w-4 h-4"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                            <circle cx="12" cy="12" r="3" />
                                        </svg>
                                    )}
                                </button>
                            )}

                            {suffixIcon && (
                                <span
                                    className={cn(
                                        'pointer-events-none inline-flex items-center justify-center text-gray-400 dark:text-neutral-500',
                                        disabled && 'opacity-50'
                                    )}
                                >
                                    {suffixIcon}
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {error && (
                    <p className="mt-1 text-sm text-error dark:text-error-dark">{error}</p>
                )}
            </div>
        );
    }
);

TextInput.displayName = 'TextInput';