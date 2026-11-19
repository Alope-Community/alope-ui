import { cn } from "clsx-for-tailwind";
import React, { useEffect, useId } from "react";

const OffcanvasWidthVariants = {
  sm: "w-3/4 md:w-64",
  md: "w-3/4 md:w-80",
  lg: "w-3/4 md:w-[40rem]",
} as const;

export type OffcanvasProps = {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  position?: "left" | "right";
  width?: keyof typeof OffcanvasWidthVariants;
  overlayClose?: boolean;
  showCloseButton?: boolean;
};

export const Offcanvas: React.FC<OffcanvasProps> = ({
  isOpen,
  onClose,
  title,
  children,
  position = "right",
  width = "md",
  overlayClose = true,
  showCloseButton = true,
}) => {
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, onClose]);

  const positionClasses =
    position === "right"
      ? "right-0 border-l border-gray-200 dark:border-neutral-800"
      : "left-0 border-r border-gray-200 dark:border-neutral-800";

  const animationClasses = isOpen
    ? "translate-x-0"
    : position === "right"
      ? "translate-x-full"
      : "-translate-x-full";

  return (
    <>
      {/* Backdrop / Overlay */}
      <div
        onClick={overlayClose ? onClose : undefined}
        aria-hidden="true"
        className={cn(
          "fixed inset-0 z-40 bg-black/50 backdrop-blur-xs transition-opacity duration-300",
          isOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        )}
      />

      {/* Drawer Panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-hidden={!isOpen}
        aria-labelledby={title ? titleId : undefined}
        className={cn(
          "fixed top-0 z-50 flex flex-col h-full bg-white dark:bg-neutral-900 shadow-2xl transform transition-transform duration-300 ease-in-out",
          OffcanvasWidthVariants[width],
          positionClasses,
          animationClasses
        )}
      >
        {(title || showCloseButton) && (
          <div className="flex items-center justify-between gap-4 shrink-0 px-5 py-4 border-b border-gray-200 dark:border-neutral-800">
            {title && (
              <h5
                id={titleId}
                className="text-lg font-semibold text-gray-900 dark:text-neutral-100 leading-snug"
              >
                {title}
              </h5>
            )}
            {showCloseButton && (
              <button
                type="button"
                onClick={onClose}
                className="ml-auto -mr-1.5 p-1.5 rounded-lg text-gray-500 hover:text-gray-800 hover:bg-gray-100 dark:text-neutral-400 dark:hover:text-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                aria-label="Close offcanvas"
              >
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                >
                  <path
                    d="M6 18L18 6M6 6l12 12"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
          </div>
        )}

        <div className="flex-1 p-5 overflow-y-auto text-gray-700 dark:text-neutral-300">
          {children}
        </div>
      </aside>
    </>
  );
};