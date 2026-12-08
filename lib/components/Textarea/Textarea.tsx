import React, {
    useEffect,
    useId,
    useImperativeHandle,
    useRef,
    type TextareaHTMLAttributes,
} from 'react';
import { cn } from 'clsx-for-tailwind';

export type TextareaProps = {
    label?: string;
    error?: string;
    autoResize?: boolean;
    floatingLabel?: boolean;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'>;

export type TextareaType = TextareaProps;

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
    (
        {
            label,
            id,
            name,
            error,
            autoResize = false,
            floatingLabel = false,
            placeholder,
            disabled,
            rows,
            onInput,
            ...props
        },
        ref
    ) => {
        const internalRef = useRef<HTMLTextAreaElement | null>(null);
        const generatedId = useId();
        const textareaId = id || name || generatedId;

        useImperativeHandle(ref, () => internalRef.current as HTMLTextAreaElement);

        const handleResize = () => {
            const el = internalRef.current;
            if (!el) return;

            el.style.height = 'auto';
            el.style.height = `${el.scrollHeight}px`;

            const computedMaxHeight = parseFloat(getComputedStyle(el).maxHeight);
            if (!Number.isNaN(computedMaxHeight) && el.scrollHeight > computedMaxHeight) {
                el.style.overflowY = 'auto';
            } else {
                el.style.overflowY = 'hidden';
            }
        };

        useEffect(() => {
            if (autoResize) {
                handleResize();
            }
        }, [autoResize, props.value, props.defaultValue]);

        const handleInput = (e: React.FormEvent<HTMLTextAreaElement>) => {
            if (autoResize) {
                handleResize();
            }
            onInput?.(e);
        };

        return (
            <div className="w-full">
                {/* Standard Label */}
                {label && !floatingLabel && (
                    <label
                        htmlFor={textareaId}
                        className="block text-sm font-medium mb-1 text-gray-900 dark:text-neutral-100"
                    >
                        {label}
                    </label>
                )}

                <div className="relative">
                    <textarea
                        {...props}
                        ref={internalRef}
                        id={textareaId}
                        name={name}
                        disabled={disabled}
                        rows={rows ?? (autoResize ? 1 : 4)}
                        placeholder={floatingLabel ? placeholder || ' ' : placeholder}
                        onInput={handleInput}
                        className={cn(
                            'peer block w-full px-3 border rounded-md shadow-sm sm:text-sm min-h-[58px] max-h-[10rem] transition-colors',
                            'bg-white border-gray-200 text-gray-900',
                            'dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100',
                            'focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary dark:focus:ring-primary-dark dark:focus:border-primary-dark',
                            floatingLabel
                                ? 'py-2.5 placeholder:text-transparent focus:placeholder:text-gray-400 dark:focus:placeholder:text-neutral-500'
                                : 'py-2 placeholder:text-gray-400 dark:placeholder:text-neutral-500',
                            autoResize ? 'resize-none overflow-hidden' : 'resize-y overflow-y-auto',
                            error &&
                            'border-error dark:border-error-dark focus:ring-error focus:border-error dark:focus:ring-error-dark dark:focus:border-error-dark',
                            disabled &&
                            'opacity-50 bg-gray-100 dark:bg-neutral-800 cursor-not-allowed'
                        )}
                    />

                    {/* Floating Label */}
                    {label && floatingLabel && (
                        <label
                            htmlFor={textareaId}
                            className={cn(
                                'pointer-events-none absolute start-2.5 top-0 -translate-y-1/2 px-1 text-xs font-medium transition-all duration-200 select-none',
                                'bg-white dark:bg-neutral-900',
                                'peer-placeholder-shown:top-3 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:text-sm peer-placeholder-shown:font-normal peer-placeholder-shown:bg-transparent',
                                'peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:text-xs peer-focus:font-medium peer-focus:bg-white dark:peer-focus:bg-neutral-900',
                                error
                                    ? 'text-error dark:text-error-dark'
                                    : 'text-gray-500 dark:text-neutral-400 peer-focus:text-primary dark:peer-focus:text-primary-dark',
                                disabled && 'opacity-50'
                            )}
                        >
                            {label}
                        </label>
                    )}
                </div>

                {error && (
                    <p className="mt-1 text-sm text-error dark:text-error-dark">{error}</p>
                )}
            </div>
        );
    }
);

Textarea.displayName = 'Textarea';