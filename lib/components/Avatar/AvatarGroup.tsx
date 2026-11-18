import React from "react";
import { Avatar, type AvatarProps } from "./Avatar";
import { cn } from "clsx-for-tailwind";

const AvatarGroupSize = {
    sm: "w-8 h-8 text-xs",
    md: "w-12 h-12 text-sm",
    lg: "w-16 h-16 text-base",
} as const;

const AvatarGroupShape = {
    sharp: "rounded-none",
    cornered: "rounded-md",
    rounded: "rounded-full",
} as const;

export type AvatarGroupProps = {
    avatars: Omit<AvatarProps, "size" | "shape">[];
    maxVisible?: number;
    size?: keyof typeof AvatarGroupSize;
    shape?: keyof typeof AvatarGroupShape;
    overlap?: number;
};

export const AvatarGroup: React.FC<AvatarGroupProps> = ({
    avatars,
    maxVisible = 3,
    size = "md",
    shape = "rounded",
    overlap = 12,
}) => {
    const visibleAvatars = avatars.slice(0, maxVisible);
    const remaining = avatars.length - maxVisible;

    const sizeClass = AvatarGroupSize[size];
    const shapeClass = AvatarGroupShape[shape];
    const overlapStyle = { marginLeft: `-${Math.abs(overlap)}px` };

    return (
        <div className="inline-flex items-center">
            {visibleAvatars.map((avatar, index) => (
                <div
                    key={index}
                    style={index !== 0 ? overlapStyle : undefined}
                    className={cn(
                        "relative inline-flex shrink-0 ring-2 ring-white dark:ring-neutral-900 transition-transform duration-150 hover:z-10 hover:-translate-y-0.5",
                        shapeClass
                    )}
                >
                    <Avatar {...avatar} size={size} shape={shape} ring={false} />
                </div>
            ))}

            {remaining > 0 && (
                <div
                    style={visibleAvatars.length > 0 ? overlapStyle : undefined}
                    aria-label={`${remaining} more avatars`}
                    className={cn(
                        "relative inline-flex shrink-0 items-center justify-center font-semibold select-none",
                        "bg-secondary dark:bg-secondary-dark text-secondary-foreground dark:text-neutral-900",
                        "ring-2 ring-white dark:ring-neutral-900",
                        sizeClass,
                        shapeClass
                    )}
                >
                    +{remaining}
                </div>
            )}
        </div>
    );
};