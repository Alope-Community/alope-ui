import { cn } from 'clsx-for-tailwind';
import React from 'react';

export type RadioOptionType = {
    label: string;
    value: string;
};

const RadioSizes = {
    sm: {
        container: 'text-xs px-2.5 py-1.5 gap-2',
        radio: 'w-4 h-4',
    },
    md: {
        container: 'text-sm px-3 py-2 gap-2.5',
        radio: 'w-5 h-5',
    },
    lg: {
        container: 'text-base px-4 py-2.5 gap-3',
        radio: 'w-6 h-6',
    },
} as const;

const RadioColors = {
    primary: {
        subtleCheckedText: 'text-primary-700 dark:text-primary',
        solidCheckedContainer:
            'border-transparent bg-primary/15 text-primary-700 dark:bg-primary/20 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-primary bg-primary/10 text-primary-700 dark:border-primary-dark dark:bg-primary/15 dark:text-neutral-100',
        checkedRadio:
            'border-primary bg-primary dark:border-primary-dark dark:bg-primary-dark',
        dot: 'bg-white',
        ring: 'peer-focus-visible:ring-primary/40 dark:peer-focus-visible:ring-primary-dark/40',
    },
    neutral: {
        subtleCheckedText: 'text-gray-900 dark:text-neutral-100',
        solidCheckedContainer:
            'border-transparent bg-gray-200/80 text-gray-900 dark:bg-neutral-800 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-gray-900 bg-gray-100 text-gray-900 dark:border-neutral-400 dark:bg-neutral-800 dark:text-neutral-100',
        checkedRadio:
            'border-gray-900 bg-gray-900 dark:border-neutral-100 dark:bg-neutral-100',
        dot: 'bg-white dark:bg-neutral-900',
        ring: 'peer-focus-visible:ring-gray-500/40 dark:peer-focus-visible:ring-neutral-400/40',
    },
    secondary: {
        subtleCheckedText: 'text-secondary-700 dark:text-secondary',
        solidCheckedContainer:
            'border-transparent bg-secondary/15 text-secondary-700 dark:bg-secondary-dark/20 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-secondary bg-secondary/10 text-secondary-700 dark:border-secondary-dark dark:bg-secondary-dark/15 dark:text-neutral-100',
        checkedRadio:
            'border-secondary bg-secondary dark:border-secondary-dark dark:bg-secondary-dark',
        dot: 'bg-white',
        ring: 'peer-focus-visible:ring-secondary/40 dark:peer-focus-visible:ring-secondary-dark/40',
    },
    success: {
        subtleCheckedText: 'text-success-700 dark:text-success',
        solidCheckedContainer:
            'border-transparent bg-success/15 text-success-700 dark:bg-success-dark/20 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-success bg-success/10 text-success-700 dark:border-success-dark dark:bg-success-dark/15 dark:text-neutral-100',
        checkedRadio:
            'border-success bg-success dark:border-success-dark dark:bg-success-dark',
        dot: 'bg-white',
        ring: 'peer-focus-visible:ring-success/40 dark:peer-focus-visible:ring-success-dark/40',
    },
    warning: {
        subtleCheckedText: 'text-warning-700 dark:text-warning',
        solidCheckedContainer:
            'border-transparent bg-warning/15 text-warning-700 dark:bg-warning-dark/20 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-warning bg-warning/10 text-warning-700 dark:border-warning-dark dark:bg-warning-dark/15 dark:text-neutral-100',
        checkedRadio:
            'border-warning bg-warning dark:border-warning-dark dark:bg-warning-dark',
        dot: 'bg-white',
        ring: 'peer-focus-visible:ring-warning/40 dark:peer-focus-visible:ring-warning-dark/40',
    },
    error: {
        subtleCheckedText: 'text-error-700 dark:text-error',
        solidCheckedContainer:
            'border-transparent bg-error/15 text-error-700 dark:bg-error-dark/20 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-error bg-error/10 text-error-700 dark:border-error-dark dark:bg-error-dark/15 dark:text-neutral-100',
        checkedRadio:
            'border-error bg-error dark:border-error-dark dark:bg-error-dark',
        dot: 'bg-white',
        ring: 'peer-focus-visible:ring-error/40 dark:peer-focus-visible:ring-error-dark/40',
    },
    info: {
        subtleCheckedText: 'text-info-700 dark:text-info',
        solidCheckedContainer:
            'border-transparent bg-info/15 text-info-700 dark:bg-info-dark/20 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-info bg-info/10 text-info-700 dark:border-info-dark dark:bg-info-dark/15 dark:text-neutral-100',
        checkedRadio:
            'border-info bg-info dark:border-info-dark dark:bg-info-dark',
        dot: 'bg-white',
        ring: 'peer-focus-visible:ring-info/40 dark:peer-focus-visible:ring-info-dark/40',
    },
} as const;

export type RadioVariant = 'solid' | 'subtle' | 'outline';
export type RadioSize = keyof typeof RadioSizes;
export type RadioColor = keyof typeof RadioColors;

export type RadioInputProps = {
    options: RadioOptionType[];
    selectedValue?: RadioOptionType;
    onValueChange: (value: RadioOptionType) => void;
    variant?: RadioVariant;
    radioSize?: RadioSize;
    color?: RadioColor;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'className' | 'color'>;

export const RadioInput: React.FC<RadioInputProps> = ({
    name,
    options,
    selectedValue,
    onValueChange,
    variant = 'subtle',
    radioSize = 'md',
    color = 'primary',
    disabled,
    ...props
}) => {
    const sizeClasses = RadioSizes[radioSize];
    const colorClasses = RadioColors[color];

    return (
        <div role="radiogroup" className="flex flex-wrap gap-2.5">
            {options.map((option, index) => {
                const isChecked = selectedValue?.value === option.value;

                const getContainerVariantClass = () => {
                    if (variant === 'outline') {
                        return isChecked
                            ? colorClasses.outlineCheckedContainer
                            : 'border-gray-200 bg-white text-gray-800 hover:bg-gray-50 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800';
                    }

                    if (variant === 'solid') {
                        return isChecked
                            ? colorClasses.solidCheckedContainer
                            : 'border-transparent bg-gray-100 text-gray-800 hover:bg-gray-200/70 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800';
                    }

                    // subtle: tanpa border & tanpa background saat aktif maupun tidak aktif
                    return cn(
                        'border-transparent bg-transparent hover:bg-gray-100/70 dark:hover:bg-neutral-800/50',
                        isChecked
                            ? colorClasses.subtleCheckedText
                            : 'text-gray-800 dark:text-neutral-200'
                    );
                };

                return (
                    <label
                        key={option.value ?? index}
                        className={cn(
                            'relative inline-flex items-center rounded-lg border font-medium transition-colors duration-200 select-none',
                            sizeClasses.container,
                            getContainerVariantClass(),
                            disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                        )}
                    >
                        <input
                            {...props}
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={isChecked}
                            disabled={disabled}
                            onChange={() => {
                                if (!disabled) onValueChange(option);
                            }}
                            className="sr-only peer pointer-events-none"
                        />
                        <span
                            className={cn(
                                'flex items-center justify-center rounded-full border shrink-0 transition-colors duration-200',
                                'peer-focus-visible:ring-2',
                                colorClasses.ring,
                                sizeClasses.radio,
                                isChecked
                                    ? colorClasses.checkedRadio
                                    : 'border-gray-300 bg-white dark:border-neutral-700 dark:bg-neutral-900'
                            )}
                        >
                            {isChecked && (
                                <span
                                    className={cn(
                                        'w-1/2 h-1/2 rounded-full transition-transform duration-200 scale-100',
                                        colorClasses.dot
                                    )}
                                />
                            )}
                        </span>
                        <span>{option.label}</span>
                    </label>
                );
            })}
        </div>
    );
};