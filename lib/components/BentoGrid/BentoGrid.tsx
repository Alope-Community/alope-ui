import { cn } from "clsx-for-tailwind";
import React, { type ReactNode } from "react";

const GridColumns = {
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-3",
    4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
    6: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-6",
} as const;

const GridGaps = {
    sm: "gap-3",
    md: "gap-4",
    lg: "gap-6",
} as const;

const GridRowHeights = {
    auto: "auto-rows-auto",
    sm: "md:auto-rows-[10rem]",
    md: "md:auto-rows-[13rem]",
    lg: "md:auto-rows-[16rem]",
} as const;

const ColSpans = {
    1: "md:col-span-1",
    2: "md:col-span-2",
    3: "md:col-span-3",
    4: "sm:col-span-2 lg:col-span-4",
    6: "sm:col-span-2 lg:col-span-6",
} as const;

const RowSpans = {
    1: "md:row-span-1",
    2: "md:row-span-2",
    3: "md:row-span-3",
} as const;

const BentoItemColors = {
    neutral: {
        icon: "bg-gray-100 text-gray-800 dark:bg-neutral-800 dark:text-neutral-200",
        interactive:
            "hover:border-gray-300 dark:hover:border-neutral-700 focus-visible:ring-gray-400/40 dark:focus-visible:ring-neutral-500/40",
    },
    primary: {
        icon: "bg-primary/10 text-primary dark:bg-primary-dark/15 dark:text-primary-dark",
        interactive:
            "hover:border-primary/60 dark:hover:border-primary-dark/60 focus-visible:ring-primary/40 dark:focus-visible:ring-primary-dark/40",
    },
    secondary: {
        icon: "bg-secondary/10 text-secondary-700 dark:bg-secondary-dark/15 dark:text-secondary",
        interactive:
            "hover:border-secondary/60 dark:hover:border-secondary-dark/60 focus-visible:ring-secondary/40 dark:focus-visible:ring-secondary-dark/40",
    },
    success: {
        icon: "bg-success/10 text-success-700 dark:bg-success-dark/15 dark:text-success",
        interactive:
            "hover:border-success/60 dark:hover:border-success-dark/60 focus-visible:ring-success/40 dark:focus-visible:ring-success-dark/40",
    },
    warning: {
        icon: "bg-warning/10 text-warning-700 dark:bg-warning-dark/15 dark:text-warning",
        interactive:
            "hover:border-warning/60 dark:hover:border-warning-dark/60 focus-visible:ring-warning/40 dark:focus-visible:ring-warning-dark/40",
    },
    error: {
        icon: "bg-error/10 text-error-700 dark:bg-error-dark/15 dark:text-error",
        interactive:
            "hover:border-error/60 dark:hover:border-error-dark/60 focus-visible:ring-error/40 dark:focus-visible:ring-error-dark/40",
    },
    info: {
        icon: "bg-info/10 text-info-700 dark:bg-info-dark/15 dark:text-info",
        interactive:
            "hover:border-info/60 dark:hover:border-info-dark/60 focus-visible:ring-info/40 dark:focus-visible:ring-info-dark/40",
    },
} as const;

const BentoItemVariants = {
    default:
        "bg-white border-gray-200 dark:bg-neutral-900 dark:border-neutral-800",
    subtle:
        "bg-gray-50/90 border-transparent dark:bg-neutral-900/60 dark:border-transparent",
    glass:
        "bg-white/75 backdrop-blur-md border-gray-200/80 dark:bg-neutral-900/75 dark:border-neutral-800/80",
} as const;

export type BentoGridCols = keyof typeof GridColumns;
export type BentoGridGap = keyof typeof GridGaps;
export type BentoGridRowHeight = keyof typeof GridRowHeights;

export type BentoItemColSpan = keyof typeof ColSpans;
export type BentoItemRowSpan = keyof typeof RowSpans;
export type BentoItemColor = keyof typeof BentoItemColors;
export type BentoItemVariant = keyof typeof BentoItemVariants;

export type BentoGridProps = {
    cols?: BentoGridCols;
    gap?: BentoGridGap;
    rowHeight?: BentoGridRowHeight;
    children: ReactNode;
};

export type BentoGridItemProps = {
    colSpan?: BentoItemColSpan;
    rowSpan?: BentoItemRowSpan;
    variant?: BentoItemVariant;
    color?: BentoItemColor;
    header?: ReactNode;
    icon?: ReactNode;
    badge?: ReactNode;
    title?: ReactNode;
    description?: ReactNode;
    footer?: ReactNode;
    children?: ReactNode;
    href?: string;
    target?: React.HTMLAttributeAnchorTarget;
    onClick?: () => void;
};

const BentoGridItem: React.FC<BentoGridItemProps> = ({
    colSpan = 1,
    rowSpan = 1,
    variant = "default",
    color = "neutral",
    header,
    icon,
    badge,
    title,
    description,
    footer,
    children,
    href,
    target,
    onClick,
}) => {
    const isInteractive = Boolean(onClick || href);
    const colorClasses = BentoItemColors[color];

    const cardClasses = cn(
        "group relative flex flex-col justify-between overflow-hidden rounded-xl border p-5 transition-all duration-200",
        "text-gray-900 dark:text-neutral-100",
        BentoItemVariants[variant],
        ColSpans[colSpan],
        RowSpans[rowSpan],
        isInteractive &&
        cn(
            "cursor-pointer hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2",
            colorClasses.interactive
        )
    );

    const content = (
        <>
            {header && (
                <div className="mb-4 overflow-hidden rounded-lg border border-gray-100 bg-gray-50 dark:border-neutral-800/80 dark:bg-neutral-950/60">
                    {header}
                </div>
            )}

            <div className="flex flex-1 flex-col justify-between gap-3">
                {(icon || badge || title || description) && (
                    <div className="flex flex-col gap-2">
                        {(icon || badge) && (
                            <div className="flex items-center justify-between gap-2">
                                {icon && (
                                    <span
                                        className={cn(
                                            "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors",
                                            colorClasses.icon
                                        )}
                                    >
                                        {icon}
                                    </span>
                                )}
                                {badge && <div className="ms-auto shrink-0">{badge}</div>}
                            </div>
                        )}

                        {title && (
                            <h3 className="text-base font-semibold leading-snug text-gray-900 dark:text-neutral-100">
                                {title}
                            </h3>
                        )}

                        {description && (
                            <p className="text-sm leading-relaxed text-gray-600 dark:text-neutral-400">
                                {description}
                            </p>
                        )}
                    </div>
                )}

                {children && <div className="flex-1 min-h-0">{children}</div>}

                {footer && (
                    <div className="pt-3 mt-1 border-t border-gray-100 dark:border-neutral-800/80 text-xs text-gray-500 dark:text-neutral-400">
                        {footer}
                    </div>
                )}
            </div>
        </>
    );

    if (href) {
        return (
            <a
                href={href}
                target={target}
                rel={target === "_blank" ? "noopener noreferrer" : undefined}
                onClick={onClick}
                className={cardClasses}
            >
                {content}
            </a>
        );
    }

    if (onClick) {
        return (
            <div
                role="button"
                tabIndex={0}
                onClick={onClick}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onClick();
                    }
                }}
                className={cardClasses}
            >
                {content}
            </div>
        );
    }

    return <div className={cardClasses}>{content}</div>;
};

BentoGridItem.displayName = "BentoGridItem";

export const BentoGrid: React.FC<BentoGridProps> & {
    Item: React.FC<BentoGridItemProps>;
} = ({ cols = 3, gap = "md", rowHeight = "auto", children }) => {
    return (
        <div
            className={cn(
                "grid w-full grid-flow-dense",
                GridColumns[cols],
                GridGaps[gap],
                GridRowHeights[rowHeight]
            )}
        >
            {children}
        </div>
    );
};

BentoGrid.Item = BentoGridItem;