import { cn } from "clsx-for-tailwind";
import React, {
    useCallback,
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
} from "react";
import { createPortal } from "react-dom";

const DEFAULT_SWATCHES = [
    "#0f172a",
    "#64748b",
    "#3b82f6",
    "#0ea5e9",
    "#22c55e",
    "#f59e0b",
    "#ef4444",
    "#8b5cf6",
    "#ec4899",
    "#14b8a6",
    "#f97316",
    "#171717",
];

type RGB = { r: number; g: number; b: number };
type HSV = { h: number; s: number; v: number };

export type ColorFormat = "hex" | "rgb";

export type ColorPickerProps = {
    label?: string;
    helperText?: string;
    error?: string;
    value?: string;
    defaultValue?: string;
    format?: ColorFormat;
    swatches?: string[];
    showSwatches?: boolean;
    showFormatToggle?: boolean;
    disabled?: boolean;
    onChange?: (color: string) => void;
};

// ============================================================================
// COLOR CONVERSION HELPERS
// ============================================================================
function clamp(n: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, n));
}

function normalizeHex(input: string): string | null {
    let clean = input.trim().replace(/^#/, "");
    if (/^[0-9a-fA-F]{3}$/.test(clean)) {
        clean = clean
            .split("")
            .map((c) => c + c)
            .join("");
    }
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
        return `#${clean.toLowerCase()}`;
    }
    return null;
}

function hexToRgb(hex: string): RGB {
    const normalized = normalizeHex(hex) ?? "#3b82f6";
    const num = parseInt(normalized.slice(1), 16);
    return {
        r: (num >> 16) & 255,
        g: (num >> 8) & 255,
        b: num & 255,
    };
}

function rgbToHex({ r, g, b }: RGB): string {
    const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToHsv({ r, g, b }: RGB): HSV {
    const rNorm = r / 255;
    const gNorm = g / 255;
    const bNorm = b / 255;
    const max = Math.max(rNorm, gNorm, bNorm);
    const min = Math.min(rNorm, gNorm, bNorm);
    const d = max - min;

    let h = 0;
    if (d !== 0) {
        if (max === rNorm) h = ((gNorm - bNorm) / d + (gNorm < bNorm ? 6 : 0)) / 6;
        else if (max === gNorm) h = ((bNorm - rNorm) / d + 2) / 6;
        else h = ((rNorm - gNorm) / d + 4) / 6;
    }

    return {
        h: Math.round(h * 360),
        s: max === 0 ? 0 : d / max,
        v: max,
    };
}

function hsvToRgb({ h, s, v }: HSV): RGB {
    const hue = ((h % 360) + 360) % 360;
    const c = v * s;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = v - c;

    let rPrime = 0;
    let gPrime = 0;
    let bPrime = 0;

    if (hue < 60) [rPrime, gPrime, bPrime] = [c, x, 0];
    else if (hue < 120) [rPrime, gPrime, bPrime] = [x, c, 0];
    else if (hue < 180) [rPrime, gPrime, bPrime] = [0, c, x];
    else if (hue < 240) [rPrime, gPrime, bPrime] = [0, x, c];
    else if (hue < 300) [rPrime, gPrime, bPrime] = [x, 0, c];
    else[rPrime, gPrime, bPrime] = [c, 0, x];

    return {
        r: Math.round((rPrime + m) * 255),
        g: Math.round((gPrime + m) * 255),
        b: Math.round((bPrime + m) * 255),
    };
}

function parseColorToHex(value: string): string | null {
    const hex = normalizeHex(value);
    if (hex) return hex;

    const rgbMatch = value.match(
        /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})/i
    );
    if (rgbMatch) {
        return rgbToHex({
            r: Number(rgbMatch[1]),
            g: Number(rgbMatch[2]),
            b: Number(rgbMatch[3]),
        });
    }
    return null;
}

function formatColorOutput(hex: string, format: ColorFormat): string {
    if (format === "rgb") {
        const { r, g, b } = hexToRgb(hex);
        return `rgb(${r}, ${g}, ${b})`;
    }
    return hex.toUpperCase();
}

// ============================================================================
// COMPONENT
// ============================================================================
export const ColorPicker: React.FC<ColorPickerProps> = ({
    label,
    helperText,
    error,
    value: controlledValue,
    defaultValue = "#3b82f6",
    format: initialFormat = "hex",
    swatches = DEFAULT_SWATCHES,
    showSwatches = true,
    showFormatToggle = true,
    disabled = false,
    onChange,
}) => {
    const inputId = useId();
    const isControlled = controlledValue !== undefined;

    const initialHex = parseColorToHex(controlledValue ?? defaultValue) ?? "#3b82f6";
    const [internalHex, setInternalHex] = useState(initialHex);
    const [format, setFormat] = useState<ColorFormat>(initialFormat);
    const [hsv, setHsv] = useState<HSV>(() => rgbToHsv(hexToRgb(initialHex)));
    const [textDraft, setTextDraft] = useState(() =>
        formatColorOutput(initialHex, initialFormat)
    );
    const [isOpen, setIsOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [popupCoords, setPopupCoords] = useState<{
        top: number;
        left: number;
    } | null>(null);

    const triggerRef = useRef<HTMLDivElement>(null);
    const popupRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLDivElement>(null);

    const activeHex = isControlled
        ? parseColorToHex(controlledValue) ?? internalHex
        : internalHex;

    const activeRgb = hexToRgb(activeHex);

    useEffect(() => {
        setTextDraft(formatColorOutput(activeHex, format));
    }, [activeHex, format]);

    const emitColor = useCallback(
        (nextHex: string, nextHsv?: HSV) => {
            if (!isControlled) setInternalHex(nextHex);
            if (nextHsv) setHsv(nextHsv);
            else setHsv(rgbToHsv(hexToRgb(nextHex)));
            onChange?.(formatColorOutput(nextHex, format));
        },
        [isControlled, format, onChange]
    );

    const updatePopupPosition = useCallback(() => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const popupWidth = 272;
        const popupHeight = popupRef.current?.offsetHeight || 340;
        const gap = 8;
        const padding = 12;

        const spaceBelow = window.innerHeight - rect.bottom;
        const top =
            spaceBelow >= popupHeight + gap || spaceBelow >= rect.top
                ? Math.min(rect.bottom + gap, window.innerHeight - popupHeight - padding)
                : Math.max(padding, rect.top - popupHeight - gap);

        const left = Math.min(
            Math.max(padding, rect.left),
            window.innerWidth - popupWidth - padding
        );

        setPopupCoords({ top, left });
    }, []);

    useLayoutEffect(() => {
        if (!isOpen) {
            setPopupCoords(null);
            return;
        }
        updatePopupPosition();
        window.addEventListener("resize", updatePopupPosition);
        window.addEventListener("scroll", updatePopupPosition, true);
        return () => {
            window.removeEventListener("resize", updatePopupPosition);
            window.removeEventListener("scroll", updatePopupPosition, true);
        };
    }, [isOpen, updatePopupPosition]);

    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as Node;
            if (
                !triggerRef.current?.contains(target) &&
                !popupRef.current?.contains(target)
            ) {
                setIsOpen(false);
            }
        };

        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.stopPropagation();
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEsc);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEsc);
        };
    }, [isOpen]);

    // Interaksi drag pada kanvas Saturation / Brightness
    const updateFromCanvasPointer = (clientX: number, clientY: number) => {
        if (!canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const s = clamp((clientX - rect.left) / rect.width, 0, 1);
        const v = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
        const nextHsv = { ...hsv, s, v };
        const nextHex = rgbToHex(hsvToRgb(nextHsv));
        emitColor(nextHex, nextHsv);
    };

    const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        e.preventDefault();
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        updateFromCanvasPointer(e.clientX, e.clientY);
    };

    const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (e.buttons !== 1) return;
        updateFromCanvasPointer(e.clientX, e.clientY);
    };

    const handleHueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const h = Number(e.target.value);
        const nextHsv = { ...hsv, h };
        const nextHex = rgbToHex(hsvToRgb(nextHsv));
        emitColor(nextHex, nextHsv);
    };

    const handleRgbChannelChange = (channel: keyof RGB, rawVal: string) => {
        const num = clamp(Number(rawVal) || 0, 0, 255);
        const nextRgb = { ...activeRgb, [channel]: num };
        emitColor(rgbToHex(nextRgb));
    };

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(formatColorOutput(activeHex, format));
            setCopied(true);
            setTimeout(() => setCopied(false), 1500);
        } catch {
            // Abaikan jika clipboard API tidak tersedia
        }
    };

    const popover =
        isOpen && !disabled && typeof document !== "undefined"
            ? createPortal(
                <div
                    ref={popupRef}
                    onMouseDown={(e) => e.stopPropagation()}
                    style={{
                        position: "fixed",
                        top: popupCoords ? `${popupCoords.top}px` : "-9999px",
                        left: popupCoords ? `${popupCoords.left}px` : "-9999px",
                        width: "272px",
                        visibility: popupCoords ? "visible" : "hidden",
                    }}
                    className={cn(
                        "z-[9999] rounded-xl border p-3 shadow-xl select-none",
                        "bg-white border-gray-200 text-gray-900",
                        "dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100"
                    )}
                >
                    {/* 2D Saturation / Brightness Canvas */}
                    <div
                        ref={canvasRef}
                        onPointerDown={handleCanvasPointerDown}
                        onPointerMove={handleCanvasPointerMove}
                        style={{ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }}
                        className="relative h-36 w-full cursor-crosshair overflow-hidden rounded-lg border border-gray-200/70 dark:border-neutral-700"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
                        <span
                            style={{
                                left: `${hsv.s * 100}%`,
                                top: `${(1 - hsv.v) * 100}%`,
                                backgroundColor: activeHex,
                            }}
                            className="pointer-events-none absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
                        />
                    </div>

                    {/* Hue Slider */}
                    <div className="mt-3">
                        <input
                            type="range"
                            aria-label="Hue"
                            min={0}
                            max={360}
                            value={hsv.h}
                            onChange={handleHueChange}
                            style={{
                                background:
                                    "linear-gradient(to right, #ef4444, #f59e0b, #eab308, #22c55e, #06b6d4, #3b82f6, #a855f7, #ec4899, #ef4444)",
                            }}
                            className="h-3 w-full cursor-pointer appearance-none rounded-full [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-gray-900 [&::-webkit-slider-thumb]:shadow"
                        />
                    </div>

                    {/* Format Toggle + Numeric Inputs */}
                    <div className="mt-3 flex items-center gap-2">
                        {showFormatToggle && (
                            <button
                                type="button"
                                onClick={() => setFormat((f) => (f === "hex" ? "rgb" : "hex"))}
                                className="shrink-0 rounded-md border border-gray-200 bg-gray-50 px-2 py-1.5 text-[11px] font-semibold uppercase text-gray-700 hover:bg-gray-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700 cursor-pointer"
                            >
                                {format}
                            </button>
                        )}

                        {format === "hex" ? (
                            <input
                                type="text"
                                value={textDraft}
                                onChange={(e) => {
                                    const raw = e.target.value;
                                    setTextDraft(raw);
                                    const parsed = parseColorToHex(raw);
                                    if (parsed) emitColor(parsed);
                                }}
                                className="w-full min-w-0 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-mono uppercase text-gray-900 focus:border-primary focus:outline-none dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
                            />
                        ) : (
                            <div className="grid flex-1 grid-cols-3 gap-1">
                                {(["r", "g", "b"] as const).map((ch) => (
                                    <input
                                        key={ch}
                                        type="number"
                                        min={0}
                                        max={255}
                                        aria-label={ch.toUpperCase()}
                                        value={activeRgb[ch]}
                                        onChange={(e) => handleRgbChannelChange(ch, e.target.value)}
                                        className="w-full rounded-md border border-gray-200 bg-white px-1.5 py-1.5 text-center text-xs font-mono text-gray-900 focus:border-primary focus:outline-none dark:border-neutral-700 dark:bg-neutral-950 dark:text-neutral-100"
                                    />
                                ))}
                            </div>
                        )}

                        <button
                            type="button"
                            aria-label="Copy color"
                            onClick={handleCopy}
                            className="shrink-0 rounded-md border border-gray-200 bg-white p-1.5 text-gray-600 hover:bg-gray-100 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 cursor-pointer"
                        >
                            {copied ? (
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    className="h-3.5 w-3.5 text-success"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            ) : (
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="h-3.5 w-3.5"
                                >
                                    <rect width="14" height="14" x="8" y="8" rx="2" />
                                    <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                                </svg>
                            )}
                        </button>
                    </div>

                    {/* Preset Swatches */}
                    {showSwatches && swatches.length > 0 && (
                        <div className="mt-3 border-t border-gray-100 pt-3 dark:border-neutral-800">
                            <div className="grid grid-cols-6 gap-2">
                                {swatches.map((swatch) => {
                                    const normalized = parseColorToHex(swatch) ?? swatch;
                                    const isSelected = normalized === activeHex;
                                    return (
                                        <button
                                            key={swatch}
                                            type="button"
                                            aria-label={`Select ${swatch}`}
                                            onClick={() => emitColor(normalized)}
                                            style={{ backgroundColor: swatch }}
                                            className={cn(
                                                "h-7 w-full rounded-md border border-black/10 transition-transform hover:scale-105 cursor-pointer",
                                                isSelected &&
                                                "ring-2 ring-primary ring-offset-2 dark:ring-primary-dark dark:ring-offset-neutral-900"
                                            )}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>,
                document.body
            )
            : null;

    return (
        <div className="w-full" ref={triggerRef}>
            {label && (
                <label
                    htmlFor={inputId}
                    className="block text-sm font-medium mb-1 text-gray-900 dark:text-neutral-100"
                >
                    {label}
                </label>
            )}

            <div
                className={cn(
                    "flex h-10 w-full items-center gap-2.5 rounded-md border px-2.5 shadow-sm transition-colors",
                    "bg-white border-gray-200 text-gray-900",
                    "dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100",
                    error
                        ? "border-error dark:border-error-dark focus-within:ring-1 focus-within:ring-error"
                        : "focus-within:border-primary focus-within:ring-1 focus-within:ring-primary dark:focus-within:border-primary-dark dark:focus-within:ring-primary-dark",
                    disabled && "opacity-50 bg-gray-100 dark:bg-neutral-800 cursor-not-allowed"
                )}
            >
                <button
                    type="button"
                    disabled={disabled}
                    aria-label="Open color picker"
                    onClick={() => !disabled && setIsOpen((prev) => !prev)}
                    style={{ backgroundColor: activeHex }}
                    className={cn(
                        "h-6 w-6 shrink-0 rounded border border-black/15 shadow-inner",
                        disabled ? "cursor-not-allowed" : "cursor-pointer"
                    )}
                />

                <input
                    id={inputId}
                    type="text"
                    disabled={disabled}
                    value={textDraft}
                    onClick={() => !disabled && setIsOpen(true)}
                    onChange={(e) => {
                        const raw = e.target.value;
                        setTextDraft(raw);
                        const parsed = parseColorToHex(raw);
                        if (parsed) emitColor(parsed);
                    }}
                    onBlur={() => setTextDraft(formatColorOutput(activeHex, format))}
                    className="w-full min-w-0 bg-transparent text-sm font-mono text-gray-900 focus:outline-none dark:text-neutral-100 disabled:cursor-not-allowed"
                />

                <span className="shrink-0 text-[11px] font-semibold uppercase text-gray-400 dark:text-neutral-500 select-none">
                    {format}
                </span>
            </div>

            {error ? (
                <p className="mt-1 text-sm text-error dark:text-error-dark">{error}</p>
            ) : (
                helperText && (
                    <p className="mt-1 text-xs text-gray-500 dark:text-neutral-400">
                        {helperText}
                    </p>
                )
            )}

            {popover}
        </div>
    );
};
