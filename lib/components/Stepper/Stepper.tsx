import { cn } from "clsx-for-tailwind";
import React, {
    Children,
    cloneElement,
    isValidElement,
    type ReactNode,
} from "react";

const StepperColors = {
    primary: {
        activeCircle:
            "border-primary bg-primary text-white ring-4 ring-primary/15 dark:border-primary-dark dark:bg-primary-dark dark:ring-primary-dark/20",
        completedCircle:
            "border-primary bg-primary text-white dark:border-primary-dark dark:bg-primary-dark",
        completedLine: "bg-primary dark:bg-primary-dark",
        activeTitle: "text-primary dark:text-primary-dark",
        activeDot: "bg-primary ring-4 ring-primary/20 dark:bg-primary-dark dark:ring-primary-dark/25",
        completedDot: "bg-primary dark:bg-primary-dark",
    },
    neutral: {
        activeCircle:
            "border-gray-900 bg-gray-900 text-white ring-4 ring-gray-900/15 dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900 dark:ring-neutral-100/20",
        completedCircle:
            "border-gray-900 bg-gray-900 text-white dark:border-neutral-100 dark:bg-neutral-100 dark:text-neutral-900",
        completedLine: "bg-gray-900 dark:bg-neutral-100",
        activeTitle: "text-gray-900 dark:text-neutral-100",
        activeDot: "bg-gray-900 ring-4 ring-gray-900/20 dark:bg-neutral-100 dark:ring-neutral-100/25",
        completedDot: "bg-gray-900 dark:bg-neutral-100",
    },
    secondary: {
        activeCircle:
            "border-secondary bg-secondary text-white ring-4 ring-secondary/15 dark:border-secondary-dark dark:bg-secondary-dark dark:ring-secondary-dark/20",
        completedCircle:
            "border-secondary bg-secondary text-white dark:border-secondary-dark dark:bg-secondary-dark",
        completedLine: "bg-secondary dark:bg-secondary-dark",
        activeTitle: "text-secondary-700 dark:text-secondary",
        activeDot: "bg-secondary ring-4 ring-secondary/20 dark:bg-secondary-dark dark:ring-secondary-dark/25",
        completedDot: "bg-secondary dark:bg-secondary-dark",
    },
    success: {
        activeCircle:
            "border-success bg-success text-white ring-4 ring-success/15 dark:border-success-dark dark:bg-success-dark dark:ring-success-dark/20",
        completedCircle:
            "border-success bg-success text-white dark:border-success-dark dark:bg-success-dark",
        completedLine: "bg-success dark:bg-success-dark",
        activeTitle: "text-success-700 dark:text-success",
        activeDot: "bg-success ring-4 ring-success/20 dark:bg-success-dark dark:ring-success-dark/25",
        completedDot: "bg-success dark:bg-success-dark",
    },
    warning: {
        activeCircle:
            "border-warning bg-warning text-white ring-4 ring-warning/15 dark:border-warning-dark dark:bg-warning-dark dark:ring-warning-dark/20",
        completedCircle:
            "border-warning bg-warning text-white dark:border-warning-dark dark:bg-warning-dark",
        completedLine: "bg-warning dark:bg-warning-dark",
        activeTitle: "text-warning-700 dark:text-warning",
        activeDot: "bg-warning ring-4 ring-warning/20 dark:bg-warning-dark dark:ring-warning-dark/25",
        completedDot: "bg-warning dark:bg-warning-dark",
    },
    error: {
        activeCircle:
            "border-error bg-error text-white ring-4 ring-error/15 dark:border-error-dark dark:bg-error-dark dark:ring-error-dark/20",
        completedCircle:
            "border-error bg-error text-white dark:border-error-dark dark:bg-error-dark",
        completedLine: "bg-error dark:bg-error-dark",
        activeTitle: "text-error-700 dark:text-error",
        activeDot: "bg-error ring-4 ring-error/20 dark:bg-error-dark dark:ring-error-dark/25",
        completedDot: "bg-error dark:bg-error-dark",
    },
    info: {
        activeCircle:
            "border-info bg-info text-white ring-4 ring-info/15 dark:border-info-dark dark:bg-info-dark dark:ring-info-dark/20",
        completedCircle:
            "border-info bg-info text-white dark:border-info-dark dark:bg-info-dark",
        completedLine: "bg-info dark:bg-info-dark",
        activeTitle: "text-info-700 dark:text-info",
        activeDot: "bg-info ring-4 ring-info/20 dark:bg-info-dark dark:ring-info-dark/25",
        completedDot: "bg-info dark:bg-info-dark",
    },
} as const;

const StepperSizes = {
    sm: {
        circle: "w-7 h-7 text-xs",
        icon: "w-3.5 h-3.5",
        dot: "w-2.5 h-2.5",
        title: "text-xs font-semibold",
        description: "text-[11px]",
        horizontalLineTop: "top-3.5",
        verticalLineLeft: "left-3.5",
        verticalDotLeft: "left-[5px]",
    },
    md: {
        circle: "w-9 h-9 text-sm",
        icon: "w-4 h-4",
        dot: "w-3 h-3",
        title: "text-sm font-semibold",
        description: "text-xs",
        horizontalLineTop: "top-4.5",
        verticalLineLeft: "left-4.5",
        verticalDotLeft: "left-[6px]",
    },
    lg: {
        circle: "w-11 h-11 text-base",
        icon: "w-5 h-5",
        dot: "w-3.5 h-3.5",
        title: "text-base font-semibold",
        description: "text-sm",
        horizontalLineTop: "top-5.5",
        verticalLineLeft: "left-5.5",
        verticalDotLeft: "left-[7px]",
    },
} as const;

export type StepperColor = keyof typeof StepperColors;
export type StepperSize = keyof typeof StepperSizes;
export type StepperOrientation = "horizontal" | "vertical";
export type StepperVariant = "default" | "dot";
export type StepStatus = "completed" | "active" | "upcoming" | "error";

export type StepperProps = {
    activeStep: number;
    orientation?: StepperOrientation;
    variant?: StepperVariant;
    size?: StepperSize;
    color?: StepperColor;
    /** Jika true, klik hanya diperbolehkan pada langkah yang sudah dilewati/aktif */
    linear?: boolean;
    onStepClick?: (stepIndex: number) => void;
    children: ReactNode;
};

export type StepProps = {
    title: ReactNode;
    description?: ReactNode;
    icon?: ReactNode;
    status?: StepStatus;
    disabled?: boolean;
};

type InternalStepProps = StepProps & {
    index?: number;
    total?: number;
    orientation?: StepperOrientation;
    variant?: StepperVariant;
    size?: StepperSize;
    color?: StepperColor;
    computedStatus?: StepStatus;
    clickable?: boolean;
    onSelect?: () => void;
};

const StepItem: React.FC<InternalStepProps> = ({
    title,
    description,
    icon,
    index = 0,
    total = 1,
    orientation = "horizontal",
    variant = "default",
    size = "md",
    color = "primary",
    computedStatus = "upcoming",
    clickable = false,
    disabled = false,
    onSelect,
}) => {
    const isLast = index === total - 1;
    const isHorizontal = orientation === "horizontal";
    const colorClasses = StepperColors[color];
    const sizeClasses = StepperSizes[size];

    const isCompleted = computedStatus === "completed";
    const isActive = computedStatus === "active";
    const isError = computedStatus === "error";

    const canClick = clickable && !disabled && Boolean(onSelect);

    const renderIndicator = () => {
        if (variant === "dot") {
            return (
                <span
                    className={cn(
                        "relative z-10 inline-flex shrink-0 rounded-full transition-all duration-200",
                        sizeClasses.dot,
                        isError
                            ? "bg-error ring-4 ring-error/20 dark:bg-error-dark dark:ring-error-dark/25"
                            : isActive
                                ? colorClasses.activeDot
                                : isCompleted
                                    ? colorClasses.completedDot
                                    : "bg-gray-300 dark:bg-neutral-700"
                    )}
                />
            );
        }

        return (
            <span
                className={cn(
                    "relative z-10 inline-flex shrink-0 items-center justify-center rounded-full border-2 font-semibold transition-all duration-200 select-none",
                    sizeClasses.circle,
                    isError
                        ? "border-error bg-error text-white ring-4 ring-error/15 dark:border-error-dark dark:bg-error-dark dark:ring-error-dark/20"
                        : isActive
                            ? colorClasses.activeCircle
                            : isCompleted
                                ? colorClasses.completedCircle
                                : "border-gray-200 bg-white text-gray-500 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-400"
                )}
            >
                {isError ? (
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className={sizeClasses.icon}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                ) : isCompleted ? (
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        className={sizeClasses.icon}
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M5 13l4 4L19 7"
                        />
                    </svg>
                ) : icon ? (
                    <span className="inline-flex items-center justify-center">
                        {icon}
                    </span>
                ) : (
                    index + 1
                )}
            </span>
        );
    };

    const titleColorClass = isError
        ? "text-error dark:text-error-dark"
        : isActive
            ? colorClasses.activeTitle
            : isCompleted
                ? "text-gray-900 dark:text-neutral-100"
                : "text-gray-500 dark:text-neutral-400";

    const connectorLineClass = isCompleted
        ? colorClasses.completedLine
        : "bg-gray-200 dark:bg-neutral-800";

    return (
        <li
            aria-current={isActive ? "step" : undefined}
            className={cn(
                "relative flex",
                isHorizontal ? "flex-1 flex-col items-center text-center" : "flex-row items-start gap-3.5",
                !isHorizontal && !isLast && "pb-7",
                disabled && "opacity-50"
            )}
        >
            {/* Connector Line */}
            {!isLast &&
                (isHorizontal ? (
                    <span
                        aria-hidden="true"
                        className={cn(
                            "pointer-events-none absolute left-1/2 -right-1/2 h-0.5 -translate-y-1/2 transition-colors duration-300",
                            variant === "dot" ? "top-1.5" : sizeClasses.horizontalLineTop,
                            connectorLineClass
                        )}
                    />
                ) : (
                    <span
                        aria-hidden="true"
                        className={cn(
                            "pointer-events-none absolute top-0 bottom-0 w-0.5 -translate-x-1/2 transition-colors duration-300",
                            variant === "dot" ? sizeClasses.verticalDotLeft : sizeClasses.verticalLineLeft,
                            connectorLineClass
                        )}
                    />
                ))}

            {/* Clickable Trigger / Static Indicator */}
            {canClick ? (
                <button
                    type="button"
                    onClick={onSelect}
                    className={cn(
                        "group flex focus:outline-none cursor-pointer",
                        isHorizontal ? "flex-col items-center gap-2" : "flex-row items-start gap-3.5 text-left"
                    )}
                >
                    {renderIndicator()}
                    <div className={cn("min-w-0", !isHorizontal && variant === "default" && "pt-0.5")}>
                        <p className={cn("leading-snug transition-colors", sizeClasses.title, titleColorClass)}>
                            {title}
                        </p>
                        {description && (
                            <p
                                className={cn(
                                    "mt-0.5 leading-relaxed text-gray-500 dark:text-neutral-400",
                                    sizeClasses.description
                                )}
                            >
                                {description}
                            </p>
                        )}
                    </div>
                </button>
            ) : (
                <>
                    {renderIndicator()}
                    <div
                        className={cn(
                            "min-w-0",
                            isHorizontal ? "mt-2 px-1" : variant === "default" && "pt-0.5"
                        )}
                    >
                        <p className={cn("leading-snug transition-colors", sizeClasses.title, titleColorClass)}>
                            {title}
                        </p>
                        {description && (
                            <p
                                className={cn(
                                    "mt-0.5 leading-relaxed text-gray-500 dark:text-neutral-400",
                                    sizeClasses.description
                                )}
                            >
                                {description}
                            </p>
                        )}
                    </div>
                </>
            )}
        </li>
    );
};

StepItem.displayName = "Stepper.Step";

export const Stepper: React.FC<StepperProps> & {
    Step: React.FC<StepProps>;
} = ({
    activeStep,
    orientation = "horizontal",
    variant = "default",
    size = "md",
    color = "primary",
    linear = false,
    onStepClick,
    children,
}) => {
        const steps = Children.toArray(children).filter(
            (child): child is React.ReactElement<StepProps> =>
                isValidElement(child) && child.type === StepItem
        );

        return (
            <ol
                role="list"
                className={cn(
                    "flex w-full",
                    orientation === "horizontal" ? "flex-row items-start" : "flex-col"
                )}
            >
                {steps.map((step, index) => {
                    const derivedStatus: StepStatus =
                        step.props.status ??
                        (index < activeStep
                            ? "completed"
                            : index === activeStep
                                ? "active"
                                : "upcoming");

                    const isClickable = Boolean(
                        onStepClick && (!linear || index <= activeStep)
                    );

                    return cloneElement(step as React.ReactElement<InternalStepProps>, {
                        key: step.key ?? index,
                        index,
                        total: steps.length,
                        orientation,
                        variant,
                        size,
                        color,
                        computedStatus: derivedStatus,
                        clickable: isClickable,
                        onSelect: () => onStepClick?.(index),
                    });
                })}
            </ol>
        );
    };

Stepper.Step = StepItem;
