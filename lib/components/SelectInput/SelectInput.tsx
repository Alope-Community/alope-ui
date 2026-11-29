import { cn } from 'clsx-for-tailwind';
import React from 'react';
import Select, { type Props as SelectProps, type GroupBase, type ClassNamesConfig } from 'react-select';

export interface SelectOptionType {
  value: string;
  label: string;
}

export type SelectInputProps = {
  label?: string;
  error?: string;
} & Omit<SelectProps<SelectOptionType, boolean, GroupBase<SelectOptionType>>, 'className' | 'classNames'>;

export const SelectInput: React.FC<SelectInputProps> = ({ label, error, ...props }) => {
  const defaultClassNames: ClassNamesConfig<SelectOptionType, boolean, GroupBase<SelectOptionType>> = {
    clearIndicator: () =>
      '!cursor-pointer !text-gray-500 dark:!text-neutral-400 hover:!text-error dark:hover:!text-error-dark transition-colors',
    dropdownIndicator: () =>
      '!cursor-pointer !text-gray-500 dark:!text-neutral-400 hover:!text-gray-800 dark:hover:!text-neutral-100 transition-colors',
    indicatorSeparator: () => '!bg-gray-200 dark:!bg-neutral-800',
    control: ({ isFocused, isDisabled }) =>
      cn(
        '!w-full !border !rounded-md !shadow-sm sm:!text-sm !min-h-[38px] !bg-white dark:!bg-neutral-900 transition-colors',
        isDisabled && '!opacity-50 !bg-gray-100 dark:!bg-neutral-800 !cursor-not-allowed',
        error
          ? isFocused
            ? '!border-error dark:!border-error-dark !ring-1 !ring-error dark:!ring-error-dark'
            : '!border-error dark:!border-error-dark'
          : isFocused
            ? '!border-primary dark:!border-primary-dark !ring-1 !ring-primary dark:!ring-primary-dark'
            : '!border-gray-200 dark:!border-neutral-800'
      ),
    option: ({ isFocused, isSelected }) =>
      cn(
        '!px-4 !py-2 !cursor-pointer transition-colors',
        isSelected
          ? '!bg-primary dark:!bg-primary-dark !text-white'
          : isFocused
            ? '!bg-gray-100 dark:!bg-neutral-800 !text-gray-900 dark:!text-neutral-100'
            : '!bg-white dark:!bg-neutral-900 !text-gray-700 dark:!text-neutral-300'
      ),
    multiValue: () => '!bg-gray-100 dark:!bg-neutral-800 !rounded-md !flex !items-center !mr-1',
    multiValueLabel: () => '!text-gray-800 dark:!text-neutral-100 !text-sm !px-2 !py-0.5',
    multiValueRemove: () =>
      '!text-gray-500 dark:!text-neutral-400 hover:!bg-gray-200 dark:hover:!bg-neutral-700 hover:!text-gray-800 dark:hover:!text-neutral-100 !rounded-r-md !px-1 !cursor-pointer transition-colors',
    menu: () =>
      '!mt-1 !border !border-gray-200 dark:!border-neutral-800 !bg-white dark:!bg-neutral-900 !rounded-md !shadow-lg !z-20 overflow-hidden',
    input: () => '!text-gray-900 dark:!text-neutral-100',
    placeholder: () => '!text-gray-400 dark:!text-neutral-500',
    singleValue: () => '!text-gray-900 dark:!text-neutral-100',
    noOptionsMessage: () => '!text-gray-500 dark:!text-neutral-400 !py-2 !text-sm',
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-900 dark:text-neutral-100 mb-1">
          {label}
        </label>
      )}
      <Select
        classNames={defaultClassNames}
        {...props}
      />
      {error && (
        <p className="mt-1 text-sm text-error dark:text-error-dark">
          {error}
        </p>
      )}
    </div>
  );
};