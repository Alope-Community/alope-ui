import React, { useState } from "react";
import { cn } from "clsx-for-tailwind";

const AlertVariants = {
    outline: "border",
    solid: "border border-transparent",
} as const;

const IconColors = {
    neutral: "fill-gray-700 dark:fill-neutral-300",
    // primary: "fill-primary-700 dark:fill-primary",
    success: "fill-success-700 dark:fill-success",
    info: "fill-info-700 dark:fill-info",
    error: "fill-error-700 dark:fill-error",
    warning: "fill-warning-700 dark:fill-warning",
} as const;

const AlertTypeStyles = {
    neutral: {
        outline:
            "bg-white border-gray-200 text-gray-900 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100",
        solid:
            "bg-gray-900 text-white dark:bg-neutral-800 dark:text-neutral-100",
    },
    // primary: {
    //     outline:
    //         "bg-primary-30/40 border-primary-700/40 text-primary-700 dark:bg-primary-dark-30/20 dark:border-primary-dark/40 dark:text-primary",
    //     solid:
    //         "bg-primary dark:bg-primary-dark text-white",
    // },
    success: {
        outline:
            "bg-success-30/40 border-success-700/40 text-success-700 dark:bg-success-dark-30/20 dark:border-success-dark/40 dark:text-success",
        solid:
            "bg-success dark:bg-success-dark text-white",
    },
    info: {
        outline:
            "bg-info-30/40 border-info-700/40 text-info-700 dark:bg-info-dark-30/20 dark:border-info-dark/40 dark:text-info",
        solid:
            "bg-info dark:bg-info-dark text-white",
    },
    warning: {
        outline:
            "bg-warning-30/40 border-warning-700/40 text-warning-700 dark:bg-warning-dark-30/20 dark:border-warning-dark/40 dark:text-warning",
        solid:
            "bg-warning dark:bg-warning-dark text-white",
    },
    error: {
        outline:
            "bg-error-30/40 border-error-700/40 text-error-700 dark:bg-error-dark-30/20 dark:border-error-dark/40 dark:text-error",
        solid:
            "bg-error dark:bg-error-dark text-white",
    },
} as const;

export type AlertTypeVariant = keyof typeof AlertTypeStyles;
export type AlertStyleVariant = keyof typeof AlertVariants;

export type AlertProps = {
    title: string;
    description?: string;
    type?: AlertTypeVariant;
    variant?: AlertStyleVariant;
    icon?: React.ReactNode;
    showIcon?: boolean;
    withClose?: boolean;
    onClose?: () => void;
    action?: React.ReactNode | (() => React.ReactNode);
};

export const Alert: React.FC<AlertProps> = ({
    title,
    description,
    icon,
    showIcon = true,
    action,
    withClose = false,
    onClose,
    type = "neutral",
    variant = "outline",
}) => {
    const [visible, setVisible] = useState(true);

    if (!visible) return null;

    const hasDescription = Boolean(description);
    const isSolid = variant === "solid";

    const handleClose = () => {
        setVisible(false);
        onClose?.();
    };

    const renderedAction = action ? (
        <div className={cn(withClose ? "mt-2" : "mt-2 md:mt-0 md:ms-4 shrink-0")}>
            {typeof action === "function" ? action() : action}
        </div>
    ) : null;

    return (
        <div
            role="alert"
            className={cn(
                "flex gap-3 p-4 rounded-lg w-full transition-colors",
                hasDescription ? "items-start" : "items-center",
                AlertVariants[variant],
                AlertTypeStyles[type][variant]
            )}
        >
            {showIcon && (
                <span
                    className={cn(
                        "shrink-0",
                        hasDescription && "mt-0.5",
                        isSolid && "text-white"
                    )}
                >
                    {icon ?? (
                        <svg
                            viewBox="0 0 24 24"
                            className={cn(
                                "w-5 h-5",
                                isSolid ? "fill-white" : IconColors[type]
                            )}
                        >
                            <path d="M12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12C22 17.5228 17.5228 22 12 22ZM12 20C16.4183 20 20 16.4183 20 12C20 7.58172 16.4183 4 12 4C7.58172 4 4 7.58172 4 12C4 16.4183 7.58172 20 12 20ZM11 15H13V17H11V15ZM11 7H13V13H11V7Z" />
                        </svg>
                    )}
                </span>
            )}

            {/* Content + Action */}
            <div className="flex flex-1 flex-col md:flex-row justify-between md:items-center min-w-0">
                <div className="flex flex-col gap-1">
                    <p className="text-sm font-semibold leading-snug">{title}</p>
                    {description && (
                        <p
                            className={cn(
                                "text-sm leading-relaxed",
                                type === "neutral" && !isSolid
                                    ? "text-gray-600 dark:text-neutral-400"
                                    : "opacity-90"
                            )}
                        >
                            {description}
                        </p>
                    )}
                    {withClose && renderedAction}
                </div>
                {!withClose && renderedAction}
            </div>

            {withClose && (
                <button
                    type="button"
                    onClick={handleClose}
                    aria-label="Close alert"
                    className="shrink-0 p-0.5 rounded-md opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        className="w-5 h-5"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M6 18L18 6M6 6l12 12"
                        />
                    </svg>
                </button>
            )}
        </div>
    );
};