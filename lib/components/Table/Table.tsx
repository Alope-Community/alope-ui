import React from "react";
import { cn } from "clsx-for-tailwind";
import { CheckboxInput } from "../CheckboxInput/CheckboxInput";

export type Column<T> = {
    header: string;
    accessor: keyof T;
    render?: (value: T[keyof T], row: T) => React.ReactNode;
};

const TableSize = {
    sm: "text-xs py-2 px-3",
    md: "text-sm py-3 px-4",
    lg: "text-base py-3.5 px-5",
};

export type TableType<T> = {
    columns: Column<T>[];
    data: T[];
    striped?: boolean;
    hoverable?: boolean;
    customEmptyData?: React.ReactNode;
    size?: keyof typeof TableSize;
    caption?: string;
    captionPosition?: "top" | "bottom";
    stickyHeader?: boolean;
    selectable?: boolean;
    onSelectionChange?: (selected: T[]) => void;
    selectedRows?: T[];
};

export function Table<T extends { id: string | number }>({
    columns,
    data,
    striped = false,
    hoverable = true,
    customEmptyData,
    size = "md",
    caption,
    captionPosition = "bottom",
    stickyHeader = false,
    selectable = false,
    onSelectionChange,
    selectedRows = [],
}: TableType<T>) {
    const tableSizeClass = TableSize[size];

    const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.checked) {
            onSelectionChange?.(data);
        } else {
            onSelectionChange?.([]);
        }
    };

    const handleSelectRow = (row: T) => {
        const isSelected = selectedRows.some((r) => r.id === row.id);
        if (isSelected) {
            onSelectionChange?.(selectedRows.filter((r) => r.id !== row.id));
        } else {
            onSelectionChange?.([...selectedRows, row]);
        }
    };

    const isAllSelected = data.length > 0 && selectedRows.length === data.length;
    const isIndeterminate = selectedRows.length > 0 && selectedRows.length < data.length;

    return (
        <div className="w-full">
            {caption && captionPosition === "top" && (
                <p className="text-center text-sm font-medium mb-2 text-gray-600 dark:text-neutral-400">
                    {caption}
                </p>
            )}

            <div
                className={cn(
                    "overflow-x-auto w-full rounded-lg border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900",
                    stickyHeader && "max-h-[400px] overflow-y-auto"
                )}
            >
                <table className="min-w-full border-collapse text-left">
                    <thead className="bg-gray-50 dark:bg-neutral-800 text-gray-700 dark:text-neutral-200">
                        <tr>
                            {selectable && (
                                <th
                                    className={cn(
                                        "w-12 font-semibold border-b border-gray-200 dark:border-neutral-800",
                                        tableSizeClass,
                                        stickyHeader && "sticky top-0 bg-gray-50 dark:bg-neutral-800 z-10"
                                    )}
                                >
                                    <CheckboxInput
                                        checked={isAllSelected}
                                        indeterminate={isIndeterminate}
                                        onChange={handleSelectAll}
                                    />
                                </th>
                            )}
                            {columns.map((col, idx) => (
                                <th
                                    key={idx}
                                    className={cn(
                                        "font-semibold whitespace-nowrap border-b border-gray-200 dark:border-neutral-800",
                                        tableSizeClass,
                                        stickyHeader && "sticky top-0 bg-gray-50 dark:bg-neutral-800 z-10"
                                    )}
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-200 dark:divide-neutral-800 text-gray-700 dark:text-neutral-300">
                        {data.length > 0 ? (
                            data.map((row, rIdx) => {
                                const isRowSelected = selectable && selectedRows.some((r) => r.id === row.id);
                                return (
                                    <tr
                                        key={row.id ?? rIdx}
                                        className={cn(
                                            "transition-colors",
                                            striped && rIdx % 2 !== 0 && "bg-gray-50/70 dark:bg-neutral-800/40",
                                            hoverable && "hover:bg-gray-100/80 dark:hover:bg-neutral-800/70",
                                            isRowSelected && "bg-primary/10 dark:bg-primary/20"
                                        )}
                                    >
                                        {selectable && (
                                            <td className={cn(tableSizeClass)}>
                                                <CheckboxInput
                                                    checked={isRowSelected}
                                                    onChange={() => handleSelectRow(row)}
                                                />
                                            </td>
                                        )}
                                        {columns.map((col, cIdx) => (
                                            <td key={cIdx} className={cn(tableSizeClass)}>
                                                {col.render
                                                    ? col.render(row[col.accessor], row)
                                                    : row[col.accessor] != null
                                                        ? String(row[col.accessor])
                                                        : "-"}
                                            </td>
                                        ))}
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td
                                    colSpan={columns.length + (selectable ? 1 : 0)}
                                    className={cn(
                                        "py-8 text-center text-gray-500 dark:text-neutral-400",
                                        tableSizeClass
                                    )}
                                >
                                    {customEmptyData ?? "Tidak ada data."}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {caption && captionPosition === "bottom" && (
                <p className="text-center text-sm font-medium mt-2 text-gray-600 dark:text-neutral-400">
                    {caption}
                </p>
            )}
        </div>
    );
}