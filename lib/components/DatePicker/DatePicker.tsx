import React, { useState, useEffect, useRef, useLayoutEffect, type InputHTMLAttributes } from 'react';
import { TextInput } from '../TextInput/TextInput';
import { cn } from 'clsx-for-tailwind';

const DatePickerColors = {
    primary: {
        header: 'bg-primary dark:bg-primary-dark',
        icon: 'hover:bg-primary-700 dark:hover:bg-primary-dark-700',
        day: 'bg-primary dark:bg-primary-dark text-white',
        today: 'ring-1 ring-primary dark:ring-primary-dark',
    },
    success: {
        header: 'bg-success dark:bg-success-dark',
        icon: 'hover:bg-success-700 dark:hover:bg-success-dark-700',
        day: 'bg-success dark:bg-success-dark text-white',
        today: 'ring-1 ring-success dark:ring-success-dark',
    },
    info: {
        header: 'bg-info dark:bg-info-dark',
        icon: 'hover:bg-info-700 dark:hover:bg-info-dark-700',
        day: 'bg-info dark:bg-info-dark text-white',
        today: 'ring-1 ring-info dark:ring-info-dark',
    },
    error: {
        header: 'bg-error dark:bg-error-dark',
        icon: 'hover:bg-error-700 dark:hover:bg-error-dark-700',
        day: 'bg-error dark:bg-error-dark text-white',
        today: 'ring-1 ring-error dark:ring-error-dark',
    },
    warning: {
        header: 'bg-warning dark:bg-warning-dark',
        icon: 'hover:bg-warning-700 dark:hover:bg-warning-dark-700',
        day: 'bg-warning dark:bg-warning-dark text-white',
        today: 'ring-1 ring-warning dark:ring-warning-dark',
    },
} as const;

export type DatePickerColor = keyof typeof DatePickerColors;

export type DatePickerProps = {
    label?: string;
    error?: string;
    selectedDate?: Date | null;
    color?: DatePickerColor;
    onDateChange?: (date: Date) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'value' | 'onChange'>;

export const DatePicker: React.FC<DatePickerProps> = ({
    label,
    error,
    id,
    name,
    color = 'primary',
    selectedDate: initialSelectedDate,
    onDateChange,
    placeholder = 'Select a date',
    disabled,
    ...props
}) => {
    const [selectedDate, setSelectedDate] = useState<Date | null>(
        initialSelectedDate ?? null
    );
    const [isOpen, setIsOpen] = useState(false);
    const [currentMonth, setCurrentMonth] = useState(
        selectedDate ? selectedDate.getMonth() : new Date().getMonth()
    );
    const [currentYear, setCurrentYear] = useState(
        selectedDate ? selectedDate.getFullYear() : new Date().getFullYear()
    );
    const [calendarPosition, setCalendarPosition] = useState<'top' | 'bottom'>('bottom');

    const datePickerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const colorClasses = DatePickerColors[color];

    useLayoutEffect(() => {
        if (isOpen && inputRef.current) {
            const inputRect = inputRef.current.getBoundingClientRect();
            const spaceBelow = window.innerHeight - inputRect.bottom;
            const calendarHeight = 320;

            setCalendarPosition(spaceBelow < calendarHeight ? 'top' : 'bottom');
        }
    }, [isOpen]);

    useEffect(() => {
        if (initialSelectedDate !== undefined) {
            setSelectedDate(initialSelectedDate);
            if (initialSelectedDate) {
                setCurrentMonth(initialSelectedDate.getMonth());
                setCurrentYear(initialSelectedDate.getFullYear());
            }
        }
    }, [initialSelectedDate]);

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (
                datePickerRef.current &&
                !datePickerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEsc);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [isOpen]);

    const handleDateChange = (date: Date) => {
        setSelectedDate(date);
        onDateChange?.(date);
        setIsOpen(false);
    };

    const daysInMonth = (month: number, year: number) => {
        return new Date(year, month + 1, 0).getDate();
    };

    const firstDayOfMonth = (month: number, year: number) => {
        return new Date(year, month, 1).getDay();
    };

    const handlePrevMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear((prev) => prev - 1);
        } else {
            setCurrentMonth((prev) => prev - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear((prev) => prev + 1);
        } else {
            setCurrentMonth((prev) => prev + 1);
        }
    };

    const renderCalendar = () => {
        const days: React.ReactNode[] = [];
        const safeYear = Number.isFinite(currentYear) && currentYear > 0 ? currentYear : new Date().getFullYear();
        const totalDays = daysInMonth(currentMonth, safeYear);
        const firstDay = firstDayOfMonth(currentMonth, safeYear);
        const today = new Date();

        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className="h-9" />);
        }

        for (let i = 1; i <= totalDays; i++) {
            const date = new Date(safeYear, currentMonth, i);
            const isSelected =
                selectedDate !== null &&
                date.getDate() === selectedDate.getDate() &&
                date.getMonth() === selectedDate.getMonth() &&
                date.getFullYear() === selectedDate.getFullYear();

            const isToday =
                date.getDate() === today.getDate() &&
                date.getMonth() === today.getMonth() &&
                date.getFullYear() === today.getFullYear();

            days.push(
                <button
                    type="button"
                    key={i}
                    onClick={() => handleDateChange(date)}
                    className={cn(
                        'h-9 w-full flex items-center justify-center rounded-md text-sm font-medium transition-colors cursor-pointer select-none',
                        isSelected
                            ? colorClasses.day
                            : cn(
                                'text-gray-700 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800',
                                isToday && colorClasses.today
                            )
                    )}
                >
                    {i}
                </button>
            );
        }

        return (
            <div className="p-3">
                <div className="grid grid-cols-7 gap-1 mb-1">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                        <div
                            key={day}
                            className="h-8 flex items-center justify-center text-xs font-semibold text-gray-500 dark:text-neutral-400 select-none"
                        >
                            {day}
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-7 gap-1">{days}</div>
            </div>
        );
    };

    const displayMonthYear = Number.isFinite(currentYear) && currentYear > 0 ? currentYear : new Date().getFullYear();

    return (
        <div className="relative w-full" ref={datePickerRef}>
            <TextInput
                {...props}
                id={id}
                name={name}
                label={label}
                error={error}
                type="text"
                readOnly
                disabled={disabled}
                ref={inputRef}
                value={selectedDate ? selectedDate.toLocaleDateString() : ''}
                onClick={() => {
                    if (!disabled) setIsOpen((prev) => !prev);
                }}
                placeholder={placeholder}
            />

            {isOpen && !disabled && (
                <div
                    className={cn(
                        'absolute z-30 w-full min-w-[280px] max-w-xs overflow-hidden rounded-xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xl',
                        calendarPosition === 'top' ? 'bottom-full mb-2' : 'top-full mt-2'
                    )}
                >
                    {/* Calendar Header */}
                    <div
                        className={cn(
                            'flex items-center justify-between gap-2 px-3 py-2.5 text-white',
                            colorClasses.header
                        )}
                    >
                        <button
                            type="button"
                            aria-label="Previous month"
                            onClick={handlePrevMonth}
                            className={cn(
                                'p-1.5 rounded-lg transition-colors cursor-pointer',
                                colorClasses.icon
                            )}
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path d="M15 19l-7-7 7-7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>

                        <div className="flex items-center gap-1.5">
                            <span className="text-sm font-semibold select-none">
                                {new Date(displayMonthYear, currentMonth).toLocaleString('default', {
                                    month: 'long',
                                })}
                            </span>
                            <input
                                type="number"
                                aria-label="Year"
                                value={currentYear || ''}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    setCurrentYear(Number.isNaN(val) ? 0 : val);
                                }}
                                className="w-16 px-1.5 py-0.5 text-sm font-semibold text-center rounded bg-black/15 text-white border border-white/25 focus:outline-none focus:border-white"
                            />
                        </div>

                        <button
                            type="button"
                            aria-label="Next month"
                            onClick={handleNextMonth}
                            className={cn(
                                'p-1.5 rounded-lg transition-colors cursor-pointer',
                                colorClasses.icon
                            )}
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                                <path d="M9 5l7 7-7 7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </button>
                    </div>

                    {renderCalendar()}
                </div>
            )}
        </div>
    );
};