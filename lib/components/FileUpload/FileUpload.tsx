import React, { useEffect, useRef, useState } from 'react';
import { cn } from 'clsx-for-tailwind';

export type FileUploadMode = 'dropzone' | 'textinput';

export type FileUploadProps = {
    label?: string;
    acceptedFiles?: string;
    maxFiles?: number;
    helperText?: string;
    inputLabel?: string;
    maxKiloByte?: number;
    mediaCapture?: 'user' | 'environment';
    mode?: FileUploadMode;
    clearable?: boolean;
    disabled?: boolean;
    onFilesChange: (files: File[]) => void;
};

type FilePreviewItem = {
    file: File;
    previewUrl: string | null;
};

function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const FileUpload: React.FC<FileUploadProps> = ({
    label,
    acceptedFiles = 'image/*',
    maxFiles = 1,
    inputLabel,
    maxKiloByte = 2048,
    helperText,
    mediaCapture,
    mode = 'dropzone',
    clearable = true,
    disabled = false,
    onFilesChange,
}) => {
    const [items, setItems] = useState<FilePreviewItem[]>([]);
    const [errorMessage, setErrorMessage] = useState('');
    const [isDragActive, setIsDragActive] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        return () => {
            items.forEach((item) => {
                if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
            });
        };
    }, [items]);

    const resetNativeInput = () => {
        if (inputRef.current) {
            inputRef.current.value = '';
        }
    };

    const isFileAccepted = (file: File, accepted: string): boolean => {
        if (!accepted || accepted.trim() === '*') return true;
        const acceptedList = accepted.split(',').map((type) => type.trim());

        return acceptedList.some((type) => {
            if (type === '') return false;
            if (type === file.type) return true;
            if (type.endsWith('/*')) {
                const baseType = type.split('/')[0];
                return file.type.startsWith(baseType + '/');
            }
            if (type.startsWith('.')) {
                return file.name.toLowerCase().endsWith(type.toLowerCase());
            }
            return false;
        });
    };

    const validateIncomingFiles = (incomingFiles: File[]): File[] => {
        const maxByte = maxKiloByte * 1024;

        const tooLarge = incomingFiles.find((f) => f.size > maxByte);
        if (tooLarge) {
            setErrorMessage(
                `File "${tooLarge.name}" exceeds size limit of ${(maxKiloByte / 1024).toFixed(2)} MB.`
            );
            resetNativeInput();
            return [];
        }

        const invalidType = incomingFiles.find((f) => !isFileAccepted(f, acceptedFiles));
        if (invalidType) {
            setErrorMessage(`File type "${invalidType.type || invalidType.name}" is not accepted.`);
            resetNativeInput();
            return [];
        }

        if (maxFiles > 1 && items.length + incomingFiles.length > maxFiles) {
            setErrorMessage(`You can only upload up to ${maxFiles} files.`);
            resetNativeInput();
            return [];
        }

        return incomingFiles;
    };

    const processFiles = (incomingFiles: File[]) => {
        if (disabled || incomingFiles.length === 0) return;

        const validFiles = validateIncomingFiles(incomingFiles);
        if (!validFiles.length) return;

        const mappedNewItems: FilePreviewItem[] = validFiles.map((file) => ({
            file,
            previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
        }));

        const nextItems =
            maxFiles === 1
                ? mappedNewItems.slice(0, 1)
                : [...items, ...mappedNewItems].slice(0, maxFiles);

        setItems(nextItems);
        onFilesChange(nextItems.map((i) => i.file));
        setErrorMessage('');
        resetNativeInput();
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const newFiles = event.target.files ? Array.from(event.target.files) : [];
        processFiles(newFiles);
    };

    const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        if (!disabled && !isDragActive) {
            setIsDragActive(true);
        }
    };

    const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        if (event.currentTarget.contains(event.relatedTarget as Node)) return;
        setIsDragActive(false);
    };

    const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
        event.preventDefault();
        setIsDragActive(false);
        if (disabled) return;

        const droppedFiles = Array.from(event.dataTransfer.files);
        processFiles(droppedFiles);
    };

    const handleClear = (event: React.MouseEvent<HTMLButtonElement>, index: number) => {
        event.stopPropagation();
        if (disabled) return;

        const targetItem = items[index];
        if (targetItem?.previewUrl) {
            URL.revokeObjectURL(targetItem.previewUrl);
        }

        const restItems = items.filter((_, i) => i !== index);
        setItems(restItems);
        onFilesChange(restItems.map((i) => i.file));

        if (restItems.length === 0) {
            resetNativeInput();
        }
    };

    const handleTriggerClick = () => {
        if (!disabled && inputRef.current) {
            inputRef.current.click();
        }
    };

    const renderPreview = () => (
        <div className="flex flex-wrap gap-3 w-full">
            {items.map(({ file, previewUrl }, index) => (
                <div
                    key={`${file.name}-${file.lastModified}-${index}`}
                    onClick={(e) => e.stopPropagation()}
                    className="relative group w-44 overflow-hidden rounded-lg border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-xs cursor-default"
                >
                    <div className="flex items-center justify-center w-full h-36 bg-gray-50 dark:bg-neutral-950 overflow-hidden">
                        {previewUrl ? (
                            <img
                                src={previewUrl}
                                alt={file.name}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="flex flex-col items-center gap-1.5 px-3 text-center text-gray-400 dark:text-neutral-500">
                                <svg
                                    className="w-8 h-8"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"
                                    />
                                    <polyline points="14 2 14 8 20 8" />
                                </svg>
                                <span className="text-[11px] font-medium">No preview</span>
                            </div>
                        )}
                    </div>

                    <div className="p-2.5 border-t border-gray-100 dark:border-neutral-800 text-left">
                        <p
                            title={file.name}
                            className="text-xs font-medium text-gray-800 dark:text-neutral-200 truncate"
                        >
                            {file.name}
                        </p>
                        <p className="text-[11px] text-gray-400 dark:text-neutral-500 mt-0.5">
                            {formatFileSize(file.size)}
                        </p>
                    </div>

                    {clearable && !disabled && (
                        <button
                            type="button"
                            aria-label={`Remove ${file.name}`}
                            onClick={(event) => handleClear(event, index)}
                            className="absolute top-2 right-2 inline-flex items-center justify-center w-6 h-6 rounded-md bg-error dark:bg-error-dark text-white shadow-sm hover:opacity-90 transition-opacity cursor-pointer"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.2"
                                className="w-3.5 h-3.5"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    )}
                </div>
            ))}
        </div>
    );

    return (
        <div className="w-full">
            {label && (
                <label className="block text-sm font-medium mb-1.5 text-gray-900 dark:text-neutral-100">
                    {label}
                </label>
            )}

            <input
                type="file"
                ref={inputRef}
                className="hidden"
                accept={acceptedFiles}
                multiple={maxFiles > 1}
                capture={mediaCapture}
                disabled={disabled}
                onChange={handleFileChange}
            />

            {mode === 'dropzone' ? (
                <div
                    role="button"
                    tabIndex={disabled ? -1 : 0}
                    aria-disabled={disabled}
                    onDragEnter={handleDragOver}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={handleTriggerClick}
                    onKeyDown={(e) => {
                        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
                            e.preventDefault();
                            handleTriggerClick();
                        }
                    }}
                    className={cn(
                        'flex flex-col items-center justify-center gap-4 w-full border-2 border-dashed rounded-xl p-6 text-center transition-colors select-none',
                        disabled
                            ? 'opacity-50 cursor-not-allowed bg-gray-100 border-gray-200 dark:bg-neutral-900 dark:border-neutral-800'
                            : isDragActive
                                ? 'cursor-pointer border-primary bg-primary/5 dark:border-primary-dark dark:bg-primary-dark/10'
                                : 'cursor-pointer bg-white border-gray-300 hover:border-gray-400 hover:bg-gray-50/60 dark:bg-neutral-900 dark:border-neutral-800 dark:hover:border-neutral-700 dark:hover:bg-neutral-800/40'
                    )}
                >
                    {items.length > 0 ? (
                        <>
                            {renderPreview()}
                            {maxFiles > 1 && items.length < maxFiles && !disabled && (
                                <p className="text-xs font-medium text-gray-500 dark:text-neutral-400">
                                    Click or drop to add more files ({items.length}/{maxFiles})
                                </p>
                            )}
                        </>
                    ) : (
                        <div className="flex flex-col items-center gap-2 py-2">
                            <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 text-gray-600 dark:bg-neutral-800 dark:text-neutral-300">
                                <svg
                                    className="w-5 h-5"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
                                    />
                                    <polyline
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        points="17 8 12 3 7 8"
                                    />
                                    <line
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        x1="12"
                                        y1="3"
                                        x2="12"
                                        y2="15"
                                    />
                                </svg>
                            </span>
                            <p className="text-sm font-medium text-gray-700 dark:text-neutral-200">
                                Drag & drop files here, or{' '}
                                <span className="text-primary dark:text-primary-dark underline">
                                    browse
                                </span>
                            </p>
                            <p className="text-xs text-gray-400 dark:text-neutral-500">
                                Max {(maxKiloByte / 1024).toFixed(maxKiloByte % 1024 === 0 ? 0 : 1)} MB
                                {maxFiles > 1 ? ` · Up to ${maxFiles} files` : ''}
                            </p>
                        </div>
                    )}
                </div>
            ) : (
                <div className="flex flex-col items-start gap-3">
                    <button
                        type="button"
                        disabled={disabled}
                        onClick={handleTriggerClick}
                        className={cn(
                            'inline-flex items-center gap-2 px-3.5 py-2 border rounded-md shadow-xs text-sm font-medium transition-colors',
                            'bg-white border-gray-200 text-gray-700 hover:bg-gray-50',
                            'dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-800',
                            disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                        )}
                    >
                        <svg
                            className="w-4 h-4 text-gray-500 dark:text-neutral-400"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
                            />
                            <polyline
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                points="17 8 12 3 7 8"
                            />
                            <line
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                x1="12"
                                y1="3"
                                x2="12"
                                y2="15"
                            />
                        </svg>
                        <span>
                            {items.length > 0
                                ? `${items.length} file${items.length > 1 ? 's' : ''} selected`
                                : (inputLabel ?? 'Choose file')}
                        </span>
                    </button>

                    {items.length > 0 && renderPreview()}
                </div>
            )}

            {errorMessage ? (
                <p className="mt-1.5 text-sm text-error dark:text-error-dark">{errorMessage}</p>
            ) : (
                helperText && (
                    <p className="mt-1.5 text-sm text-gray-500 dark:text-neutral-400">{helperText}</p>
                )
            )}
        </div>
    );
};