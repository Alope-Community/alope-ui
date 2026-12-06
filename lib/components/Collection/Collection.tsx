import React from "react";
import { cn } from "clsx-for-tailwind";

export type CollectionItemBase = {
    id: string | number;
    name?: string;
};

export type CollectionProps<T extends CollectionItemBase> = {
    title?: string;
    data: T[];
    children?: (item: T, index: number, isActive: boolean) => React.ReactNode;
    suffixIcon?:
    | React.ReactNode
    | ((item: T, index: number, isActive: boolean) => React.ReactNode);
    activeItem?: T["id"] | null;
    onChangeActive?: (item: T, index: number) => void;
    emptyMessage?: React.ReactNode;
};

export function Collection<T extends CollectionItemBase>({
    data,
    title,
    children,
    suffixIcon,
    activeItem,
    onChangeActive,
    emptyMessage = "No items to display.",
}: CollectionProps<T>) {
    const isInteractive = Boolean(onChangeActive);

    const handleKeyDown = (
        e: React.KeyboardEvent<HTMLDivElement>,
        item: T,
        index: number
    ) => {
        if (!onChangeActive) return;
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onChangeActive(item, index);
        }
    };

    return (
        <div className="w-full p-4 rounded-lg border border-gray-200 bg-white text-gray-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-100">
            {title && (
                <h2 className="text-base font-semibold mb-3 text-gray-900 dark:text-neutral-100">
                    {title}
                </h2>
            )}

            {data.length > 0 ? (
                <ul className="space-y-2.5">
                    {data.map((item, index) => {
                        const isActive = activeItem !== undefined && item.id === activeItem;

                        return (
                            <li key={item.id}>
                                {children ? (
                                    <div
                                        role={isInteractive ? "button" : undefined}
                                        tabIndex={isInteractive ? 0 : undefined}
                                        aria-pressed={isInteractive ? isActive : undefined}
                                        onClick={() => onChangeActive?.(item, index)}
                                        onKeyDown={(e) => handleKeyDown(e, item, index)}
                                        className={cn(isInteractive && "cursor-pointer")}
                                    >
                                        {children(item, index, isActive)}
                                    </div>
                                ) : (
                                    <div
                                        role={isInteractive ? "button" : undefined}
                                        tabIndex={isInteractive ? 0 : undefined}
                                        aria-pressed={isInteractive ? isActive : undefined}
                                        onClick={() => onChangeActive?.(item, index)}
                                        onKeyDown={(e) => handleKeyDown(e, item, index)}
                                        className={cn(
                                            "px-3.5 py-3 border rounded-lg flex gap-3 items-center justify-between transition-colors select-none",
                                            isInteractive && "cursor-pointer",
                                            isActive
                                                ? "border-primary bg-primary/10 text-primary dark:border-primary-dark dark:bg-primary/15 dark:text-neutral-100"
                                                : cn(
                                                    "border-gray-200 bg-white text-gray-800 dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200",
                                                    isInteractive &&
                                                    "hover:bg-gray-50 dark:hover:bg-neutral-800/70"
                                                )
                                        )}
                                    >
                                        <span className="text-sm font-medium">
                                            {item.name ?? `Item ${item.id}`}
                                        </span>

                                        {suffixIcon && (
                                            <span
                                                className={cn(
                                                    "shrink-0 inline-flex items-center",
                                                    isActive
                                                        ? "text-primary dark:text-primary-dark"
                                                        : "text-gray-400 dark:text-neutral-500"
                                                )}
                                            >
                                                {typeof suffixIcon === "function"
                                                    ? suffixIcon(item, index, isActive)
                                                    : suffixIcon}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <div className="py-6 text-center text-sm text-gray-500 dark:text-neutral-400">
                    {emptyMessage}
                </div>
            )}
        </div>
    );
}