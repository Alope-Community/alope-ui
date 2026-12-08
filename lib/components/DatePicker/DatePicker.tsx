import React, { useState, useEffect, useRef, useLayoutEffect, type InputHTMLAttributes } from 'react';
import { TextInput } from '../TextInput/TextInput';
import { cn } from 'clsx-for-tailwind';

const DatePickerColors = {
    primary: {
        header: 'bg-primary dark:bg-primary-dark text-white',
        icon: 'hover:bg-primary-700 dark:hover:bg-primary-dark-700',
        day: 'bg-primary dark:bg-primary-dark text-white',
        rangeBetween: 'bg-primary/15 text-primary-700 dark:bg-primary-dark/25 dark:text-neutral-100',
        today: 'ring-1 ring-primary dark:ring-primary-dark',
    },
    neutral: {
        header: 'bg-gray-900 dark:bg-neutral-800 text-white dark:text-neutral-100',
        icon: 'hover:bg-gray-800 dark:hover:bg-neutral-700',
        day: 'bg-gray-900 text-white dark:bg-neutral-100 dark:text-neutral-900',
        rangeBetween: 'bg-gray-100 text-gray-900 dark:bg-neutral-800 dark:text-neutral-200',
        today: 'ring-1 ring-gray-900 dark:ring-neutral-300',
    },
    secondary: {
        header: 'bg-secondary dark:bg-secondary-dark text-white',
        icon: 'hover:bg-secondary-700 dark:hover:bg-secondary-dark-700',
        day: 'bg-secondary dark:bg-secondary-dark text-white',
        rangeBetween: 'bg-secondary/15 text-secondary-700 dark:bg-secondary-dark/25 dark:text-neutral-100',
        today: 'ring-1 ring-secondary dark:ring-secondary-dark',
    },
    success: {
        header: 'bg-success dark:bg-success-dark text-white',
        icon: 'hover:bg-success-700 dark:hover:bg-success-dark-700',
        day: 'bg-success dark:bg-success-dark text-white',
        rangeBetween: 'bg-success/15 text-success-700 dark:bg-success-dark/25 dark:text-neutral-100',
        today: 'ring-1 ring-success dark:ring-success-dark',
    },
    info: {
        header: 'bg-info dark:bg-info-dark text-white',
        icon: 'hover:bg-info-700 dark:hover:bg-info-dark-700',
        day: 'bg-info dark:bg-info-dark text-white',
        rangeBetween: 'bg-info/15 text-info-700 dark:bg-info-dark/25 dark:text-neutral-100',
        today: 'ring-1 ring-info dark:ring-info-dark',
    },
    error: {
        header: 'bg-error dark:bg-error-dark text-white',
        icon: 'hover:bg-error-700 dark:hover:bg-error-dark-700',
        day: 'bg-error dark:bg-error-dark text-white',
        rangeBetween: 'bg-error/15 text-error-700 dark:bg-error-dark/25 dark:text-neutral-100',
        today: 'ring-1 ring-error dark:ring-error-dark',
    },
    warning: {
        header: 'bg-warning dark:bg-warning-dark text-white',
        icon: 'hover:bg-warning-700 dark:hover:bg-warning-dark-700',
        day: 'bg-warning dark:bg-warning-dark text-white',
        rangeBetween: 'bg-warning/15 text-warning-700 dark:bg-warning-dark/25 dark:text-neutral-100',
        today: 'ring-1 ring-warning dark:ring-warning-dark',
    },
} as const;

export type DatePickerColor = keyof typeof DatePickerColors;
export type DatePickerMode = 'single' | 'range';

export type DateRange = {
    start: Date | null;
    end: Date | null;
};

export type DatePickerProps = {
    label?: string;
    error?: string;
    mode?: DatePickerMode;
    selectedDate?: Date | null;
    selectedRange?: DateRange | null;
    color?: DatePickerColor;
    dateFormat?: string;
    onDateChange?: (date: Date) => void;
    onRangeChange?: (range: DateRange) => void;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className' | 'value' | 'onChange' | 'color'>;

const MONTH_NAMES_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_NAMES_LONG = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

function formatDateValue(date: Date | null, format: string): string {
    if (!date || Number.isNaN(date.getTime())) return '';

    const day = date.getDate();
    const month = date.getMonth();
    const year = date.getFullYear();

    const tokens: Record<string, string> = {
        YYYY: String(year),
        YY: String(year).slice(-2),
        MMMM: MONTH_NAMES_LONG[month],
        MMM: MONTH_NAMES_SHORT[month],
        MM: String(month + 1).padStart(2, '0'),
        M: String(month + 1),
        DD: String(day).padStart(2, '0'),
        D: String(day),
    };

    return format.replace(/YYYY|YY|MMMM|MMM|MM|M|DD|D/g, (match) => tokens[match] ?? match);
}

function normalizeDate(date: Date): number {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

function isSameDay(a: Date | null, b: Date | null): boolean {
    if (!a || !b) return false;
    return normalizeDate(a) === normalizeDate(b);
}

export const DatePicker: React.FC<DatePickerProps> = ({
    label,
    error,
    id,
    name,
    mode = 'single',
    color = 'primary',
    dateFormat = 'DD/MM/YYYY',
    selectedDate: initialSelectedDate,
    selectedRange: initialSelectedRange,
    onDateChange,
    onRangeChange,
    placeholder,
    disabled,
    ...props
}) => {
    const [selectedDate, setSelectedDate] = useState<Date | null>(
        initialSelectedDate ?? null
    );
    const [selectedRange, setSelectedRange] = useState<DateRange>(
        initialSelectedRange ?? { start: null, end: null }
    );
    const [hoveredDate, setHoveredDate] = useState<Date | null>(null);
    const [isOpen, setIsOpen] = useState(false);

    const anchorDate = mode === 'range' ? initialSelectedRange?.start ?? selectedRange.start : selectedDate;
    const [currentMonth, setCurrentMonth] = useState(
        anchorDate ? anchorDate.getMonth() : new Date().getMonth()
    );
    const [currentYear, setCurrentYear] = useState(
        anchorDate ? anchorDate.getFullYear() : new Date().getFullYear()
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
        if (initialSelectedRange !== undefined) {
            const nextRange = initialSelectedRange ?? { start: null, end: null };
            setSelectedRange(nextRange);
            if (nextRange.start) {
                setCurrentMonth(nextRange.start.getMonth());
                setCurrentYear(nextRange.start.getFullYear());
            }
        }
    }, [initialSelectedRange]);

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (
                datePickerRef.current &&
                !datePickerRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
                setHoveredDate(null);
            }
        };

        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
                setHoveredDate(null);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleEsc);

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleEsc);
        };
    }, [isOpen]);

    const handleSingleDateSelect = (date: Date) => {
        setSelectedDate(date);
        onDateChange?.(date);
        setIsOpen(false);
    };

    const handleRangeDateSelect = (date: Date) => {
        const { start, end } = selectedRange;

        // Mulai rentang baru jika belum ada start atau rentang sebelumnya sudah lengkap
        if (!start || (start && end)) {
            const nextRange: DateRange = { start: date, end: null };
            setSelectedRange(nextRange);
            onRangeChange?.(nextRange);
            return;
        }

        // Lengkapi rentang (urutkan otomatis jika user klik tanggal sebelum start)
        const nextRange: DateRange =
            normalizeDate(date) < normalizeDate(start)
                ? { start: date, end: start }
                : { start, end: date };

        setSelectedRange(nextRange);
        onRangeChange?.(nextRange);
        setHoveredDate(null);
        setIsOpen(false);
    };

    const handleDateSelect = (date: Date) => {
        if (mode === 'range') {
            handleRangeDateSelect(date);
        } else {
            handleSingleDateSelect(date);
        }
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

    const getFormattedInputValue = (): string => {
        if (mode === 'range') {
            const { start, end } = selectedRange;
            if (start && end) {
                return `${formatDateValue(start, dateFormat)} - ${formatDateValue(end, dateFormat)}`;
            }
            if (start) {
                return `${formatDateValue(start, dateFormat)} - ...`;
            }
            return '';
        }

        return formatDateValue(selectedDate, dateFormat);
    };

    const renderCalendar = () => {
        const days: React.ReactNode[] = [];
        const safeYear = Number.isFinite(currentYear) && currentYear > 0 ? currentYear : new Date().getFullYear();
        const totalDays = daysInMonth(currentMonth, safeYear);
        const firstDay = firstDayOfMonth(currentMonth, safeYear);
        const today = new Date();

        const effectiveEnd =
            mode === 'range' && selectedRange.start && !selectedRange.end
                ? hoveredDate
                : selectedRange.end;

        const rangeStartMs = selectedRange.start ? normalizeDate(selectedRange.start) : null;
        const rangeEndMs = effectiveEnd ? normalizeDate(effectiveEnd) : null;
        const minRangeMs =
            rangeStartMs !== null && rangeEndMs !== null ? Math.min(rangeStartMs, rangeEndMs) : rangeStartMs;
        const maxRangeMs =
            rangeStartMs !== null && rangeEndMs !== null ? Math.max(rangeStartMs, rangeEndMs) : rangeStartMs;

        for (let i = 0; i < firstDay; i++) {
            days.push(<div key={`empty-${i}`} className="h-9" />);
        }

        for (let i = 1; i <= totalDays; i++) {
            const date = new Date(safeYear, currentMonth, i);
            const dateMs = normalizeDate(date);
            const isToday = isSameDay(date, today);

            const isSingleSelected = mode === 'single' && isSameDay(date, selectedDate);
            const isRangeEndpoint =
                mode === 'range' &&
                ((minRangeMs !== null && dateMs === minRangeMs) ||
                    (maxRangeMs !== null && dateMs === maxRangeMs));
            const isInBetween =
                mode === 'range' &&
                minRangeMs !== null &&
                maxRangeMs !== null &&
                dateMs > minRangeMs &&
                dateMs < maxRangeMs;

            const isStartEdge = mode === 'range' && minRangeMs !== null && maxRangeMs !== null && minRangeMs !== maxRangeMs && dateMs === minRangeMs;
            const isEndEdge = mode === 'range' && minRangeMs !== null && maxRangeMs !== null && minRangeMs !== maxRangeMs && dateMs === maxRangeMs;

            days.push(
                <button
                    type="button"
                    key={i}
                    onClick={() => handleDateSelect(date)}
                    onMouseEnter={() => {
                        if (mode === 'range' && selectedRange.start && !selectedRange.end) {
                            setHoveredDate(date);
                        }
                    }}
                    className={cn(
                        'h-9 w-full flex items-center justify-center text-sm font-medium transition-colors cursor-pointer select-none',
                        isInBetween
                            ? cn('rounded-none', colorClasses.rangeBetween)
                            : isStartEdge
                                ? 'rounded-l-md rounded-r-none'
                                : isEndEdge
                                    ? 'rounded-r-md rounded-l-none'
                                    : 'rounded-md',
                        isSingleSelected || isRangeEndpoint
                            ? colorClasses.day
                            : !isInBetween &&
                            cn(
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
                <div className="grid grid-cols-7 mb-1">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                        <div
                            key={day}
                            className="h-8 flex items-center justify-center text-xs font-semibold text-gray-500 dark:text-neutral-400 select-none"
                        >
                            {day}
                        </div>
                    ))}
                </div>
                <div
                    className={cn(
                        'grid grid-cols-7',
                        mode === 'range' ? 'gap-y-1 gap-x-0' : 'gap-1'
                    )}
                >
                    {days}
                </div>
            </div>
        );
    };

    // const displayMonthYear = Number.isFinite(currentYear) && currentYear > 0 ? currentYear : new Date().getFullYear();
    const resolvedPlaceholder =
        placeholder ?? (mode === 'range' ? `${dateFormat} - ${dateFormat}` : dateFormat);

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
                value={getFormattedInputValue()}
                onClick={() => {
                    if (!disabled) setIsOpen((prev) => !prev);
                }}
                placeholder={resolvedPlaceholder}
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
                            'flex items-center justify-between gap-2 px-3 py-2.5',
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
                                {MONTH_NAMES_LONG[currentMonth]}
                            </span>
                            <input
                                type="number"
                                aria-label="Year"
                                value={currentYear || ''}
                                onChange={(e) => {
                                    const val = parseInt(e.target.value, 10);
                                    setCurrentYear(Number.isNaN(val) ? 0 : val);
                                }}
                                className="w-16 px-1.5 py-0.5 text-sm font-semibold text-center rounded bg-black/15 text-current border border-white/25 focus:outline-none focus:border-white"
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