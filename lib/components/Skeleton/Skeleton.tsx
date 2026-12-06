import React from "react";
import { cn } from "clsx-for-tailwind";

export type SkeletonAnimode = "shimmer" | "flash";

export type SkeletonProps = {
    width?: string | number;
    height?: string | number;
    rounded?: boolean;
    isLoading?: boolean;
    children?: React.ReactNode;
    animode?: SkeletonAnimode;
};

export const Skeleton: React.FC<SkeletonProps> = ({
    width,
    height,
    rounded = false,
    isLoading = true,
    animode = "flash",
    children,
}) => {
    if (!isLoading) {
        return <>{children}</>;
    }

    const baseClasses = cn(
        "block overflow-hidden bg-gray-200 dark:bg-neutral-800",
        animode === "flash" ? "flash animate-pulse" : "shimmer",
        rounded ? "rounded-full" : "rounded-md"
    );

    if (children) {
        const style: React.CSSProperties = {
            width: width ?? "fit-content",
            height: height ?? "auto",
        };

        return (
            <>
                {React.Children.map(children, (child, index) => (
                    <div
                        key={index}
                        aria-busy="true"
                        aria-hidden="true"
                        className={baseClasses}
                        style={style}
                    >
                        <div className="invisible pointer-events-none select-none">
                            {child}
                        </div>
                    </div>
                ))}
            </>
        );
    }

    const standaloneStyle: React.CSSProperties = {
        width: width ?? "100%",
        height: height ?? "1rem",
    };

    return (
        <div
            aria-busy="true"
            aria-hidden="true"
            className={baseClasses}
            style={standaloneStyle}
        />
    );
};