import React, { type TextareaHTMLAttributes, useRef, useEffect } from 'react';
import { cn } from 'clsx-for-tailwind';

export type TextareaType = {
    label?: string;
    error?: string;
    autoResize?: boolean;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'>;

export const Textarea: React.FC<TextareaType> = ({
    label,
    id,
    name,
    error,
    autoResize = false,
    onInput,
    ...props
}) => {
    const textareaRef = useRef<HTMLTextAreaElement | null>(null);

    const handleResize = () => {
        const el = textareaRef.current;
        if (el) {
            el.style.height = 'auto';
            el.style.height = `${el.scrollHeight}px`;
        }
    };

    useEffect(() => {
        if (autoResize) handleResize();
    }, [autoResize, props.value]);

    const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
        if (autoResize) handleResize();
        onInput?.(e);
    };

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={id || name}
                    className="inline-block text-sm font-medium mb-1 text-gray-900 dark:text-neutral-100"
                >
                    {label}
                </label>
            )}

            <textarea
                id={id || name}
                name={name}
                rows={autoResize ? 1 : 5}
                ref={textareaRef}
                onInput={handleInput}
                className={cn(
                    'w-full block px-3 py-2 border rounded-md shadow-sm sm:text-sm min-h-[58px] max-h-[10rem] transition-colors',
                    'bg-white border-gray-200 text-gray-900 placeholder:text-gray-400',
                    'dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-500',
                    'focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary dark:focus:ring-primary-dark dark:focus:border-primary-dark',
                    autoResize ? 'resize-none overflow-hidden' : 'resize-y overflow-y-auto',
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
};