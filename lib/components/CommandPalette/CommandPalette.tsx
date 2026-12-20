import { cn } from "clsx-for-tailwind";
import React, {
    useEffect,
    useMemo,
    useRef,
    useState,
    type ReactNode,
} from "react";
import { createPortal } from "react-dom";

const CommandHighlightColors = {
    primary:
        "bg-primary/10 text-primary dark:bg-primary-dark/15 dark:text-primary-dark",
    neutral:
        "bg-gray-100 text-gray-900 dark:bg-neutral-800 dark:text-neutral-100",
    secondary:
        "bg-secondary/10 text-secondary-700 dark:bg-secondary-dark/15 dark:text-secondary",
    success:
        "bg-success/10 text-success-700 dark:bg-success-dark/15 dark:text-success",
    warning:
        "bg-warning/10 text-warning-700 dark:bg-warning-dark/15 dark:text-warning",
    error:
        "bg-error/10 text-error-700 dark:bg-error-dark/15 dark:text-error",
    info:
        "bg-info/10 text-info-700 dark:bg-info-dark/15 dark:text-info",
} as const;

export type CommandPaletteColor = keyof typeof CommandHighlightColors;

export type CommandItem = {
    id: string;
    label: string;
    description?: string;
    group?: string;
    icon?: ReactNode;
    shortcut?: string[];
    keywords?: string[];
    disabled?: boolean;
    onSelect: () => void;
};

export type CommandPaletteProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    items: CommandItem[];
    placeholder?: string;
    emptyText?: string;
    color?: CommandPaletteColor;
    /** Aktifkan shortcut global Cmd+K / Ctrl+K (default: true) */
    enableShortcut?: boolean;
    showFooter?: boolean;
};

export const CommandPalette: React.FC<CommandPaletteProps> = ({
    open,
    onOpenChange,
    items,
    placeholder = "Type a command or search...",
    emptyText = "No results found.",
    color = "primary",
    enableShortcut = true,
    showFooter = true,
}) => {
    const [query, setQuery] = useState("");
    const [activeIndex, setActiveIndex] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    // Global shortcut: Cmd+K / Ctrl+K & Escape
    useEffect(() => {
        if (!enableShortcut) return;

        const handleGlobalKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                onOpenChange(!open);
            } else if (e.key === "Escape" && open) {
                e.preventDefault();
                onOpenChange(false);
            }
        };

        window.addEventListener("keydown", handleGlobalKeyDown);
        return () => window.removeEventListener("keydown", handleGlobalKeyDown);
    }, [enableShortcut, open, onOpenChange]);

    // Reset state & lock body scroll saat modal terbuka
    useEffect(() => {
        if (!open) return;

        setQuery("");
        setActiveIndex(0);

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const frame = requestAnimationFrame(() => {
            inputRef.current?.focus();
        });

        return () => {
            cancelAnimationFrame(frame);
            document.body.style.overflow = prevOverflow;
        };
    }, [open]);

    // Filter item berdasarkan query
    const filteredItems = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return items;

        return items.filter((item) => {
            const haystack = [
                item.label,
                item.description ?? "",
                item.group ?? "",
                ...(item.keywords ?? []),
            ]
                .join(" ")
                .toLowerCase();

            return haystack.includes(q);
        });
    }, [items, query]);

    // Kelompokkan hasil berdasarkan `group`
    const groupedItems = useMemo(() => {
        const map = new Map<string, CommandItem[]>();

        filteredItems.forEach((item) => {
            const groupName = item.group ?? "Actions";
            const existing = map.get(groupName);
            if (existing) {
                existing.push(item);
            } else {
                map.set(groupName, [item]);
            }
        });

        return Array.from(map.entries());
    }, [filteredItems]);

    // Flat list agar navigasi ArrowUp/ArrowDown & Enter selaras lintas grup
    const flatItems = useMemo(
        () => groupedItems.flatMap(([, groupItems]) => groupItems),
        [groupedItems]
    );

    // Jaga agar activeIndex tetap valid saat hasil pencarian berubah
    useEffect(() => {
        setActiveIndex(0);
    }, [query]);

    // Auto-scroll item aktif ke area pandang
    useEffect(() => {
        if (!open || !listRef.current) return;
        const activeEl = listRef.current.querySelector<HTMLElement>(
            `[data-command-index="${activeIndex}"]`
        );
        activeEl?.scrollIntoView({ block: "nearest" });
    }, [activeIndex, open]);

    const executeItem = (item?: CommandItem) => {
        if (!item || item.disabled) return;
        item.onSelect();
        onOpenChange(false);
    };

    const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (flatItems.length === 0) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            setActiveIndex((prev) => (prev + 1) % flatItems.length);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
        } else if (e.key === "Enter") {
            e.preventDefault();
            executeItem(flatItems[activeIndex]);
        }
    };

    if (!open || typeof document === "undefined") return null;

    let runningIndex = -1;

    return createPortal(
        <div
            role="dialog"
            aria-modal="true"
            aria-label="Command Palette"
            className="fixed inset-0 z-[9999] flex items-start justify-center px-4 pt-[12vh] sm:pt-[15vh]"
        >
            {/* Backdrop */}
            <div
                aria-hidden="true"
                onClick={() => onOpenChange(false)}
                className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
            />

            {/* Palette Container */}
            <div
                onClick={(e) => e.stopPropagation()}
                className={cn(
                    "relative z-10 w-full max-w-xl overflow-hidden rounded-xl border shadow-2xl transition-all",
                    "bg-white border-gray-200 text-gray-900",
                    "dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100"
                )}
            >
                {/* Search Input */}
                <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3.5 dark:border-neutral-800">
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="h-5 w-5 shrink-0 text-gray-400 dark:text-neutral-500"
                    >
                        <circle cx="11" cy="11" r="8" />
                        <path strokeLinecap="round" d="m21 21-4.3-4.3" />
                    </svg>

                    <input
                        ref={inputRef}
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleInputKeyDown}
                        placeholder={placeholder}
                        className="w-full bg-transparent text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none dark:text-neutral-100 dark:placeholder:text-neutral-500"
                    />

                    <kbd className="hidden sm:inline-flex shrink-0 items-center rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 font-sans text-[10px] font-medium text-gray-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400">
                        ESC
                    </kbd>
                </div>

                {/* Results List */}
                <div
                    ref={listRef}
                    role="listbox"
                    className="max-h-80 overflow-y-auto p-2 scroll-py-2"
                >
                    {flatItems.length === 0 ? (
                        <div className="py-10 text-center text-sm text-gray-500 dark:text-neutral-400">
                            {emptyText}
                        </div>
                    ) : (
                        groupedItems.map(([groupName, groupItems]) => (
                            <div key={groupName} className="mb-2 last:mb-0">
                                <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-neutral-500">
                                    {groupName}
                                </div>

                                <div className="flex flex-col gap-0.5">
                                    {groupItems.map((item) => {
                                        runningIndex += 1;
                                        const itemIndex = runningIndex;
                                        const isActive = itemIndex === activeIndex;

                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                role="option"
                                                data-command-index={itemIndex}
                                                aria-selected={isActive}
                                                disabled={item.disabled}
                                                onMouseEnter={() => {
                                                    if (!item.disabled) setActiveIndex(itemIndex);
                                                }}
                                                onClick={() => executeItem(item)}
                                                className={cn(
                                                    "flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors select-none focus:outline-none",
                                                    item.disabled
                                                        ? "opacity-45 cursor-not-allowed"
                                                        : "cursor-pointer",
                                                    isActive && !item.disabled
                                                        ? CommandHighlightColors[color]
                                                        : "text-gray-700 dark:text-neutral-300"
                                                )}
                                            >
                                                {item.icon && (
                                                    <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center opacity-85">
                                                        {item.icon}
                                                    </span>
                                                )}

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium leading-snug">
                                                        {item.label}
                                                    </p>
                                                    {item.description && (
                                                        <p
                                                            className={cn(
                                                                "truncate text-xs mt-0.5",
                                                                isActive && !item.disabled
                                                                    ? "opacity-80"
                                                                    : "text-gray-400 dark:text-neutral-500"
                                                            )}
                                                        >
                                                            {item.description}
                                                        </p>
                                                    )}
                                                </div>

                                                {item.shortcut && item.shortcut.length > 0 && (
                                                    <div className="ms-auto flex shrink-0 items-center gap-1">
                                                        {item.shortcut.map((key, idx) => (
                                                            <kbd
                                                                key={idx}
                                                                className={cn(
                                                                    "inline-flex min-w-[20px] items-center justify-center rounded border px-1.5 py-0.5 font-sans text-[10px] font-medium",
                                                                    "border-gray-200 bg-white text-gray-500 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-400"
                                                                )}
                                                            >
                                                                {key}
                                                            </kbd>
                                                        ))}
                                                    </div>
                                                )}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Footer Hints */}
                {showFooter && (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 bg-gray-50/70 px-4 py-2 text-[11px] text-gray-500 dark:border-neutral-800 dark:bg-neutral-950/50 dark:text-neutral-400">
                        <div className="flex items-center gap-3">
                            <span className="inline-flex items-center gap-1">
                                <kbd className="rounded border border-gray-200 bg-white px-1 py-0.5 font-sans text-[10px] dark:border-neutral-700 dark:bg-neutral-800">
                                    ↑↓
                                </kbd>
                                Navigate
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <kbd className="rounded border border-gray-200 bg-white px-1 py-0.5 font-sans text-[10px] dark:border-neutral-700 dark:bg-neutral-800">
                                    ↵
                                </kbd>
                                Select
                            </span>
                            <span className="inline-flex items-center gap-1">
                                <kbd className="rounded border border-gray-200 bg-white px-1 py-0.5 font-sans text-[10px] dark:border-neutral-700 dark:bg-neutral-800">
                                    ESC
                                </kbd>
                                Close
                            </span>
                        </div>
                        <span className="text-gray-400 dark:text-neutral-500">
                            {flatItems.length} result{flatItems.length !== 1 ? "s" : ""}
                        </span>
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
};
