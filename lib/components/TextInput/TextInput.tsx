import React, { type InputHTMLAttributes } from 'react';
import { cn } from 'clsx-for-tailwind';

export type TextInputProps = {
    label?: string;
    error?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>;

export const TextInput = React.forwardRef<HTMLInputElement, TextInputProps>(
    ({
        label,
        id,
        name,
        error,
        ...props
    }, ref) => {
        return (
            <div className="w-full">
                {label && (
                    <label
                        htmlFor={id || name}
                        className="block text-sm font-medium mb-1 text-gray-900 dark:text-neutral-100"
                    >
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    id={id || name}
                    name={name}
                    className={cn(
                        'block w-full px-3 py-2 border rounded-md shadow-sm sm:text-sm transition-colors',
                        'bg-white border-gray-200 text-gray-900 placeholder:text-gray-400',
                        'dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-500',
                        'focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary dark:focus:ring-primary-dark dark:focus:border-primary-dark',
                        error && 'border-error dark:border-error-dark focus:ring-error focus:border-error dark:focus:ring-error-dark dark:focus:border-error-dark',
                        props.disabled && 'opacity-50 bg-gray-100 dark:bg-neutral-800 cursor-not-allowed'
                    )}
                    {...props}
                />
                {error && (
                    <p className="mt-1 text-sm text-error dark:text-error-dark">{error}</p>
                )}
            </div>
        );
    }
);

TextInput.displayName = 'TextInput';