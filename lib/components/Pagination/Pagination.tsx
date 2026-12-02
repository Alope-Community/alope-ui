import React from "react";
import { cn } from "clsx-for-tailwind";

const PaginationSizes = {
    sm: "px-3 py-1.5 text-xs font-medium rounded-lg",
    md: "px-3.5 py-2 text-sm font-medium rounded-lg",
    lg: "px-4.5 py-2.5 text-base font-medium rounded-lg",
} as const;

export type PaginationProps = {
    currentPage: number;
    format?: "none" | "long";
    count?: number;
    pageSize?: number;
    simplified?: boolean;
    asLink?: boolean;
    getPageHref?: (page: number) => string;
    // ❗ Deprecated, prefer count + pageSize
    totalPages?: number;
    onPageChange: (page: number) => void;
    siblingCount?: number;
    prevIcon?: React.ReactNode;
    nextIcon?: React.ReactNode;
    size?: keyof typeof PaginationSizes;
};

export const Pagination: React.FC<PaginationProps> = ({
    currentPage,
    simplified = false,
    format = "none",
    count,
    pageSize,
    asLink = false,
    getPageHref,
    totalPages: customTotalPages,
    onPageChange,
    siblingCount = 1,
    prevIcon,
    nextIcon,
    size = "md",
}) => {
    if (
        // process.env.NODE_ENV !== "production" &&
        count !== undefined &&
        pageSize !== undefined &&
        customTotalPages !== undefined &&
        Math.ceil(count / pageSize) !== customTotalPages
    ) {
        console.warn(
            '[Pagination] Both "count/pageSize" and "totalPages" props are provided, but are inconsistent. "totalPages" will be ignored in favor of count/pageSize.'
        );
    }

    const totalPages =
        count !== undefined && pageSize !== undefined && pageSize > 0
            ? Math.ceil(count / pageSize)
            : (customTotalPages ?? 1);

    if (totalPages <= 1) return null;

    const DOTS = "...";

    const createPageRange = (): (number | string)[] => {
        const totalPageNumbers = siblingCount * 2 + 5;

        if (totalPageNumbers >= totalPages) {
            return Array.from({ length: totalPages }, (_, i) => i + 1);
        }

        const leftSiblingIndex = Math.max(currentPage - siblingCount, 1);
        const rightSiblingIndex = Math.min(currentPage + siblingCount, totalPages);

        const shouldShowLeftDots = leftSiblingIndex > 2;
        const shouldShowRightDots = rightSiblingIndex < totalPages - 1;

        const firstPageIndex = 1;
        const lastPageIndex = totalPages;

        if (!shouldShowLeftDots && shouldShowRightDots) {
            const leftItemCount = 3 + 2 * siblingCount;
            const leftRange = Array.from({ length: leftItemCount }, (_, i) => i + 1);
            return [...leftRange, DOTS, totalPages];
        }

        if (shouldShowLeftDots && !shouldShowRightDots) {
            const rightItemCount = 3 + 2 * siblingCount;
            const rightRange = Array.from(
                { length: rightItemCount },
                (_, i) => totalPages - rightItemCount + 1 + i
            );
            return [firstPageIndex, DOTS, ...rightRange];
        }

        if (shouldShowLeftDots && shouldShowRightDots) {
            const middleRange = Array.from(
                { length: rightSiblingIndex - leftSiblingIndex + 1 },
                (_, i) => leftSiblingIndex + i
            );
            return [firstPageIndex, DOTS, ...middleRange, DOTS, lastPageIndex];
        }

        return Array.from({ length: totalPages }, (_, i) => i + 1);
    };

    const goToPage = (page: number) => {
        const newPage = Math.max(1, Math.min(page, totalPages));
        if (newPage !== currentPage) {
            onPageChange(newPage);
        }
    };

    const paginationRange = createPageRange();
    const sizeClass = PaginationSizes[size];
    const getHref = (page: number) => getPageHref?.(page) ?? `?page=${page}`;

    const baseButtonClass = cn(
        "inline-flex items-center justify-center border transition-colors select-none",
        "bg-white border-gray-200 text-gray-700 hover:bg-gray-100 hover:text-gray-900",
        "dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100",
        sizeClass
    );

    const renderNavButton = (direction: "prev" | "next") => {
        const isPrev = direction === "prev";
        const isDisabled = isPrev ? currentPage <= 1 : currentPage >= totalPages;
        const targetPage = isPrev ? currentPage - 1 : currentPage + 1;
        const label = isPrev ? "Previous page" : "Next page";
        const icon = isPrev ? (prevIcon ?? "‹") : (nextIcon ?? "›");

        const navClass = cn(
            baseButtonClass,
            isDisabled ? "opacity-50 pointer-events-none cursor-not-allowed" : "cursor-pointer"
        );

        if (asLink) {
            return (
                <a
                    aria-label={label}
                    aria-disabled={isDisabled}
                    className={navClass}
                    href={!isDisabled ? getHref(targetPage) : undefined}
                    onClick={(e) => {
                        e.preventDefault();
                        if (!isDisabled) goToPage(targetPage);
                    }}
                >
                    {icon}
                </a>
            );
        }

        return (
            <button
                type="button"
                aria-label={label}
                className={navClass}
                onClick={() => goToPage(targetPage)}
                disabled={isDisabled}
            >
                {icon}
            </button>
        );
    };

    const renderPageInfo = () => {
        if (format === "long" && pageSize && count) {
            const start = (currentPage - 1) * pageSize + 1;
            const end = Math.min(currentPage * pageSize, count);
            return (
                <p className="text-sm text-gray-600 dark:text-neutral-400">
                    Showing <span className="font-medium text-gray-900 dark:text-neutral-100">{start}</span> -{" "}
                    <span className="font-medium text-gray-900 dark:text-neutral-100">{end}</span> of{" "}
                    <span className="font-medium text-gray-900 dark:text-neutral-100">{count}</span>
                </p>
            );
        }

        if (format === "none") {
            return (
                <p className="text-sm text-gray-600 dark:text-neutral-400">
                    <span className="font-medium text-gray-900 dark:text-neutral-100">{currentPage}</span> of{" "}
                    <span className="font-medium text-gray-900 dark:text-neutral-100">{totalPages}</span>
                </p>
            );
        }

        return null;
    };

    if (simplified) {
        return (
            <nav aria-label="Pagination" className="inline-flex items-center gap-3">
                {renderNavButton("prev")}
                {renderPageInfo()}
                {renderNavButton("next")}
            </nav>
        );
    }

    return (
        <nav aria-label="Pagination" className="inline-flex flex-wrap items-center gap-1.5">
            {renderNavButton("prev")}

            {paginationRange.map((page, idx) => {
                if (page === DOTS) {
                    return (
                        <span
                            key={`dots-${idx}`}
                            className={cn("inline-flex items-center justify-center text-gray-400 dark:text-neutral-500 select-none", sizeClass)}
                        >
                            {DOTS}
                        </span>
                    );
                }

                const pageNumber = Number(page);
                const isActive = pageNumber === currentPage;

                const pageClass = cn(
                    "inline-flex items-center justify-center border transition-colors select-none",
                    sizeClass,
                    isActive
                        ? "bg-primary border-primary text-white dark:bg-primary-dark dark:border-primary-dark pointer-events-none"
                        : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100 cursor-pointer"
                );

                if (asLink) {
                    return (
                        <a
                            key={pageNumber}
                            aria-current={isActive ? "page" : undefined}
                            className={pageClass}
                            href={getHref(pageNumber)}
                            onClick={(e) => {
                                e.preventDefault();
                                goToPage(pageNumber);
                            }}
                        >
                            {pageNumber}
                        </a>
                    );
                }

                return (
                    <button
                        key={pageNumber}
                        type="button"
                        aria-current={isActive ? "page" : undefined}
                        className={pageClass}
                        onClick={() => goToPage(pageNumber)}
                    >
                        {pageNumber}
                    </button>
                );
            })}

            {renderNavButton("next")}
        </nav>
    );
};