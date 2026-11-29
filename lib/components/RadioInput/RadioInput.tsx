import { cn } from 'clsx-for-tailwind';
import React from 'react';

export type RadioOptionType = {
    label: string;
    value: string;
};

const RadioSizes = {
    sm: {
        container: 'text-sm',
        radio: 'w-4 h-4',
        label: 'pl-2',
    },
    md: {
        container: 'text-base',
        radio: 'w-5 h-5',
        label: 'pl-2',
    },
    lg: {
        container: 'text-lg',
        radio: 'w-6 h-6',
        label: 'pl-3',
    },
};

const RadioVariants = {
    solid: {
        label: 'border-transparent bg-transparent hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800',
        checked: 'bg-primary/30 text-primary-700 hover:bg-primary/30 dark:bg-primary/30 dark:text-white dark:hover:bg-primary/30',
        radio: 'border-gray-300 dark:border-gray-600',
        checkedRadio: 'border-primary bg-primary dark:border-primary dark:bg-primary',
    },
    subtle: {
        label: 'border-transparent bg-transparent hover:bg-gray-100 dark:text-white dark:hover:bg-gray-800',
        checked: 'bg-primary/30 text-primary-700 hover:bg-primary/30 dark:bg-primary/30 dark:text-white dark:hover:bg-primary/30',
        radio: 'border-gray-300 dark:border-gray-600',
        checkedRadio: 'border-primary-700 bg-primary-700 dark:border-primary dark:bg-primary',
    },
    outline: {
        label: 'border-secondary-700 bg-transparent hover:bg-gray-100 dark:text-white dark:border-secondary-dark dark:hover:bg-gray-800',
        checked: 'border-primary bg-primary/30 text-primary-700 hover:bg-primary/30 dark:border-primary-700 dark:bg-primary/30 dark:text-white dark:hover:bg-primary/30',
        radio: 'border-gray-300 dark:border-secondary-dark',
        checkedRadio: 'border-primary bg-primary-700 dark:border-primary dark:bg-primary',
    },
};

export type RadioInputProps = {
    options: RadioOptionType[];
    selectedValue?: RadioOptionType;
    onValueChange: (value: RadioOptionType) => void;
    variant?: keyof typeof RadioVariants;
    radioSize?: keyof typeof RadioSizes;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'className'>;

export const RadioInput: React.FC<RadioInputProps> = ({
    name,
    options,
    selectedValue,
    onValueChange,
    variant = 'subtle',
    radioSize = 'md',
    disabled,
    ...props
}) => {
    const sizeClasses = RadioSizes[radioSize];
    const variantClasses = RadioVariants[variant];

    return (
        <div className="flex flex-wrap gap-3">
            {options.map((option, index) => {
                const isChecked = selectedValue?.value === option.value;
                return (
                    <label
                        key={option.value ?? index}
                        className={cn(
                            'relative flex items-center rounded-md cursor-pointer transition-all duration-200 border px-3 py-2 select-none',
                            sizeClasses.container,
                            variantClasses.label,
                            {
                                [variantClasses.checked]: isChecked,
                                'opacity-50 cursor-not-allowed': disabled,
                            }
                        )}
                    >
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={isChecked}
                            onChange={() => onValueChange(option)}
                            disabled={disabled}
                            className={cn('absolute opacity-0 w-full h-full cursor-pointer', { 'cursor-not-allowed': disabled })}
                            {...props}
                        />
                        <span
                            className={cn(
                                'flex items-center justify-center rounded-full border transition-all duration-200',
                                sizeClasses.radio,
                                variantClasses.radio,
                                {
                                    [variantClasses.checkedRadio]: isChecked,
                                }
                            )}
                        >
                            {isChecked && (
                                <span className="w-1/2 h-1/2 rounded-full bg-white transition-transform duration-200 scale-100" />
                            )}
                        </span>
                        <span className={cn('ml-2', sizeClasses.label)}>{option.label}</span>
                    </label>
                );
            })}
        </div>
    );
};