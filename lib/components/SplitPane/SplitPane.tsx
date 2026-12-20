import { cn } from "clsx-for-tailwind";
import React, {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const SplitPaneColors = {
  neutral: {
    line: "hover:bg-gray-400 dark:hover:bg-neutral-600 focus-visible:bg-gray-500 dark:focus-visible:bg-neutral-500",
    activeLine: "bg-gray-500 dark:bg-neutral-500",
    grip: "group-hover:border-gray-400 dark:group-hover:border-neutral-600",
    activeGrip: "border-gray-500 dark:border-neutral-500",
  },
  primary: {
    line: "hover:bg-primary dark:hover:bg-primary-dark focus-visible:bg-primary dark:focus-visible:bg-primary-dark",
    activeLine: "bg-primary dark:bg-primary-dark",
    grip: "group-hover:border-primary dark:group-hover:border-primary-dark",
    activeGrip: "border-primary dark:border-primary-dark",
  },
  secondary: {
    line: "hover:bg-secondary dark:hover:bg-secondary-dark focus-visible:bg-secondary dark:focus-visible:bg-secondary-dark",
    activeLine: "bg-secondary dark:bg-secondary-dark",
    grip: "group-hover:border-secondary dark:group-hover:border-secondary-dark",
    activeGrip: "border-secondary dark:border-secondary-dark",
  },
  success: {
    line: "hover:bg-success dark:hover:bg-success-dark focus-visible:bg-success dark:focus-visible:bg-success-dark",
    activeLine: "bg-success dark:bg-success-dark",
    grip: "group-hover:border-success dark:group-hover:border-success-dark",
    activeGrip: "border-success dark:border-success-dark",
  },
  warning: {
    line: "hover:bg-warning dark:hover:bg-warning-dark focus-visible:bg-warning dark:focus-visible:bg-warning-dark",
    activeLine: "bg-warning dark:bg-warning-dark",
    grip: "group-hover:border-warning dark:group-hover:border-warning-dark",
    activeGrip: "border-warning dark:border-warning-dark",
  },
  error: {
    line: "hover:bg-error dark:hover:bg-error-dark focus-visible:bg-error dark:focus-visible:bg-error-dark",
    activeLine: "bg-error dark:bg-error-dark",
    grip: "group-hover:border-error dark:group-hover:border-error-dark",
    activeGrip: "border-error dark:border-error-dark",
  },
  info: {
    line: "hover:bg-info dark:hover:bg-info-dark focus-visible:bg-info dark:focus-visible:bg-info-dark",
    activeLine: "bg-info dark:bg-info-dark",
    grip: "group-hover:border-info dark:group-hover:border-info-dark",
    activeGrip: "border-info dark:border-info-dark",
  },
} as const;

export type SplitPaneDirection = "horizontal" | "vertical";
export type SplitPaneVariant = "line" | "handle";
export type SplitPaneColor = keyof typeof SplitPaneColors;

export type SplitPanePanelProps = {
  children: ReactNode;
  defaultSize?: number; // dalam persen (0 - 100)
  minSize?: number; // dalam persen (default: 10)
  maxSize?: number; // dalam persen (default: 90)
};

export type SplitPaneProps = {
  direction?: SplitPaneDirection;
  variant?: SplitPaneVariant;
  color?: SplitPaneColor;
  bordered?: boolean;
  disabled?: boolean;
  onResize?: (sizes: number[]) => void;
  children: ReactNode;
};

const SplitPanePanel: React.FC<SplitPanePanelProps> = ({ children }) => {
  return <>{children}</>;
};

SplitPanePanel.displayName = "SplitPanePanel";

function computeInitialSizes(
  panels: React.ReactElement<SplitPanePanelProps>[]
): number[] {
  const count = panels.length;
  if (count === 0) return [];

  let definedTotal = 0;
  let undefinedCount = 0;

  panels.forEach((panel) => {
    if (typeof panel.props.defaultSize === "number") {
      definedTotal += panel.props.defaultSize;
    } else {
      undefinedCount += 1;
    }
  });

  const remaining = Math.max(0, 100 - definedTotal);
  const fallbackSize = undefinedCount > 0 ? remaining / undefinedCount : 0;

  const rawSizes = panels.map((panel) =>
    typeof panel.props.defaultSize === "number"
      ? panel.props.defaultSize
      : fallbackSize
  );

  const sum = rawSizes.reduce((acc, v) => acc + v, 0);
  if (sum <= 0) {
    return Array.from({ length: count }, () => 100 / count);
  }

  return rawSizes.map((s) => (s / sum) * 100);
}

export const SplitPane: React.FC<SplitPaneProps> & {
  Panel: React.FC<SplitPanePanelProps>;
} = ({
  direction = "horizontal",
  variant = "handle",
  color = "neutral",
  bordered = true,
  disabled = false,
  onResize,
  children,
}) => {
  const panels = Children.toArray(children).filter(
    (child): child is React.ReactElement<SplitPanePanelProps> =>
      isValidElement(child) && child.type === SplitPanePanel
  );

  const [sizes, setSizes] = useState<number[]>(() =>
    computeInitialSizes(panels)
  );
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    handleIndex: number;
    startCoord: number;
    startSizes: number[];
    containerSize: number;
  } | null>(null);

  useEffect(() => {
    if (panels.length !== sizes.length) {
      setSizes(computeInitialSizes(panels));
    }
  }, [panels.length]);

  const applyDeltaPercent = useCallback(
    (handleIndex: number, baseSizes: number[], deltaPercent: number) => {
      const leftPanel = panels[handleIndex]?.props;
      const rightPanel = panels[handleIndex + 1]?.props;
      if (!leftPanel || !rightPanel) return baseSizes;

      const minLeft = leftPanel.minSize ?? 10;
      const maxLeft = leftPanel.maxSize ?? 90;
      const minRight = rightPanel.minSize ?? 10;
      const maxRight = rightPanel.maxSize ?? 90;

      const pairTotal = baseSizes[handleIndex] + baseSizes[handleIndex + 1];

      const effectiveMinLeft = Math.max(minLeft, pairTotal - maxRight);
      const effectiveMaxLeft = Math.min(maxLeft, pairTotal - minRight);

      if (effectiveMinLeft > effectiveMaxLeft) return baseSizes;

      const nextLeft = Math.min(
        effectiveMaxLeft,
        Math.max(effectiveMinLeft, baseSizes[handleIndex] + deltaPercent)
      );
      const nextRight = pairTotal - nextLeft;

      const nextSizes = [...baseSizes];
      nextSizes[handleIndex] = Number(nextLeft.toFixed(2));
      nextSizes[handleIndex + 1] = Number(nextRight.toFixed(2));

      return nextSizes;
    },
    [panels]
  );

  const handlePointerDown = (
    e: React.PointerEvent<HTMLDivElement>,
    handleIndex: number
  ) => {
    if (disabled || !containerRef.current) return;

    e.preventDefault();
    const rect = containerRef.current.getBoundingClientRect();
    const containerSize =
      direction === "horizontal" ? rect.width : rect.height;
    if (containerSize <= 0) return;

    dragStateRef.current = {
      handleIndex,
      startCoord: direction === "horizontal" ? e.clientX : e.clientY,
      startSizes: [...sizes],
      containerSize,
    };

    setActiveIndex(handleIndex);
    document.body.style.userSelect = "none";
    document.body.style.cursor =
      direction === "horizontal" ? "col-resize" : "row-resize";
  };

  useEffect(() => {
    if (activeIndex === null) return;

    const handlePointerMove = (e: PointerEvent) => {
      const drag = dragStateRef.current;
      if (!drag) return;

      const currentCoord =
        direction === "horizontal" ? e.clientX : e.clientY;
      const deltaPx = currentCoord - drag.startCoord;
      const deltaPercent = (deltaPx / drag.containerSize) * 100;

      const updated = applyDeltaPercent(
        drag.handleIndex,
        drag.startSizes,
        deltaPercent
      );
      setSizes(updated);
      onResize?.(updated);
    };

    const handlePointerUp = () => {
      dragStateRef.current = null;
      setActiveIndex(null);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.body.style.userSelect = "";
      document.body.style.cursor = "";
    };
  }, [activeIndex, direction, applyDeltaPercent, onResize]);

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLDivElement>,
    handleIndex: number
  ) => {
    if (disabled) return;

    const step = e.shiftKey ? 10 : 2;
    const isHorizontal = direction === "horizontal";

    let delta = 0;
    if ((isHorizontal && e.key === "ArrowLeft") || (!isHorizontal && e.key === "ArrowUp")) {
      delta = -step;
    } else if (
      (isHorizontal && e.key === "ArrowRight") ||
      (!isHorizontal && e.key === "ArrowDown")
    ) {
      delta = step;
    } else if (e.key === "Home") {
      delta = -100;
    } else if (e.key === "End") {
      delta = 100;
    } else {
      return;
    }

    e.preventDefault();
    const updated = applyDeltaPercent(handleIndex, sizes, delta);
    setSizes(updated);
    onResize?.(updated);
  };

  const handleDoubleClick = () => {
    if (disabled) return;
    const resetSizes = computeInitialSizes(panels);
    setSizes(resetSizes);
    onResize?.(resetSizes);
  };

  const isHorizontal = direction === "horizontal";
  const colorClasses = SplitPaneColors[color];

  return (
    <div
      ref={containerRef}
      className={cn(
        "flex w-full h-full overflow-hidden rounded-lg",
        "bg-white text-gray-900 dark:bg-neutral-900 dark:text-neutral-100",
        bordered && "border border-gray-200 dark:border-neutral-800",
        isHorizontal ? "flex-row" : "flex-col"
      )}
    >
      {panels.map((panel, index) => {
        const panelSize = sizes[index] ?? 100 / panels.length;
        const isLast = index === panels.length - 1;
        const isDragging = activeIndex === index;

        return (
          <React.Fragment key={index}>
            <div
              style={{
                flexBasis: `${panelSize}%`,
                flexGrow: 0,
                flexShrink: 0,
              }}
              className="min-w-0 min-h-0 overflow-auto"
            >
              {panel}
            </div>

            {!isLast && (
              <div
                role="separator"
                tabIndex={disabled ? -1 : 0}
                aria-orientation={isHorizontal ? "vertical" : "horizontal"}
                aria-valuemin={panel.props.minSize ?? 10}
                aria-valuemax={panel.props.maxSize ?? 90}
                aria-valuenow={Math.round(panelSize)}
                aria-disabled={disabled}
                onPointerDown={(e) => handlePointerDown(e, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                onDoubleClick={handleDoubleClick}
                className={cn(
                  "group relative flex items-center justify-center shrink-0 select-none focus:outline-none transition-colors",
                  isHorizontal ? "w-px cursor-col-resize" : "h-px cursor-row-resize",
                  disabled && "cursor-default pointer-events-none opacity-50",
                  "bg-gray-200 dark:bg-neutral-800",
                  !disabled && colorClasses.line,
                  isDragging && colorClasses.activeLine
                )}
              >
                {/* Area klik (hit-target) diperluas tanpa memakan ruang layout */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute z-10",
                    isHorizontal ? "inset-y-0 -left-1.5 -right-1.5" : "inset-x-0 -top-1.5 -bottom-1.5"
                  )}
                />

                {variant === "handle" && (
                  <div
                    aria-hidden="true"
                    className={cn(
                      "relative z-20 flex items-center justify-center rounded-sm border shadow-xs transition-colors",
                      "bg-white border-gray-200 dark:bg-neutral-900 dark:border-neutral-700",
                      isHorizontal ? "w-3 h-7 flex-col gap-0.5" : "h-3 w-7 flex-row gap-0.5",
                      !disabled && colorClasses.grip,
                      isDragging && colorClasses.activeGrip
                    )}
                  >
                    <span className="w-0.5 h-0.5 rounded-full bg-gray-400 dark:bg-neutral-500" />
                    <span className="w-0.5 h-0.5 rounded-full bg-gray-400 dark:bg-neutral-500" />
                    <span className="w-0.5 h-0.5 rounded-full bg-gray-400 dark:bg-neutral-500" />
                  </div>
                )}
              </div>
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};

SplitPane.Panel = SplitPanePanel;