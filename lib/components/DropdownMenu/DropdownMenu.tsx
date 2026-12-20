import { cn } from "clsx-for-tailwind";
import React, {
    cloneElement,
    createContext,
    isValidElement,
    useCallback,
    useContext,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ReactElement,
    type ReactNode,
} from "react";
import { Link, type LinkProps } from "react-router-dom";

const DropdownSizes = {
    sm: "min-w-[176px] p-1 text-xs",
    md: "min-w-[216px] p-1.5 text-sm",
    lg: "min-w-[256px] p-2 text-sm",
} as const;

const DropdownPlacements = {
    "bottom-start": "top-full left-0 mt-1.5 origin-top-left",
    "bottom-end": "top-full right-0 mt-1.5 origin-top-right",
    "top-start": "bottom-full left-0 mb-1.5 origin-bottom-left",
    "top-end": "bottom-full right-0 mb-1.5 origin-bottom-right",
} as const;

const DropdownItemColors = {
    neutral:
        "text-gray-700 hover:bg-gray-100 focus-visible:bg-gray-100 dark:text-neutral-200 dark:hover:bg-neutral-800 dark:focus-visible:bg-neutral-800",
    primary:
        "text-primary hover:bg-primary/10 focus-visible:bg-primary/10 dark:text-primary-dark dark:hover:bg-primary-dark/15 dark:focus-visible:bg-primary-dark/15",
    danger:
        "text-error hover:bg-error/10 focus-visible:bg-error/10 dark:text-error-dark dark:hover:bg-error-dark/15 dark:focus-visible:bg-error-dark/15",
    error:
        "text-error hover:bg-error/10 focus-visible:bg-error/10 dark:text-error-dark dark:hover:bg-error-dark/15 dark:focus-visible:bg-error-dark/15",
    success:
        "text-success-700 hover:bg-success/10 focus-visible:bg-success/10 dark:text-success dark:hover:bg-success-dark/15 dark:focus-visible:bg-success-dark/15",
    warning:
        "text-warning-700 hover:bg-warning/10 focus-visible:bg-warning/10 dark:text-warning dark:hover:bg-warning-dark/15 dark:focus-visible:bg-warning-dark/15",
    info:
        "text-info-700 hover:bg-info/10 focus-visible:bg-info/10 dark:text-info dark:hover:bg-info-dark/15 dark:focus-visible:bg-info-dark/15",
} as const;

export type DropdownSize = keyof typeof DropdownSizes;
export type DropdownPlacement = keyof typeof DropdownPlacements;
export type DropdownItemColor = keyof typeof DropdownItemColors;

type DropdownContextValue = {
    isOpen: boolean;
    setOpen: (next: boolean) => void;
    toggle: () => void;
    menuId: string;
    triggerId: string;
    triggerRef: React.RefObject<HTMLElement | null>;
    contentRef: React.RefObject<HTMLDivElement | null>;
};

const DropdownContext = createContext<DropdownContextValue | null>(null);

function useDropdownContext(componentName: string): DropdownContextValue {
    const ctx = useContext(DropdownContext);
    if (!ctx) {
        throw new Error(`${componentName} must be used within <DropdownMenu>.`);
    }
    return ctx;
}

export type DropdownMenuProps = {
    open?: boolean;
    defaultOpen?: boolean;
    onOpenChange?: (open: boolean) => void;
    children: ReactNode;
};

export type DropdownTriggerProps = {
    children: ReactElement<React.HTMLAttributes<HTMLElement>>;
    disabled?: boolean;
};

export type DropdownContentProps = {
    placement?: DropdownPlacement;
    size?: DropdownSize;
    children: ReactNode;
};

export type DropdownHeaderProps = {
    title: ReactNode;
    subtitle?: ReactNode;
    avatar?: ReactNode;
};

export type DropdownLabelProps = {
    children: ReactNode;
};

export type DropdownItemProps = {
    children: ReactNode;
    icon?: ReactNode;
    shortcut?: string;
    color?: DropdownItemColor;
    disabled?: boolean;
    closeOnSelect?: boolean;
    /** Path tujuan untuk navigasi client-side menggunakan react-router-dom <Link> */
    to?: LinkProps["to"];
    replace?: boolean;
    state?: LinkProps["state"];
    target?: React.HTMLAttributeAnchorTarget;
    onSelect?: () => void;
};

export type DropdownCheckboxItemProps = {
    children: ReactNode;
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    shortcut?: string;
    disabled?: boolean;
    closeOnSelect?: boolean;
};

export type DropdownRadioGroupProps = {
    value: string;
    onValueChange: (value: string) => void;
    children: ReactNode;
};

export type DropdownRadioItemProps = {
    value: string;
    children: ReactNode;
    shortcut?: string;
    disabled?: boolean;
    closeOnSelect?: boolean;
};

// ============================================================================
// 1. TRIGGER
// ============================================================================
const DropdownTrigger: React.FC<DropdownTriggerProps> = ({
    children,
    disabled = false,
}) => {
    const { isOpen, toggle, setOpen, menuId, triggerId, triggerRef } =
        useDropdownContext("DropdownMenu.Trigger");

    if (!isValidElement(children)) {
        return null;
    }

    const childProps = children.props;

    return cloneElement(children, {
        id: triggerId,
        ref: (node: HTMLElement | null) => {
            (triggerRef as React.MutableRefObject<HTMLElement | null>).current = node;
            const existingRef = (children as unknown as { ref?: React.Ref<HTMLElement> }).ref;
            if (typeof existingRef === "function") {
                existingRef(node);
            } else if (existingRef && typeof existingRef === "object") {
                (existingRef as React.MutableRefObject<HTMLElement | null>).current = node;
            }
        },
        "aria-haspopup": "menu",
        "aria-expanded": isOpen,
        "aria-controls": isOpen ? menuId : undefined,
        disabled: disabled || (childProps as { disabled?: boolean }).disabled,
        onClick: (e: React.MouseEvent<HTMLElement>) => {
            childProps.onClick?.(e);
            if (!e.defaultPrevented && !disabled) {
                toggle();
            }
        },
        onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
            childProps.onKeyDown?.(e);
            if (e.defaultPrevented || disabled) return;

            if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
                if (!isOpen) {
                    e.preventDefault();
                    setOpen(true);
                }
            }
        },
    } as React.HTMLAttributes<HTMLElement>);
};

DropdownTrigger.displayName = "DropdownMenu.Trigger";

// ============================================================================
// 2. CONTENT (POPUP PANEL)
// ============================================================================
const DropdownContent: React.FC<DropdownContentProps> = ({
    placement = "bottom-start",
    size = "md",
    children,
}) => {
    const { isOpen, setOpen, menuId, triggerId, triggerRef, contentRef } =
        useDropdownContext("DropdownMenu.Content");
    const [resolvedPlacement, setResolvedPlacement] =
        useState<DropdownPlacement>(placement);

    useLayoutEffect(() => {
        setResolvedPlacement(placement);
    }, [placement]);

    // Auto-flip vertikal jika ruang di bawah layar tidak mencukupi
    useLayoutEffect(() => {
        if (!isOpen || !contentRef.current || !triggerRef.current) return;

        const triggerRect = triggerRef.current.getBoundingClientRect();
        const contentHeight = contentRef.current.offsetHeight;
        const spaceBelow = window.innerHeight - triggerRect.bottom;
        const spaceAbove = triggerRect.top;

        if (
            placement.startsWith("bottom") &&
            spaceBelow < contentHeight + 12 &&
            spaceAbove > spaceBelow
        ) {
            setResolvedPlacement(
                placement === "bottom-end" ? "top-end" : "top-start"
            );
        } else if (
            placement.startsWith("top") &&
            spaceAbove < contentHeight + 12 &&
            spaceBelow > spaceAbove
        ) {
            setResolvedPlacement(
                placement === "top-end" ? "bottom-end" : "bottom-start"
            );
        }
    }, [isOpen, placement, contentRef, triggerRef]);

    // Fokus otomatis ke item pertama saat dibuka via keyboard
    useEffect(() => {
        if (!isOpen || !contentRef.current) return;
        const firstItem = contentRef.current.querySelector<HTMLElement>(
            '[role^="menuitem"]:not([aria-disabled="true"])'
        );
        firstItem?.focus();
    }, [isOpen, contentRef]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        const container = contentRef.current;
        if (!container) return;

        const items = Array.from(
            container.querySelectorAll<HTMLElement>(
                '[role^="menuitem"]:not([aria-disabled="true"])'
            )
        );
        if (items.length === 0) return;

        const currentIndex = items.indexOf(document.activeElement as HTMLElement);

        if (e.key === "ArrowDown") {
            e.preventDefault();
            const nextIndex = currentIndex < items.length - 1 ? currentIndex + 1 : 0;
            items[nextIndex]?.focus();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            const prevIndex = currentIndex > 0 ? currentIndex - 1 : items.length - 1;
            items[prevIndex]?.focus();
        } else if (e.key === "Home") {
            e.preventDefault();
            items[0]?.focus();
        } else if (e.key === "End") {
            e.preventDefault();
            items[items.length - 1]?.focus();
        } else if (e.key === "Tab") {
            setOpen(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            ref={contentRef}
            id={menuId}
            role="menu"
            aria-labelledby={triggerId}
            onKeyDown={handleKeyDown}
            className={cn(
                "absolute z-50 rounded-xl border shadow-lg transition-all duration-150 select-none",
                "bg-white border-gray-200 text-gray-900",
                "dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100",
                DropdownSizes[size],
                DropdownPlacements[resolvedPlacement]
            )}
        >
            {children}
        </div>
    );
};

DropdownContent.displayName = "DropdownMenu.Content";

// ============================================================================
// 3. HEADER, LABEL, & SEPARATOR
// ============================================================================
const DropdownHeader: React.FC<DropdownHeaderProps> = ({
    title,
    subtitle,
    avatar,
}) => (
    <div className="flex items-center gap-2.5 px-2.5 py-2 mb-1 border-b border-gray-100 dark:border-neutral-800">
        {avatar && <div className="shrink-0">{avatar}</div>}
        <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-gray-900 dark:text-neutral-100 truncate leading-snug">
                {title}
            </p>
            {subtitle && (
                <p className="text-xs text-gray-500 dark:text-neutral-400 truncate mt-0.5">
                    {subtitle}
                </p>
            )}
        </div>
    </div>
);

DropdownHeader.displayName = "DropdownMenu.Header";

const DropdownLabel: React.FC<DropdownLabelProps> = ({ children }) => (
    <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-400 dark:text-neutral-500">
        {children}
    </div>
);

DropdownLabel.displayName = "DropdownMenu.Label";

const DropdownSeparator: React.FC = () => (
    <div
        role="separator"
        className="my-1 h-px bg-gray-100 dark:bg-neutral-800"
    />
);

DropdownSeparator.displayName = "DropdownMenu.Separator";

// ============================================================================
// 4. STANDARD ACTION ITEM (MENGGUNAKAN REACT-ROUTER-DOM <Link>)
// ============================================================================
const DropdownItem: React.FC<DropdownItemProps> = ({
    children,
    icon,
    shortcut,
    color = "neutral",
    disabled = false,
    closeOnSelect = true,
    to,
    replace,
    state,
    target,
    onSelect,
}) => {
    const { setOpen, triggerRef } = useDropdownContext("DropdownMenu.Item");

    const handleActivate = () => {
        if (disabled) return;
        onSelect?.();
        if (closeOnSelect) {
            setOpen(false);
            triggerRef.current?.focus();
        }
    };

    const itemClasses = cn(
        "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left font-medium transition-colors duration-150 focus:outline-none",
        disabled
            ? "opacity-45 cursor-not-allowed pointer-events-none"
            : cn("cursor-pointer", DropdownItemColors[color])
    );

    const inner = (
        <>
            {icon && (
                <span className="inline-flex shrink-0 items-center justify-center w-4 h-4 opacity-85">
                    {icon}
                </span>
            )}
            <span className="flex-1 truncate">{children}</span>
            {shortcut && (
                <kbd className="ms-auto shrink-0 text-[11px] font-sans tracking-wider text-gray-400 dark:text-neutral-500">
                    {shortcut}
                </kbd>
            )}
        </>
    );

    if (to && !disabled) {
        return (
            <Link
                role="menuitem"
                tabIndex={-1}
                to={to}
                replace={replace}
                state={state}
                target={target}
                rel={target === "_blank" ? "noopener noreferrer" : undefined}
                onClick={handleActivate}
                className={itemClasses}
            >
                {inner}
            </Link>
        );
    }

    return (
        <button
            type="button"
            role="menuitem"
            tabIndex={-1}
            disabled={disabled}
            aria-disabled={disabled}
            onClick={handleActivate}
            className={itemClasses}
        >
            {inner}
        </button>
    );
};

DropdownItem.displayName = "DropdownMenu.Item";

// ============================================================================
// 5. CHECKBOX ITEM
// ============================================================================
const DropdownCheckboxItem: React.FC<DropdownCheckboxItemProps> = ({
    children,
    checked,
    onCheckedChange,
    shortcut,
    disabled = false,
    closeOnSelect = false,
}) => {
    const { setOpen, triggerRef } = useDropdownContext(
        "DropdownMenu.CheckboxItem"
    );

    const handleToggle = () => {
        if (disabled) return;
        onCheckedChange(!checked);
        if (closeOnSelect) {
            setOpen(false);
            triggerRef.current?.focus();
        }
    };

    return (
        <button
            type="button"
            role="menuitemcheckbox"
            tabIndex={-1}
            aria-checked={checked}
            aria-disabled={disabled}
            disabled={disabled}
            onClick={handleToggle}
            className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left font-medium transition-colors duration-150 focus:outline-none",
                disabled
                    ? "opacity-45 cursor-not-allowed pointer-events-none"
                    : cn("cursor-pointer", DropdownItemColors.neutral)
            )}
        >
            <span
                className={cn(
                    "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                    checked
                        ? "border-primary bg-primary text-white dark:border-primary-dark dark:bg-primary-dark"
                        : "border-gray-300 bg-white dark:border-neutral-700 dark:bg-neutral-900"
                )}
            >
                {checked && (
                    <svg
                        viewBox="0 0 20 20"
                        fill="currentColor"
                        className="w-3 h-3"
                    >
                        <path
                            fillRule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-7.778 7.778a1 1 0 01-1.414 0L3.293 10.05a1 1 0 111.414-1.414l3.536 3.535 7.071-7.071a1 1 0 011.414 0z"
                            clipRule="evenodd"
                        />
                    </svg>
                )}
            </span>
            <span className="flex-1 truncate">{children}</span>
            {shortcut && (
                <kbd className="ms-auto shrink-0 text-[11px] font-sans text-gray-400 dark:text-neutral-500">
                    {shortcut}
                </kbd>
            )}
        </button>
    );
};

DropdownCheckboxItem.displayName = "DropdownMenu.CheckboxItem";

// ============================================================================
// 6. RADIO GROUP & RADIO ITEM
// ============================================================================
const RadioGroupContext = createContext<{
    value: string;
    onValueChange: (value: string) => void;
} | null>(null);

const DropdownRadioGroup: React.FC<DropdownRadioGroupProps> = ({
    value,
    onValueChange,
    children,
}) => (
    <RadioGroupContext.Provider value={{ value, onValueChange }}>
        <div role="group">{children}</div>
    </RadioGroupContext.Provider>
);

DropdownRadioGroup.displayName = "DropdownMenu.RadioGroup";

const DropdownRadioItem: React.FC<DropdownRadioItemProps> = ({
    value,
    children,
    shortcut,
    disabled = false,
    closeOnSelect = false,
}) => {
    const { setOpen, triggerRef } = useDropdownContext("DropdownMenu.RadioItem");
    const radioCtx = useContext(RadioGroupContext);
    if (!radioCtx) {
        throw new Error(
            "DropdownMenu.RadioItem must be used within <DropdownMenu.RadioGroup>."
        );
    }

    const isSelected = radioCtx.value === value;

    const handleSelect = () => {
        if (disabled) return;
        radioCtx.onValueChange(value);
        if (closeOnSelect) {
            setOpen(false);
            triggerRef.current?.focus();
        }
    };

    return (
        <button
            type="button"
            role="menuitemradio"
            tabIndex={-1}
            aria-checked={isSelected}
            aria-disabled={disabled}
            disabled={disabled}
            onClick={handleSelect}
            className={cn(
                "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left font-medium transition-colors duration-150 focus:outline-none",
                disabled
                    ? "opacity-45 cursor-not-allowed pointer-events-none"
                    : cn("cursor-pointer", DropdownItemColors.neutral)
            )}
        >
            <span
                className={cn(
                    "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                    isSelected
                        ? "border-primary bg-primary dark:border-primary-dark dark:bg-primary-dark"
                        : "border-gray-300 bg-white dark:border-neutral-700 dark:bg-neutral-900"
                )}
            >
                {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
            </span>
            <span className="flex-1 truncate">{children}</span>
            {shortcut && (
                <kbd className="ms-auto shrink-0 text-[11px] font-sans text-gray-400 dark:text-neutral-500">
                    {shortcut}
                </kbd>
            )}
        </button>
    );
};

DropdownRadioItem.displayName = "DropdownMenu.RadioItem";

// ============================================================================
// 7. ROOT COMPONENT
// ============================================================================
export const DropdownMenu: React.FC<DropdownMenuProps> & {
    Trigger: React.FC<DropdownTriggerProps>;
    Content: React.FC<DropdownContentProps>;
    Header: React.FC<DropdownHeaderProps>;
    Label: React.FC<DropdownLabelProps>;
    Item: React.FC<DropdownItemProps>;
    CheckboxItem: React.FC<DropdownCheckboxItemProps>;
    RadioGroup: React.FC<DropdownRadioGroupProps>;
    RadioItem: React.FC<DropdownRadioItemProps>;
    Separator: React.FC;
} = ({ open: controlledOpen, defaultOpen = false, onOpenChange, children }) => {
    const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
    const isControlled = controlledOpen !== undefined;
    const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLElement | null>(null);
    const contentRef = useRef<HTMLDivElement | null>(null);

    const generatedId = useId();
    const menuId = `alope-menu-${generatedId}`;
    const triggerId = `alope-trigger-${generatedId}`;

    const setOpen = useCallback(
        (next: boolean) => {
            if (!isControlled) {
                setUncontrolledOpen(next);
            }
            onOpenChange?.(next);
        },
        [isControlled, onOpenChange]
    );

    const toggle = useCallback(() => {
        setOpen(!isOpen);
    }, [isOpen, setOpen]);

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event: MouseEvent) => {
            if (rootRef.current && !rootRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };

        const handleEsc = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
                triggerRef.current?.focus();
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEsc);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEsc);
        };
    }, [isOpen, setOpen]);

    return (
        <DropdownContext.Provider
            value={{
                isOpen,
                setOpen,
                toggle,
                menuId,
                triggerId,
                triggerRef,
                contentRef,
            }}
        >
            <div ref={rootRef} className="relative inline-block">
                {children}
            </div>
        </DropdownContext.Provider>
    );
};

DropdownMenu.Trigger = DropdownTrigger;
DropdownMenu.Content = DropdownContent;
DropdownMenu.Header = DropdownHeader;
DropdownMenu.Label = DropdownLabel;
DropdownMenu.Item = DropdownItem;
DropdownMenu.CheckboxItem = DropdownCheckboxItem;
DropdownMenu.RadioGroup = DropdownRadioGroup;
DropdownMenu.RadioItem = DropdownRadioItem;
DropdownMenu.Separator = DropdownSeparator;
