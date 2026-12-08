import { cn } from 'clsx-for-tailwind';
import React from 'react';
import type { CheckboxColor } from './CheckboxInput';

export type CheckboxOptionType = {
    label: string;
    value: string;
};

const CheckboxSizes = {
    sm: {
        container: 'text-xs px-2.5 py-1.5 gap-2',
        checkbox: 'w-4 h-4',
        icon: 'w-3 h-3',
    },
    md: {
        container: 'text-sm px-3 py-2 gap-2.5',
        checkbox: 'w-5 h-5',
        icon: 'w-3.5 h-3.5',
    },
    lg: {
        container: 'text-base px-4 py-2.5 gap-3',
        checkbox: 'w-6 h-6',
        icon: 'w-4 h-4',
    },
} as const;

const ListCheckboxColors: Record<
    CheckboxColor,
    {
        subtleCheckedText: string;
        solidCheckedContainer: string;
        outlineCheckedContainer: string;
        checkedBox: string;
    }
> = {
    primary: {
        subtleCheckedText: 'text-primary-700 dark:text-primary',
        solidCheckedContainer:
            'border-transparent bg-primary/15 text-primary-700 dark:bg-primary/20 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-primary bg-primary/10 text-primary-700 dark:border-primary-dark dark:bg-primary/15 dark:text-neutral-100',
        checkedBox:
            'border-primary bg-primary text-white dark:border-primary-dark dark:bg-primary-dark dark:text-white',
    },
    neutral: {
        subtleCheckedText: 'text-gray-900 dark:text-neutral-100',
        solidCheckedContainer:
            'border-transparent bg-gray-200/80 text-gray-900 dark:bg-neutral-800 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-gray-900 bg-gray-100 text-gray-900 dark:border-neutral-400 dark:bg-neutral-800 dark:text-neutral-100',
        checkedBox:
            'border-gray-900 bg-gray-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900',
    },
    secondary: {
        subtleCheckedText: 'text-secondary-700 dark:text-secondary',
        solidCheckedContainer:
            'border-transparent bg-secondary/15 text-secondary-700 dark:bg-secondary-dark/20 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-secondary bg-secondary/10 text-secondary-700 dark:border-secondary-dark dark:bg-secondary-dark/15 dark:text-neutral-100',
        checkedBox:
            'border-secondary bg-secondary text-white dark:border-secondary-dark dark:bg-secondary-dark dark:text-white',
    },
    success: {
        subtleCheckedText: 'text-success-700 dark:text-success',
        solidCheckedContainer:
            'border-transparent bg-success/15 text-success-700 dark:bg-success-dark/20 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-success bg-success/10 text-success-700 dark:border-success-dark dark:bg-success-dark/15 dark:text-neutral-100',
        checkedBox:
            'border-success bg-success text-white dark:border-success-dark dark:bg-success-dark dark:text-white',
    },
    warning: {
        subtleCheckedText: 'text-warning-700 dark:text-warning',
        solidCheckedContainer:
            'border-transparent bg-warning/15 text-warning-700 dark:bg-warning-dark/20 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-warning bg-warning/10 text-warning-700 dark:border-warning-dark dark:bg-warning-dark/15 dark:text-neutral-100',
        checkedBox:
            'border-warning bg-warning text-white dark:border-warning-dark dark:bg-warning-dark dark:text-white',
    },
    error: {
        subtleCheckedText: 'text-error-700 dark:text-error',
        solidCheckedContainer:
            'border-transparent bg-error/15 text-error-700 dark:bg-error-dark/20 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-error bg-error/10 text-error-700 dark:border-error-dark dark:bg-error-dark/15 dark:text-neutral-100',
        checkedBox:
            'border-error bg-error text-white dark:border-error-dark dark:bg-error-dark dark:text-white',
    },
    info: {
        subtleCheckedText: 'text-info-700 dark:text-info',
        solidCheckedContainer:
            'border-transparent bg-info/15 text-info-700 dark:bg-info-dark/20 dark:text-neutral-100',
        outlineCheckedContainer:
            'border-info bg-info/10 text-info-700 dark:border-info-dark dark:bg-info-dark/15 dark:text-neutral-100',
        checkedBox:
            'border-info bg-info text-white dark:border-info-dark dark:bg-info-dark dark:text-white',
    },
};

export type ListCheckboxVariant = 'solid' | 'subtle' | 'outline';
export type ListCheckboxSize = keyof typeof CheckboxSizes;

export type ListCheckBoxInputProps = {
    options: CheckboxOptionType[];
    selectedValues: CheckboxOptionType[] | undefined;
    onValueChange: (value: CheckboxOptionType[]) => void;
    variant?: ListCheckboxVariant;
    checkboxSize?: ListCheckboxSize;
    color?: CheckboxColor;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'className' | 'color'>;

export const ListCheckboxInput: React.FC<ListCheckBoxInputProps> = ({
    name,
    options,
    selectedValues,
    onValueChange,
    variant = 'subtle',
    checkboxSize = 'md',
    color = 'primary',
    disabled,
    ...props
}) => {
    const sizeClasses = CheckboxSizes[checkboxSize];
    const colorClasses = ListCheckboxColors[color];

    return (
        <div className="flex flex-wrap gap-2.5">
            {options.map((option, index) => {
                const isChecked =
                    selectedValues?.some((selected) => selected.value === option.value) ?? false;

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
                            type="checkbox"
                            name={name}
                            value={option.value}
                            checked={isChecked}
                            disabled={disabled}
                            onChange={() => {
                                if (disabled) return;
                                const newSelected = isChecked
                                    ? selectedValues?.filter((val) => val.value !== option.value) || []
                                    : [...(selectedValues || []), option];
                                onValueChange(newSelected);
                            }}
                            className="sr-only peer pointer-events-none"
                        />
                        <span
                            className={cn(
                                'flex items-center justify-center rounded border shrink-0 transition-colors duration-200',
                                'peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40 dark:peer-focus-visible:ring-primary-dark/40',
                                sizeClasses.checkbox,
                                isChecked
                                    ? colorClasses.checkedBox
                                    : 'border-gray-300 bg-white dark:border-neutral-700 dark:bg-neutral-900'
                            )}
                        >
                            {isChecked && (
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                    className={sizeClasses.icon}
                                >
                                    <path
                                        fillRule="evenodd"
                                        d="M16.707 5.293a1 1 0 010 1.414l-7.778 7.778a1 1 0 01-1.414 0L3.293 10.05a1 1 0 111.414-1.414l3.536 3.535 7.071-7.071a1 1 0 011.414 0z"
                                        clipRule="evenodd"
                                    />
                                </svg>
                            )}
                        </span>
                        <span>{option.label}</span>
                    </label>
                );
            })}
        </div>
    );
};