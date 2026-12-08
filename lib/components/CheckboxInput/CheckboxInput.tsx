import React from 'react';
import { cn } from 'clsx-for-tailwind';

const CheckboxColors = {
  primary: {
    checked:
      'bg-primary border-primary text-white dark:bg-primary-dark dark:border-primary-dark dark:text-white',
    ring: 'peer-focus-visible:ring-primary/40 dark:peer-focus-visible:ring-primary-dark/40',
  },
  neutral: {
    checked:
      'bg-gray-900 border-gray-900 text-white dark:bg-neutral-100 dark:border-neutral-100 dark:text-neutral-900',
    ring: 'peer-focus-visible:ring-gray-500/40 dark:peer-focus-visible:ring-neutral-400/40',
  },
  secondary: {
    checked:
      'bg-secondary border-secondary text-white dark:bg-secondary-dark dark:border-secondary-dark dark:text-white',
    ring: 'peer-focus-visible:ring-secondary/40 dark:peer-focus-visible:ring-secondary-dark/40',
  },
  success: {
    checked:
      'bg-success border-success text-white dark:bg-success-dark dark:border-success-dark dark:text-white',
    ring: 'peer-focus-visible:ring-success/40 dark:peer-focus-visible:ring-success-dark/40',
  },
  warning: {
    checked:
      'bg-warning border-warning text-white dark:bg-warning-dark dark:border-warning-dark dark:text-white',
    ring: 'peer-focus-visible:ring-warning/40 dark:peer-focus-visible:ring-warning-dark/40',
  },
  error: {
    checked:
      'bg-error border-error text-white dark:bg-error-dark dark:border-error-dark dark:text-white',
    ring: 'peer-focus-visible:ring-error/40 dark:peer-focus-visible:ring-error-dark/40',
  },
  info: {
    checked:
      'bg-info border-info text-white dark:bg-info-dark dark:border-info-dark dark:text-white',
    ring: 'peer-focus-visible:ring-info/40 dark:peer-focus-visible:ring-info-dark/40',
  },
} as const;

export type CheckboxColor = keyof typeof CheckboxColors;

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'className' | 'color'> {
  label?: React.ReactNode;
  indeterminate?: boolean;
  description?: string;
  color?: CheckboxColor;
}

export const CheckboxInput = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      label,
      description,
      indeterminate = false,
      color = 'primary',
      disabled,
      readOnly,
      children,
      checked,
      defaultChecked,
      onChange,
      ...props
    },
    ref
  ) => {
    const internalRef = React.useRef<HTMLInputElement>(null);

    React.useImperativeHandle(ref, () => internalRef.current as HTMLInputElement);

    const [internalChecked, setInternalChecked] = React.useState(defaultChecked ?? false);

    const isControlled = typeof checked !== 'undefined';
    const isChecked = isControlled ? checked : internalChecked;

    React.useEffect(() => {
      if (internalRef.current) {
        internalRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (readOnly || disabled) return;
      if (!isControlled) {
        setInternalChecked(e.target.checked);
      }
      onChange?.(e);
    };

    const colorClasses = CheckboxColors[color];
    const hasTextContent = Boolean(children || label || description);

    return (
      <label
        className={cn(
          'relative inline-flex items-start gap-2.5 select-none',
          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
        )}
      >
        <span className="relative inline-flex items-center justify-center w-5 h-5 shrink-0 mt-0.5">
          <input
            {...props}
            ref={internalRef}
            type="checkbox"
            readOnly={readOnly}
            disabled={disabled}
            onChange={handleChange}
            checked={isChecked}
            aria-checked={indeterminate ? 'mixed' : isChecked ? 'true' : 'false'}
            className="sr-only peer pointer-events-none"
          />
          <span
            className={cn(
              'w-5 h-5 rounded border flex items-center justify-center transition-colors duration-200',
              'peer-focus-visible:ring-2',
              colorClasses.ring,
              isChecked || indeterminate
                ? colorClasses.checked
                : 'bg-white border-gray-300 dark:bg-neutral-900 dark:border-neutral-800'
            )}
          >
            {indeterminate ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-3.5 h-3.5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path d="M5 10a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1z" />
              </svg>
            ) : isChecked ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-3.5 h-3.5"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-7.778 7.778a1 1 0 01-1.414 0L3.293 10.05a1 1 0 111.414-1.414l3.536 3.535 7.071-7.071a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            ) : null}
          </span>
        </span>

        {hasTextContent && (
          <div className="flex flex-col gap-0.5">
            {children}
            {label && (
              <span className="font-medium text-sm text-gray-900 dark:text-neutral-100 leading-snug">
                {label}
              </span>
            )}
            {description && (
              <span className="text-xs text-gray-500 dark:text-neutral-400 leading-relaxed">
                {description}
              </span>
            )}
          </div>
        )}
      </label>
    );
  }
);

CheckboxInput.displayName = 'CheckboxInput';