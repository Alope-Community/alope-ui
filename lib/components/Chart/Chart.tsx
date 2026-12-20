import { cn } from "clsx-for-tailwind";
import React, { useId, useMemo, useState, type ReactNode } from "react";

const ChartColorTokens = {
    primary: {
        hex: "#3b82f6",
        dot: "bg-primary dark:bg-primary-dark",
        text: "text-primary dark:text-primary-dark",
    },
    success: {
        hex: "#22c55e",
        dot: "bg-success dark:bg-success-dark",
        text: "text-success dark:text-success-dark",
    },
    info: {
        hex: "#0ea5e9",
        dot: "bg-info dark:bg-info-dark",
        text: "text-info dark:text-info-dark",
    },
    warning: {
        hex: "#f59e0b",
        dot: "bg-warning dark:bg-warning-dark",
        text: "text-warning dark:text-warning-dark",
    },
    error: {
        hex: "#ef4444",
        dot: "bg-error dark:bg-error-dark",
        text: "text-error dark:text-error-dark",
    },
    secondary: {
        hex: "#64748b",
        dot: "bg-secondary dark:bg-secondary-dark",
        text: "text-secondary-700 dark:text-secondary",
    },
    neutral: {
        hex: "#525252",
        dot: "bg-gray-800 dark:bg-neutral-200",
        text: "text-gray-800 dark:text-neutral-200",
    },
} as const;

const DefaultSeriesPalette: ChartColor[] = [
    "primary",
    "success",
    "info",
    "warning",
    "error",
    "secondary",
    "neutral",
];

const ChartContainerVariants = {
    card: "rounded-xl border border-gray-200 bg-white p-5 shadow-xs dark:border-neutral-800 dark:bg-neutral-900",
    subtle: "rounded-xl bg-gray-50/90 p-5 dark:bg-neutral-900/60",
    plain: "p-0 bg-transparent",
} as const;

export type ChartType =
    | "bar"
    | "horizontal-bar"
    | "line"
    | "area"
    | "donut"
    | "pie";

export type ChartColor = keyof typeof ChartColorTokens;
export type ChartVariant = keyof typeof ChartContainerVariants;

export type ChartSeries = {
    name: string;
    data: number[];
    color?: ChartColor;
};

export type ChartProps = {
    type?: ChartType;
    variant?: ChartVariant;
    title?: ReactNode;
    subtitle?: ReactNode;
    headerAction?: ReactNode;
    labels: string[];
    series: ChartSeries[];
    color?: ChartColor;
    height?: number;
    curved?: boolean;
    showGrid?: boolean;
    showLegend?: boolean;
    showDots?: boolean;
    donutCenterLabel?: string;
    valueFormatter?: (value: number) => string;
};

type TooltipState = {
    xPercent: number;
    yPercent: number;
    title: string;
    items: {
        name: string;
        value: string;
        dotClass: string;
    }[];
} | null;

function buildSmoothPath(points: { x: number; y: number }[]): string {
    if (points.length === 0) return "";
    if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

    let path = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
        const p0 = points[i === 0 ? i : i - 1];
        const p1 = points[i];
        const p2 = points[i + 1];
        const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

        const cp1x = p1.x + (p2.x - p0.x) / 6;
        const cp1y = p1.y + (p2.y - p0.y) / 6;
        const cp2x = p2.x - (p3.x - p1.x) / 6;
        const cp2y = p2.y - (p3.y - p1.y) / 6;

        path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return path;
}

function buildStraightPath(points: { x: number; y: number }[]): string {
    if (points.length === 0) return "";
    return points
        .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
        .join(" ");
}

function polarToCartesian(cx: number, cy: number, r: number, angleInDegrees: number) {
    const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
    return {
        x: cx + r * Math.cos(angleInRadians),
        y: cy + r * Math.sin(angleInRadians),
    };
}

function describeArcSlice(
    cx: number,
    cy: number,
    outerRadius: number,
    innerRadius: number,
    startAngle: number,
    endAngle: number
): string {
    const clampedEnd = endAngle - startAngle >= 360 ? startAngle + 359.99 : endAngle;
    const startOuter = polarToCartesian(cx, cy, outerRadius, clampedEnd);
    const endOuter = polarToCartesian(cx, cy, outerRadius, startAngle);
    const largeArcFlag = clampedEnd - startAngle <= 180 ? "0" : "1";

    if (innerRadius <= 0) {
        return [
            "M",
            cx,
            cy,
            "L",
            endOuter.x,
            endOuter.y,
            "A",
            outerRadius,
            outerRadius,
            0,
            largeArcFlag,
            1,
            startOuter.x,
            startOuter.y,
            "Z",
        ].join(" ");
    }

    const startInner = polarToCartesian(cx, cy, innerRadius, clampedEnd);
    const endInner = polarToCartesian(cx, cy, innerRadius, startAngle);

    return [
        "M",
        endOuter.x,
        endOuter.y,
        "A",
        outerRadius,
        outerRadius,
        0,
        largeArcFlag,
        1,
        startOuter.x,
        startOuter.y,
        "L",
        startInner.x,
        startInner.y,
        "A",
        innerRadius,
        innerRadius,
        0,
        largeArcFlag,
        0,
        endInner.x,
        endInner.y,
        "Z",
    ].join(" ");
}

export const Chart: React.FC<ChartProps> = ({
    type = "bar",
    variant = "card",
    title,
    subtitle,
    headerAction,
    labels,
    series,
    color,
    height = 260,
    curved = true,
    showGrid = true,
    showLegend = true,
    showDots = true,
    donutCenterLabel = "Total",
    valueFormatter = (val) => val.toLocaleString(),
}) => {
    const chartId = useId().replace(/:/g, "");
    const [hiddenIndices, setHiddenIndices] = useState<number[]>([]);
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const [tooltip, setTooltip] = useState<TooltipState>(null);

    const toggleVisibility = (index: number) => {
        setHiddenIndices((prev) =>
            prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
        );
    };

    const resolvedSeries = useMemo(
        () =>
            series.map((s, idx) => {
                const resolvedColor =
                    s.color ??
                    (series.length === 1 && color
                        ? color
                        : DefaultSeriesPalette[idx % DefaultSeriesPalette.length]);
                return {
                    ...s,
                    resolvedColor,
                    token: ChartColorTokens[resolvedColor],
                };
            }),
        [series, color]
    );

    const isCircular = type === "donut" || type === "pie";

    // =========================================================================
    // 1. RENDER DONUT & PIE CHART
    // =========================================================================
    const renderCircularChart = () => {
        const primarySeries = resolvedSeries[0];
        if (!primarySeries) return null;

        const slices = labels.map((label, idx) => {
            const sliceColor = DefaultSeriesPalette[idx % DefaultSeriesPalette.length];
            return {
                index: idx,
                label,
                value: Math.max(0, primarySeries.data[idx] ?? 0),
                color: sliceColor,
                token: ChartColorTokens[sliceColor],
                hidden: hiddenIndices.includes(idx),
            };
        });

        const activeSlices = slices.filter((s) => !s.hidden);
        const total = activeSlices.reduce((sum, item) => sum + item.value, 0);

        const viewBoxSize = 240;
        const cx = viewBoxSize / 2;
        const cy = viewBoxSize / 2;
        const outerRadius = 96;
        const innerRadius = type === "donut" ? 62 : 0;

        let cumulativeAngle = 0;

        return (
            <div className="flex flex-col md:flex-row items-center justify-center gap-6 py-2">
                <div
                    className="relative shrink-0"
                    style={{ width: Math.min(height, 260), height: Math.min(height, 260) }}
                    onMouseLeave={() => {
                        setHoveredIndex(null);
                        setTooltip(null);
                    }}
                >
                    <svg
                        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
                        className="w-full h-full overflow-visible"
                        role="img"
                        aria-label={typeof title === "string" ? title : "Circular chart"}
                    >
                        {total === 0 ? (
                            <circle
                                cx={cx}
                                cy={cy}
                                r={(outerRadius + innerRadius) / 2}
                                fill="none"
                                strokeWidth={outerRadius - innerRadius}
                                className="stroke-gray-200 dark:stroke-neutral-800"
                            />
                        ) : (
                            activeSlices.map((slice) => {
                                const sliceAngle = (slice.value / total) * 360;
                                const startAngle = cumulativeAngle;
                                const endAngle = cumulativeAngle + sliceAngle;
                                cumulativeAngle = endAngle;

                                const isHovered = hoveredIndex === slice.index;
                                const isDimmed = hoveredIndex !== null && !isHovered;
                                const midAngle = (startAngle + endAngle) / 2;
                                const popOffset = isHovered
                                    ? polarToCartesian(0, 0, 5, midAngle)
                                    : { x: 0, y: 0 };

                                return (
                                    <path
                                        key={slice.index}
                                        d={describeArcSlice(
                                            cx,
                                            cy,
                                            outerRadius,
                                            innerRadius,
                                            startAngle,
                                            endAngle
                                        )}
                                        fill={slice.token.hex}
                                        transform={`translate(${popOffset.x}, ${popOffset.y})`}
                                        onMouseEnter={() => {
                                            setHoveredIndex(slice.index);
                                            const pct = total > 0 ? ((slice.value / total) * 100).toFixed(1) : "0";
                                            setTooltip({
                                                xPercent: 50,
                                                yPercent: 12,
                                                title: slice.label,
                                                items: [
                                                    {
                                                        name: primarySeries.name,
                                                        value: `${valueFormatter(slice.value)} (${pct}%)`,
                                                        dotClass: slice.token.dot,
                                                    },
                                                ],
                                            });
                                        }}
                                        className={cn(
                                            "transition-all duration-200 cursor-pointer stroke-white dark:stroke-neutral-900",
                                            isDimmed ? "opacity-40" : "opacity-100"
                                        )}
                                        strokeWidth={2}
                                    />
                                );
                            })
                        )}
                    </svg>

                    {type === "donut" && (
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                            <span className="text-xs font-medium text-gray-500 dark:text-neutral-400">
                                {hoveredIndex !== null && slices[hoveredIndex]
                                    ? slices[hoveredIndex].label
                                    : donutCenterLabel}
                            </span>
                            <span className="text-lg font-bold text-gray-900 dark:text-neutral-100 mt-0.5">
                                {hoveredIndex !== null && slices[hoveredIndex]
                                    ? valueFormatter(slices[hoveredIndex].value)
                                    : valueFormatter(total)}
                            </span>
                        </div>
                    )}
                </div>

                {showLegend && (
                    <div className="flex flex-col gap-2 w-full md:w-auto min-w-[160px]">
                        {slices.map((slice) => {
                            const pct =
                                !slice.hidden && total > 0
                                    ? Math.round((slice.value / total) * 100)
                                    : 0;
                            return (
                                <button
                                    key={slice.index}
                                    type="button"
                                    onClick={() => toggleVisibility(slice.index)}
                                    onMouseEnter={() => !slice.hidden && setHoveredIndex(slice.index)}
                                    onMouseLeave={() => setHoveredIndex(null)}
                                    className={cn(
                                        "flex items-center justify-between gap-4 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer",
                                        "hover:bg-gray-100 dark:hover:bg-neutral-800",
                                        slice.hidden && "opacity-40 line-through"
                                    )}
                                >
                                    <span className="flex items-center gap-2 text-gray-700 dark:text-neutral-300 font-medium">
                                        <span className={cn("w-2.5 h-2.5 rounded-full shrink-0", slice.token.dot)} />
                                        {slice.label}
                                    </span>
                                    <span className="font-semibold text-gray-900 dark:text-neutral-100">
                                        {valueFormatter(slice.value)}{" "}
                                        <span className="text-gray-400 dark:text-neutral-500 font-normal">
                                            ({pct}%)
                                        </span>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        );
    };

    // =========================================================================
    // 2. RENDER CARTESIAN CHARTS (BAR, HORIZONTAL-BAR, LINE, AREA)
    // =========================================================================
    const renderCartesianChart = () => {
        const visibleSeries = resolvedSeries
            .map((s, idx) => ({ ...s, originalIndex: idx }))
            .filter((s) => !hiddenIndices.includes(s.originalIndex));

        const allValues = visibleSeries.flatMap((s) => s.data);
        const rawMax = allValues.length > 0 ? Math.max(...allValues, 0) : 100;
        const maxValue = rawMax === 0 ? 10 : Math.ceil(rawMax * 1.15);

        const gridSteps = 4;
        const tickValues = Array.from({ length: gridSteps + 1 }, (_, i) =>
            Math.round((maxValue / gridSteps) * (gridSteps - i))
        );

        const svgWidth = 640;
        const svgHeight = height;
        const padLeft = type === "horizontal-bar" ? 84 : 48;
        const padRight = 20;
        const padTop = 16;
        const padBottom = 32;

        const plotWidth = svgWidth - padLeft - padRight;
        const plotHeight = svgHeight - padTop - padBottom;
        const categoryCount = Math.max(labels.length, 1);

        // --- HORIZONTAL BAR ---
        if (type === "horizontal-bar") {
            const rowHeight = plotHeight / categoryCount;
            const groupHeight = rowHeight * 0.68;
            const barHeight =
                visibleSeries.length > 0
                    ? Math.max(4, groupHeight / visibleSeries.length - 2)
                    : 12;

            return (
                <svg
                    viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                    className="w-full h-auto overflow-visible"
                    role="img"
                    aria-label={typeof title === "string" ? title : "Horizontal bar chart"}
                    onMouseLeave={() => {
                        setHoveredIndex(null);
                        setTooltip(null);
                    }}
                >
                    {/* Vertical Grid Lines & X-Axis Ticks */}
                    {tickValues
                        .slice()
                        .reverse()
                        .map((tick, idx) => {
                            const x = padLeft + (tick / maxValue) * plotWidth;
                            return (
                                <g key={idx}>
                                    {showGrid && (
                                        <line
                                            x1={x}
                                            y1={padTop}
                                            x2={x}
                                            y2={padTop + plotHeight}
                                            strokeDasharray="4 4"
                                            className="stroke-gray-200 dark:stroke-neutral-800"
                                            strokeWidth={1}
                                        />
                                    )}
                                    <text
                                        x={x}
                                        y={padTop + plotHeight + 20}
                                        textAnchor="middle"
                                        className="fill-gray-400 dark:fill-neutral-500 text-[11px]"
                                    >
                                        {valueFormatter(tick)}
                                    </text>
                                </g>
                            );
                        })}

                    {/* Horizontal Bars & Y-Axis Labels */}
                    {labels.map((label, catIdx) => {
                        const rowTop = padTop + catIdx * rowHeight;
                        const centerY = rowTop + rowHeight / 2;
                        const totalBarsHeight =
                            visibleSeries.length * barHeight +
                            Math.max(0, visibleSeries.length - 1) * 3;
                        const startY = centerY - totalBarsHeight / 2;

                        return (
                            <g
                                key={catIdx}
                                onMouseEnter={() => {
                                    setHoveredIndex(catIdx);
                                    setTooltip({
                                        xPercent: 55,
                                        yPercent: ((centerY / svgHeight) * 100),
                                        title: label,
                                        items: visibleSeries.map((s) => ({
                                            name: s.name,
                                            value: valueFormatter(s.data[catIdx] ?? 0),
                                            dotClass: s.token.dot,
                                        })),
                                    });
                                }}
                                className="cursor-pointer"
                            >
                                <rect
                                    x={padLeft}
                                    y={rowTop}
                                    width={plotWidth}
                                    height={rowHeight}
                                    fill="transparent"
                                />

                                <text
                                    x={padLeft - 10}
                                    y={centerY + 4}
                                    textAnchor="end"
                                    className="fill-gray-600 dark:fill-neutral-400 text-[11px] font-medium"
                                >
                                    {label}
                                </text>

                                {visibleSeries.map((s, sIdx) => {
                                    const val = Math.max(0, s.data[catIdx] ?? 0);
                                    const w = (val / maxValue) * plotWidth;
                                    const y = startY + sIdx * (barHeight + 3);
                                    const isDimmed = hoveredIndex !== null && hoveredIndex !== catIdx;

                                    return (
                                        <rect
                                            key={s.originalIndex}
                                            x={padLeft}
                                            y={y}
                                            width={Math.max(w, 2)}
                                            height={barHeight}
                                            rx={4}
                                            fill={s.token.hex}
                                            className={cn(
                                                "transition-opacity duration-200",
                                                isDimmed ? "opacity-40" : "opacity-100"
                                            )}
                                        />
                                    );
                                })}
                            </g>
                        );
                    })}
                </svg>
            );
        }

        // --- VERTICAL BAR / LINE / AREA ---
        const slotWidth = plotWidth / categoryCount;
        const groupWidth = Math.min(slotWidth * 0.65, 56);
        const singleBarWidth =
            visibleSeries.length > 0
                ? Math.max(6, groupWidth / visibleSeries.length - 3)
                : 16;

        return (
            <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-auto overflow-visible"
                role="img"
                aria-label={typeof title === "string" ? title : "Chart"}
                onMouseLeave={() => {
                    setHoveredIndex(null);
                    setTooltip(null);
                }}
            >
                <defs>
                    {visibleSeries.map((s) => (
                        <linearGradient
                            key={s.originalIndex}
                            id={`alope-area-${chartId}-${s.originalIndex}`}
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop offset="0%" stopColor={s.token.hex} stopOpacity="0.28" />
                            <stop offset="100%" stopColor={s.token.hex} stopOpacity="0.0" />
                        </linearGradient>
                    ))}
                </defs>

                {/* Horizontal Grid Lines & Y-Axis Ticks */}
                {tickValues.map((tick, idx) => {
                    const y = padTop + (idx / gridSteps) * plotHeight;
                    return (
                        <g key={idx}>
                            {showGrid && (
                                <line
                                    x1={padLeft}
                                    y1={y}
                                    x2={padLeft + plotWidth}
                                    y2={y}
                                    strokeDasharray={idx === gridSteps ? undefined : "4 4"}
                                    className="stroke-gray-200 dark:stroke-neutral-800"
                                    strokeWidth={1}
                                />
                            )}
                            <text
                                x={padLeft - 10}
                                y={y + 4}
                                textAnchor="end"
                                className="fill-gray-400 dark:fill-neutral-500 text-[11px]"
                            >
                                {valueFormatter(tick)}
                            </text>
                        </g>
                    );
                })}

                {/* Hover Guideline (Line & Area) */}
                {(type === "line" || type === "area") && hoveredIndex !== null && (
                    <line
                        x1={padLeft + hoveredIndex * slotWidth + slotWidth / 2}
                        y1={padTop}
                        x2={padLeft + hoveredIndex * slotWidth + slotWidth / 2}
                        y2={padTop + plotHeight}
                        strokeDasharray="3 3"
                        className="stroke-gray-300 dark:stroke-neutral-700"
                        strokeWidth={1.5}
                    />
                )}

                {/* Bar Series */}
                {type === "bar" &&
                    labels.map((_, catIdx) => {
                        const centerX = padLeft + catIdx * slotWidth + slotWidth / 2;
                        const totalGroupW =
                            visibleSeries.length * singleBarWidth +
                            Math.max(0, visibleSeries.length - 1) * 4;
                        const startX = centerX - totalGroupW / 2;

                        return visibleSeries.map((s, sIdx) => {
                            const val = Math.max(0, s.data[catIdx] ?? 0);
                            const barH = (val / maxValue) * plotHeight;
                            const x = startX + sIdx * (singleBarWidth + 4);
                            const y = padTop + plotHeight - barH;
                            const isDimmed = hoveredIndex !== null && hoveredIndex !== catIdx;

                            return (
                                <rect
                                    key={`${catIdx}-${s.originalIndex}`}
                                    x={x}
                                    y={y}
                                    width={singleBarWidth}
                                    height={Math.max(barH, 2)}
                                    rx={4}
                                    fill={s.token.hex}
                                    className={cn(
                                        "transition-opacity duration-200 pointer-events-none",
                                        isDimmed ? "opacity-40" : "opacity-100"
                                    )}
                                />
                            );
                        });
                    })}

                {/* Line & Area Series */}
                {(type === "line" || type === "area") &&
                    visibleSeries.map((s) => {
                        const points = labels.map((_, catIdx) => {
                            const val = Math.max(0, s.data[catIdx] ?? 0);
                            return {
                                x: padLeft + catIdx * slotWidth + slotWidth / 2,
                                y: padTop + plotHeight - (val / maxValue) * plotHeight,
                            };
                        });

                        const linePath = curved
                            ? buildSmoothPath(points)
                            : buildStraightPath(points);

                        const areaPath =
                            points.length > 0
                                ? `${linePath} L ${points[points.length - 1].x} ${padTop + plotHeight
                                } L ${points[0].x} ${padTop + plotHeight} Z`
                                : "";

                        return (
                            <g key={s.originalIndex} className="pointer-events-none">
                                {type === "area" && areaPath && (
                                    <path
                                        d={areaPath}
                                        fill={`url(#alope-area-${chartId}-${s.originalIndex})`}
                                    />
                                )}

                                <path
                                    d={linePath}
                                    fill="none"
                                    stroke={s.token.hex}
                                    strokeWidth={2.5}
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />

                                {showDots &&
                                    points.map((pt, idx) => {
                                        const isActive = hoveredIndex === idx;
                                        return (
                                            <circle
                                                key={idx}
                                                cx={pt.x}
                                                cy={pt.y}
                                                r={isActive ? 5.5 : 3.5}
                                                fill={s.token.hex}
                                                strokeWidth={2}
                                                className="stroke-white dark:stroke-neutral-900 transition-all duration-150"
                                            />
                                        );
                                    })}
                            </g>
                        );
                    })}

                {/* X-Axis Labels & Invisible Interactive Hover Columns */}
                {labels.map((label, catIdx) => {
                    const slotX = padLeft + catIdx * slotWidth;
                    const centerX = slotX + slotWidth / 2;

                    return (
                        <g key={catIdx}>
                            <text
                                x={centerX}
                                y={padTop + plotHeight + 20}
                                textAnchor="middle"
                                className={cn(
                                    "text-[11px] transition-colors",
                                    hoveredIndex === catIdx
                                        ? "fill-gray-900 dark:fill-neutral-100 font-semibold"
                                        : "fill-gray-500 dark:fill-neutral-400"
                                )}
                            >
                                {label}
                            </text>

                            <rect
                                x={slotX}
                                y={padTop}
                                width={slotWidth}
                                height={plotHeight}
                                fill="transparent"
                                className="cursor-pointer"
                                onMouseEnter={() => {
                                    setHoveredIndex(catIdx);
                                    setTooltip({
                                        xPercent: Math.min(82, Math.max(18, (centerX / svgWidth) * 100)),
                                        yPercent: 10,
                                        title: label,
                                        items: visibleSeries.map((s) => ({
                                            name: s.name,
                                            value: valueFormatter(s.data[catIdx] ?? 0),
                                            dotClass: s.token.dot,
                                        })),
                                    });
                                }}
                            />
                        </g>
                    );
                })}
            </svg>
        );
    };

    return (
        <div className={cn("w-full", ChartContainerVariants[variant])}>
            {/* Header */}
            {(title || subtitle || headerAction) && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                    <div>
                        {title && (
                            <h3 className="text-base font-semibold text-gray-900 dark:text-neutral-100 leading-snug">
                                {title}
                            </h3>
                        )}
                        {subtitle && (
                            <p className="text-xs text-gray-500 dark:text-neutral-400 mt-0.5">
                                {subtitle}
                            </p>
                        )}
                    </div>
                    {headerAction && <div className="shrink-0">{headerAction}</div>}
                </div>
            )}

            {/* Chart Canvas + Floating Tooltip */}
            <div className="relative w-full">
                {isCircular ? renderCircularChart() : renderCartesianChart()}

                {tooltip && (
                    <div
                        style={{
                            left: `${tooltip.xPercent}%`,
                            top: `${tooltip.yPercent}%`,
                        }}
                        className={cn(
                            "pointer-events-none absolute z-20 -translate-x-1/2 rounded-lg border px-3 py-2 shadow-lg transition-all duration-150",
                            "bg-white/95 backdrop-blur-xs border-gray-200 text-gray-900",
                            "dark:bg-neutral-900/95 dark:border-neutral-800 dark:text-neutral-100"
                        )}
                    >
                        <p className="text-xs font-semibold mb-1 text-gray-700 dark:text-neutral-300">
                            {tooltip.title}
                        </p>
                        <div className="flex flex-col gap-1">
                            {tooltip.items.map((item, i) => (
                                <div
                                    key={i}
                                    className="flex items-center justify-between gap-4 text-xs whitespace-nowrap"
                                >
                                    <span className="flex items-center gap-1.5 text-gray-500 dark:text-neutral-400">
                                        <span className={cn("w-2 h-2 rounded-full", item.dotClass)} />
                                        {item.name}
                                    </span>
                                    <span className="font-semibold">{item.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Legend untuk Cartesian Charts */}
            {!isCircular && showLegend && resolvedSeries.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-3 mt-4 pt-3 border-t border-gray-100 dark:border-neutral-800/80">
                    {resolvedSeries.map((s, idx) => {
                        const isHidden = hiddenIndices.includes(idx);
                        return (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => toggleVisibility(idx)}
                                className={cn(
                                    "inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer",
                                    "text-gray-700 hover:bg-gray-100 dark:text-neutral-300 dark:hover:bg-neutral-800",
                                    isHidden && "opacity-40 line-through"
                                )}
                            >
                                <span className={cn("w-2.5 h-2.5 rounded-full", s.token.dot)} />
                                <span>{s.name}</span>
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
};