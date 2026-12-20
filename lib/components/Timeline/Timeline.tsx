import { cn } from "clsx-for-tailwind";
import React, { Children, cloneElement, isValidElement, type ReactNode } from "react";

const DotColors = {
    neutral: "bg-gray-400 dark:bg-neutral-500",
    default: "bg-gray-400 dark:bg-neutral-500",
    primary: "bg-primary dark:bg-primary-dark",
    secondary: "bg-secondary dark:bg-secondary-dark",
    success: "bg-success dark:bg-success-dark",
    info: "bg-info dark:bg-info-dark",
    error: "bg-error dark:bg-error-dark",
    warning: "bg-warning dark:bg-warning-dark",
} as const;

const LineColors = {
    neutral:
        "border-gray-200 dark:border-neutral-800 md:before:border-gray-200 md:dark:before:border-neutral-800",
    default:
        "border-gray-200 dark:border-neutral-800 md:before:border-gray-200 md:dark:before:border-neutral-800",
    primary:
        "border-primary dark:border-primary-dark md:before:border-primary md:dark:before:border-primary-dark",
    secondary:
        "border-secondary dark:border-secondary-dark md:before:border-secondary md:dark:before:border-secondary-dark",
    success:
        "border-success dark:border-success-dark md:before:border-success md:dark:before:border-success-dark",
    info:
        "border-info dark:border-info-dark md:before:border-info md:dark:before:border-info-dark",
    error:
        "border-error dark:border-error-dark md:before:border-error md:dark:before:border-error-dark",
    warning:
        "border-warning dark:border-warning-dark md:before:border-warning md:dark:before:border-warning-dark",
} as const;

const ItemVariants = {
    default: "",
    card: "rounded-xl border border-gray-200 bg-white p-4 shadow-xs dark:border-neutral-800 dark:bg-neutral-900",
    subtle: "rounded-xl bg-gray-50/90 p-4 dark:bg-neutral-900/60",
} as const;

export type TimelinePosition = "split" | "right" | "left";
export type TimelineColor = keyof typeof LineColors;
export type TimelineVariant = keyof typeof ItemVariants;

export type TimelineProps = {
    position?: TimelinePosition;
    lineColor?: TimelineColor;
    variant?: TimelineVariant;
    children: ReactNode;
};

export type TimelineItemProps = {
    title: ReactNode;
    time?: ReactNode;
    badge?: ReactNode;
    children?: ReactNode;
    dotColor?: TimelineColor;
    icon?: ReactNode;
    active?: boolean;
};

type InternalTimelineItemProps = TimelineItemProps & {
    position?: TimelinePosition;
    variant?: TimelineVariant;
};

const TimelineItem: React.FC<InternalTimelineItemProps> = ({
    title,
    time,
    badge,
    children,
    dotColor = "neutral",
    icon,
    active = false,
    position = "left",
    variant = "default",
}) => {
    const dotColorClassName = DotColors[dotColor];
    const hasCardWrapper = variant !== "default";

    const markerPositionClass = cn({
        // Dengan Icon (w-9 h-9 = 36px, garis 2px -> offset tengah -19px)
        "-start-[19px]": icon && position === "left",
        "-end-[19px]": icon && position === "right",
        "-start-[19px] md:start-1/2 md:-translate-x-1/2": icon && position === "split",

        // Tanpa Icon / Dot (w-3 h-3 = 12px, garis 2px -> offset tengah -7px)
        "-start-[7px]": !icon && position === "left",
        "-end-[7px]": !icon && position === "right",
        "-start-[7px] md:start-1/2 md:-translate-x-1/2": !icon && position === "split",
    });

    const markerTopOffset = icon
        ? hasCardWrapper
            ? "mt-3"
            : "mt-0.5"
        : hasCardWrapper
            ? "mt-4.5"
            : "mt-1.5";

    return (
        <li
            className={cn("pb-7 last:pb-0", {
                "ms-7": position === "left",
                "me-7 text-end": position === "right",
                "ms-7 md:w-1/2 md:ms-0 md:odd:pe-8 md:odd:text-end md:even:ps-8 md:even:ms-auto":
                    position === "split",
            })}
        >
            {icon ? (
                <div
                    className={cn(
                        "absolute z-10 flex items-center justify-center w-9 h-9 rounded-full text-white shadow-xs ring-4 ring-white dark:ring-neutral-950 transition-transform",
                        dotColorClassName,
                        markerPositionClass,
                        markerTopOffset
                    )}
                >
                    {icon}
                </div>
            ) : (
                <span
                    aria-hidden="true"
                    className={cn(
                        "absolute z-10 flex items-center justify-center w-3 h-3 rounded-full ring-4 ring-white dark:ring-neutral-950",
                        dotColorClassName,
                        markerPositionClass,
                        markerTopOffset
                    )}
                >
                    {active && (
                        <span
                            className={cn(
                                "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
                                dotColorClassName
                            )}
                        />
                    )}
                </span>
            )}

            <div className={cn("transition-colors", ItemVariants[variant])}>
                {(time || badge) && (
                    <div
                        className={cn(
                            "flex flex-wrap items-center gap-2 mb-1",
                            position === "right" && "justify-end",
                            position === "split" && "md:group-odd:justify-end"
                        )}
                    >
                        {time && (
                            <time className="text-xs font-medium tracking-wide text-gray-500 dark:text-neutral-400">
                                {time}
                            </time>
                        )}
                        {badge && <span className="inline-flex">{badge}</span>}
                    </div>
                )}

                <h3 className="text-base font-semibold text-gray-900 dark:text-neutral-100 leading-snug">
                    {title}
                </h3>

                {children && (
                    <div className="mt-1.5 text-sm text-gray-600 dark:text-neutral-400 leading-relaxed">
                        {children}
                    </div>
                )}
            </div>
        </li>
    );
};

TimelineItem.displayName = "TimelineItem";

export const Timeline: React.FC<TimelineProps> & {
    Item: React.FC<TimelineItemProps>;
} = ({
    position = "left",
    lineColor = "neutral",
    variant = "default",
    children,
}) => {
        const childrenWithProps = Children.map(children, (child) => {
            if (isValidElement<InternalTimelineItemProps>(child)) {
                return cloneElement(child, { position, variant });
            }
            return child;
        });

        const lineColorClassName = LineColors[lineColor];

        return (
            <ol
                className={cn(
                    "relative",
                    {
                        "border-s-2": position === "left",
                        "border-e-2": position === "right",
                        "border-s-2 md:border-s-0 md:before:content-[''] md:before:absolute md:before:inset-y-0 md:before:left-1/2 md:before:-translate-x-1/2 md:before:border-s-2":
                            position === "split",
                    },
                    lineColorClassName
                )}
            >
                {childrenWithProps}
            </ol>
        );
    };

Timeline.Item = TimelineItem;