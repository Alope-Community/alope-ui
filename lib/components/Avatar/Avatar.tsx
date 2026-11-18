import { cn } from "clsx-for-tailwind";
import React, { useEffect, useState } from "react";

const AvatarSize = {
  sm: "w-8 h-8 text-xs",
  md: "w-12 h-12 text-sm",
  lg: "w-16 h-16 text-base",
} as const;

const AvatarShape = {
  sharp: "rounded-none",
  cornered: "rounded-md",
  rounded: "rounded-full",
} as const;

const AvatarFallbackColor = {
  primary: "bg-primary dark:bg-primary-dark text-white",
  error: "bg-error dark:bg-error-dark text-white",
  warning: "bg-warning dark:bg-warning-dark text-white",
  success: "bg-success dark:bg-success-dark text-white",
  info: "bg-info dark:bg-info-dark text-white",
  secondary:
    "bg-secondary dark:bg-secondary-dark text-secondary-foreground dark:text-neutral-900",
} as const;

const AvatarRingColor = {
  primary: "ring-primary dark:ring-primary-dark",
  error: "ring-error dark:ring-error-dark",
  warning: "ring-warning dark:ring-warning-dark",
  success: "ring-success dark:ring-success-dark",
  info: "ring-info dark:ring-info-dark",
  secondary: "ring-secondary dark:ring-secondary-dark",
} as const;

const StatusSize = {
  sm: "w-2.5 h-2.5",
  md: "w-3 h-3",
  lg: "w-3.5 h-3.5",
} as const;

export type AvatarProps = {
  imageSrc?: string;
  shape?: keyof typeof AvatarShape;
  size?: keyof typeof AvatarSize;
  ring?: boolean;
  fallbackName?: string;
  fallbackColor?: keyof typeof AvatarFallbackColor;
  alt?: string;
  status?: "online" | "offline";
};

export const Avatar: React.FC<AvatarProps> = ({
  imageSrc,
  fallbackName,
  ring = false,
  shape = "rounded",
  fallbackColor = "primary",
  size = "md",
  alt = "avatar",
  status,
}) => {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [imageSrc]);

  const sizeClass = AvatarSize[size];
  const shapeClass = AvatarShape[shape];
  const fallbackColorClass = AvatarFallbackColor[fallbackColor];
  const ringClass = ring
    ? cn(
      "ring-2 ring-offset-2 ring-offset-white dark:ring-offset-neutral-900",
      AvatarRingColor[fallbackColor]
    )
    : "";

  const getInitials = (name?: string) => {
    if (!name?.trim()) return "?";
    const parts = name.trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  const initials = getInitials(fallbackName);
  const showFallback = imageError || !imageSrc;

  return (
    <div className="relative inline-flex shrink-0">
      {showFallback ? (
        <div
          role="img"
          aria-label={fallbackName || alt}
          className={cn(
            "flex items-center justify-center font-semibold select-none transition-colors",
            fallbackColorClass,
            sizeClass,
            shapeClass,
            ringClass
          )}
        >
          {initials}
        </div>
      ) : (
        <img
          src={imageSrc}
          alt={alt}
          onError={() => setImageError(true)}
          className={cn("object-cover", sizeClass, shapeClass, ringClass)}
        />
      )}

      {status && (
        <span
          aria-label={`Status: ${status}`}
          className={cn(
            "absolute bottom-0 right-0 rounded-full border-2 border-white dark:border-neutral-900",
            StatusSize[size],
            status === "online"
              ? "bg-success dark:bg-success-dark"
              : "bg-secondary-700 dark:bg-secondary-dark-700"
          )}
        />
      )}
    </div>
  );
};