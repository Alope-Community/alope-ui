import { cn } from "clsx-for-tailwind";
import React, { Children, cloneElement, isValidElement, type ReactNode } from "react";

const DotColors = {
    default: "bg-gray-400 dark:bg-neutral-500",
    primary: "bg-primary dark:bg-primary-dark",
    success: "bg-success dark:bg-success-dark",
    info: "bg-info dark:bg-info-dark",
    error: "bg-error dark:bg-error-dark",
    warning: "bg-warning dark:bg-warning-dark",
} as const;

const LineColors = {
    default: "border-gray-200 dark:border-neutral-800 md:before:border-gray-200 md:dark:before:border-neutral-800",
    primary: "border-primary dark:border-primary-dark md:before:border-primary md:dark:before:border-primary-dark",
    success: "border-success dark:border-success-dark md:before:border-success md:dark:before:border-success-dark",
    info: "border-info dark:border-info-dark md:before:border-info md:dark:before:border-info-dark",
    error: "border-error dark:border-error-dark md:before:border-error md:dark:before:border-error-dark",
    warning: "border-warning dark:border-warning-dark md:before:border-warning md:dark:before:border-warning-dark",
} as const;

export type TimelinePosition = "split" | "right" | "left";
export type TimelineColor = keyof typeof LineColors;

export type TimelineProps = {
    position?: TimelinePosition;
    lineColor?: TimelineColor;
    children: ReactNode;
};

export type TimelineItemProps = {
    title: string;
    time: string;
    children?: ReactNode;
    dotColor?: TimelineColor;
    icon?: ReactNode;
};

type InternalTimelineItemProps = TimelineItemProps & {
    position?: TimelinePosition;
};

const TimelineItem: React.FC<InternalTimelineItemProps> = ({
    title,
    time,
    children,
    dotColor = "default",
    icon,
    position = "left",
}) => {
    const dotColorClassName = DotColors[dotColor];

    const markerPositionClass = cn({
        "-start-[21px]": icon && position === "left",
        "-end-[21px]": icon && position === "right",
        "-start-[21px] md:start-1/2 md:-translate-x-1/2": icon && position === "split",
        "-start-[7px]": !icon && position === "left",
        "-end-[7px]": !icon && position === "right",
        "-start-[7px] md:start-1/2 md:-translate-x-1/2": !icon && position === "split",
    });

    return (
        <li
            className={cn("pb-8 last:pb-0", {
                "ms-7": position === "left",
                "me-7 text-end": position === "right",
                "ms-7 md:w-1/2 md:ms-0 md:odd:pe-8 md:odd:text-end md:even:ps-8 md:even:ms-auto":
                    position === "split",
            })}
        >
            {icon ? (
                <div
                    className={cn(
                        "absolute flex items-center justify-center w-10 h-10 rounded-full text-white ring-4 ring-white dark:ring-neutral-900",
                        dotColorClassName,
                        markerPositionClass
                    )}
                >
                    {icon}
                </div>
            ) : (
                <span
                    aria-hidden="true"
                    className={cn(
                        "absolute w-3 h-3 rounded-full mt-1.5 ring-4 ring-white dark:ring-neutral-900",
                        dotColorClassName,
                        markerPositionClass
                    )}
                />
            )}

            <time className="block mb-1 text-xs font-medium tracking-wide text-gray-500 dark:text-neutral-400">
                {time}
            </time>

            <h3 className="text-base font-semibold text-gray-900 dark:text-neutral-100 leading-snug">
                {title}
            </h3>

            {children && (
                <div className="mt-1.5 text-sm text-gray-600 dark:text-neutral-300 leading-relaxed">
                    {children}
                </div>
            )}
        </li>
    );
};

export const Timeline: React.FC<TimelineProps> & {
    Item: React.FC<TimelineItemProps>;
} = ({ position = "left", lineColor = "default", children }) => {
    const childrenWithProps = Children.map(children, (child) => {
        if (isValidElement<InternalTimelineItemProps>(child)) {
            return cloneElement(child, { position });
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