import { cn } from "clsx-for-tailwind";
import React, { useCallback, useEffect, useId, useRef, useState } from "react";

const EditorFocusColors = {
    primary:
        "focus-within:border-primary focus-within:ring-1 focus-within:ring-primary dark:focus-within:border-primary-dark dark:focus-within:ring-primary-dark",
    neutral:
        "focus-within:border-gray-900 focus-within:ring-1 focus-within:ring-gray-900 dark:focus-within:border-neutral-400 dark:focus-within:ring-neutral-400",
    secondary:
        "focus-within:border-secondary focus-within:ring-1 focus-within:ring-secondary dark:focus-within:border-secondary-dark dark:focus-within:ring-secondary-dark",
    success:
        "focus-within:border-success focus-within:ring-1 focus-within:ring-success dark:focus-within:border-success-dark dark:focus-within:ring-success-dark",
    warning:
        "focus-within:border-warning focus-within:ring-1 focus-within:ring-warning dark:focus-within:border-warning-dark dark:focus-within:ring-warning-dark",
    error:
        "focus-within:border-error focus-within:ring-1 focus-within:ring-error dark:focus-within:border-error-dark dark:focus-within:ring-error-dark",
    info:
        "focus-within:border-info focus-within:ring-1 focus-within:ring-info dark:focus-within:border-info-dark dark:focus-within:ring-info-dark",
} as const;

const ActiveToolColors = {
    primary: "bg-primary/15 text-primary dark:bg-primary-dark/20 dark:text-primary-dark",
    neutral: "bg-gray-200 text-gray-900 dark:bg-neutral-700 dark:text-neutral-100",
    secondary: "bg-secondary/15 text-secondary-700 dark:bg-secondary-dark/20 dark:text-secondary",
    success: "bg-success/15 text-success-700 dark:bg-success-dark/20 dark:text-success",
    warning: "bg-warning/15 text-warning-700 dark:bg-warning-dark/20 dark:text-warning",
    error: "bg-error/15 text-error-700 dark:bg-error-dark/20 dark:text-error",
    info: "bg-info/15 text-info-700 dark:bg-info-dark/20 dark:text-info",
} as const;

export type RichTextEditorColor = keyof typeof EditorFocusColors;

export type RichTextEditorProps = {
    label?: string;
    helperText?: string;
    error?: string;
    value?: string;
    defaultValue?: string;
    placeholder?: string;
    color?: RichTextEditorColor;
    minHeight?: number;
    maxHeight?: number;
    showCharCount?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    onChange?: (html: string) => void;
};

type ActiveFormats = {
    bold: boolean;
    italic: boolean;
    underline: boolean;
    strikeThrough: boolean;
    insertUnorderedList: boolean;
    insertOrderedList: boolean;
    justifyLeft: boolean;
    justifyCenter: boolean;
    justifyRight: boolean;
    formatBlock: string;
};

const INITIAL_FORMATS: ActiveFormats = {
    bold: false,
    italic: false,
    underline: false,
    strikeThrough: false,
    insertUnorderedList: false,
    insertOrderedList: false,
    justifyLeft: false,
    justifyCenter: false,
    justifyRight: false,
    formatBlock: "p",
};

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
    label,
    helperText,
    error,
    value,
    defaultValue = "",
    placeholder = "Start writing...",
    color = "primary",
    minHeight = 160,
    maxHeight = 420,
    showCharCount = false,
    disabled = false,
    readOnly = false,
    onChange,
}) => {
    const editorId = useId();
    const editorRef = useRef<HTMLDivElement>(null);
    const isControlled = value !== undefined;
    const isEditable = !disabled && !readOnly;

    const [isEmpty, setIsEmpty] = useState(
        !(value ?? defaultValue).replace(/<[^>]*>/g, "").trim()
    );
    const [charCount, setCharCount] = useState(0);
    const [activeFormats, setActiveFormats] = useState<ActiveFormats>(INITIAL_FORMATS);

    const updateMeta = useCallback(() => {
        const el = editorRef.current;
        if (!el) return;
        const text = el.innerText.replace(/\n/g, "").trim();
        setIsEmpty(text.length === 0 && !el.querySelector("img, ul, ol, blockquote, pre"));
        setCharCount(el.innerText.replace(/\n/g, "").length);
    }, []);

    const syncActiveFormats = useCallback(() => {
        if (typeof document === "undefined" || !isEditable) return;
        try {
            const block = (document.queryCommandValue("formatBlock") || "p")
                .toLowerCase()
                .replace(/[<>]/g, "");

            setActiveFormats({
                bold: document.queryCommandState("bold"),
                italic: document.queryCommandState("italic"),
                underline: document.queryCommandState("underline"),
                strikeThrough: document.queryCommandState("strikeThrough"),
                insertUnorderedList: document.queryCommandState("insertUnorderedList"),
                insertOrderedList: document.queryCommandState("insertOrderedList"),
                justifyLeft: document.queryCommandState("justifyLeft"),
                justifyCenter: document.queryCommandState("justifyCenter"),
                justifyRight: document.queryCommandState("justifyRight"),
                formatBlock: block,
            });
        } catch {
            // Abaikan jika selection berada di luar editor
        }
    }, [isEditable]);

    // Inisialisasi defaultValue saat mount
    useEffect(() => {
        if (!isControlled && editorRef.current && defaultValue) {
            editorRef.current.innerHTML = defaultValue;
            updateMeta();
        }
    }, []);

    // Sinkronisasi ketika mode controlled berubah dari luar
    useEffect(() => {
        if (isControlled && editorRef.current && editorRef.current.innerHTML !== value) {
            editorRef.current.innerHTML = value ?? "";
            updateMeta();
        }
    }, [isControlled, value, updateMeta]);

    // Pantau perubahan seleksi teks untuk highlight tombol toolbar
    useEffect(() => {
        const handleSelectionChange = () => {
            if (
                editorRef.current &&
                editorRef.current.contains(document.activeElement)
            ) {
                syncActiveFormats();
            }
        };

        document.addEventListener("selectionchange", handleSelectionChange);
        return () => {
            document.removeEventListener("selectionchange", handleSelectionChange);
        };
    }, [syncActiveFormats]);

    const emitChange = () => {
        const html = editorRef.current?.innerHTML ?? "";
        updateMeta();
        onChange?.(html);
    };

    const exec = (command: string, commandValue?: string) => {
        if (!isEditable || !editorRef.current) return;
        editorRef.current.focus();
        document.execCommand(command, false, commandValue);
        syncActiveFormats();
        emitChange();
    };

    const handleBlockChange = (tag: string) => {
        if (!isEditable || !editorRef.current) return;
        editorRef.current.focus();
        document.execCommand("formatBlock", false, `<${tag}>`);
        syncActiveFormats();
        emitChange();
    };

    const handleInsertLink = () => {
        if (!isEditable || !editorRef.current) return;
        const url = window.prompt("Masukkan URL tautan:", "https://");
        if (!url || url === "https://") return;
        exec("createLink", url);
    };

    const ToolButton: React.FC<{
        title: string;
        active?: boolean;
        onClick: () => void;
        children: React.ReactNode;
    }> = ({ title, active = false, onClick, children }) => (
        <button
            type="button"
            title={title}
            aria-label={title}
            aria-pressed={active}
            disabled={!isEditable}
            onMouseDown={(e) => {
                // Mencegah fokus & seleksi teks di dalam editor hilang saat tombol diklik
                e.preventDefault();
                onClick();
            }}
            className={cn(
                "inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-xs font-semibold transition-colors select-none",
                !isEditable
                    ? "opacity-40 cursor-not-allowed"
                    : active
                        ? cn("cursor-pointer", ActiveToolColors[color])
                        : "cursor-pointer text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-neutral-100"
            )}
        >
            {children}
        </button>
    );

    const Divider = () => (
        <span
            aria-hidden="true"
            className="mx-1 h-5 w-px shrink-0 bg-gray-200 dark:bg-neutral-800"
        />
    );

    return (
        <div className="w-full">
            {label && (
                <label
                    htmlFor={editorId}
                    className="block text-sm font-medium mb-1.5 text-gray-900 dark:text-neutral-100"
                >
                    {label}
                </label>
            )}

            <div
                className={cn(
                    "overflow-hidden rounded-xl border shadow-xs transition-colors",
                    "bg-white border-gray-200 text-gray-900",
                    "dark:bg-neutral-900 dark:border-neutral-800 dark:text-neutral-100",
                    error
                        ? "border-error dark:border-error-dark focus-within:ring-1 focus-within:ring-error"
                        : EditorFocusColors[color],
                    disabled && "opacity-60 bg-gray-50 dark:bg-neutral-950 cursor-not-allowed"
                )}
            >
                {/* Toolbar */}
                {!readOnly && (
                    <div
                        role="toolbar"
                        aria-label="Text formatting"
                        className="flex flex-wrap items-center gap-0.5 border-b border-gray-200 bg-gray-50/80 px-2 py-1.5 dark:border-neutral-800 dark:bg-neutral-950/50"
                    >
                        {/* Block Style Select */}
                        <select
                            aria-label="Text style"
                            disabled={!isEditable}
                            value={["h1", "h2", "h3", "blockquote", "pre"].includes(activeFormats.formatBlock)
                                ? activeFormats.formatBlock
                                : "p"}
                            onChange={(e) => handleBlockChange(e.target.value)}
                            className="h-8 rounded-md border border-gray-200 bg-white px-2 text-xs font-medium text-gray-700 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200 disabled:opacity-50"
                        >
                            <option value="p">Normal</option>
                            <option value="h1">Heading 1</option>
                            <option value="h2">Heading 2</option>
                            <option value="h3">Heading 3</option>
                            <option value="blockquote">Quote</option>
                            <option value="pre">Code Block</option>
                        </select>

                        <Divider />

                        <ToolButton
                            title="Bold"
                            active={activeFormats.bold}
                            onClick={() => exec("bold")}
                        >
                            <strong className="font-bold">B</strong>
                        </ToolButton>
                        <ToolButton
                            title="Italic"
                            active={activeFormats.italic}
                            onClick={() => exec("italic")}
                        >
                            <em className="italic font-serif">I</em>
                        </ToolButton>
                        <ToolButton
                            title="Underline"
                            active={activeFormats.underline}
                            onClick={() => exec("underline")}
                        >
                            <span className="underline">U</span>
                        </ToolButton>
                        <ToolButton
                            title="Strikethrough"
                            active={activeFormats.strikeThrough}
                            onClick={() => exec("strikeThrough")}
                        >
                            <span className="line-through">S</span>
                        </ToolButton>

                        <Divider />

                        <ToolButton
                            title="Bullet List"
                            active={activeFormats.insertUnorderedList}
                            onClick={() => exec("insertUnorderedList")}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                                <path strokeLinecap="round" d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
                            </svg>
                        </ToolButton>
                        <ToolButton
                            title="Numbered List"
                            active={activeFormats.insertOrderedList}
                            onClick={() => exec("insertOrderedList")}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                                <path strokeLinecap="round" d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />
                            </svg>
                        </ToolButton>

                        <Divider />

                        <ToolButton
                            title="Align Left"
                            active={activeFormats.justifyLeft}
                            onClick={() => exec("justifyLeft")}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                                <path strokeLinecap="round" d="M3 6h18M3 12h12M3 18h15" />
                            </svg>
                        </ToolButton>
                        <ToolButton
                            title="Align Center"
                            active={activeFormats.justifyCenter}
                            onClick={() => exec("justifyCenter")}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                                <path strokeLinecap="round" d="M3 6h18M6 12h12M4 18h16" />
                            </svg>
                        </ToolButton>
                        <ToolButton
                            title="Align Right"
                            active={activeFormats.justifyRight}
                            onClick={() => exec("justifyRight")}
                        >
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                                <path strokeLinecap="round" d="M3 6h18M9 12h12M6 18h15" />
                            </svg>
                        </ToolButton>

                        <Divider />

                        <ToolButton title="Insert Link" onClick={handleInsertLink}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                                <path strokeLinecap="round" strokeLinejoin="round" d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                            </svg>
                        </ToolButton>
                        <ToolButton title="Clear Formatting" onClick={() => exec("removeFormat")}>
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 7V4h16v3M9 20h6M12 4 8 20M18 14l4 4m0-4-4 4" />
                            </svg>
                        </ToolButton>

                        <div className="ms-auto flex items-center gap-0.5">
                            <ToolButton title="Undo" onClick={() => exec("undo")}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 14 4 9l5-5" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5v0a5.5 5.5 0 0 1-5.5 5.5H11" />
                                </svg>
                            </ToolButton>
                            <ToolButton title="Redo" onClick={() => exec("redo")}>
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="m15 14 5-5-5-5" />
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5v0A5.5 5.5 0 0 0 9.5 20H13" />
                                </svg>
                            </ToolButton>
                        </div>
                    </div>
                )}

                {/* Editable Area */}
                <div className="relative">
                    {isEmpty && (
                        <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-3.5 left-4 text-sm text-gray-400 dark:text-neutral-500 select-none"
                        >
                            {placeholder}
                        </span>
                    )}

                    <div
                        ref={editorRef}
                        id={editorId}
                        role="textbox"
                        aria-multiline="true"
                        aria-readonly={readOnly}
                        aria-disabled={disabled}
                        contentEditable={isEditable}
                        suppressContentEditableWarning
                        onInput={emitChange}
                        onKeyUp={syncActiveFormats}
                        onMouseUp={syncActiveFormats}
                        style={{
                            minHeight: `${minHeight}px`,
                            maxHeight: `${maxHeight}px`,
                        }}
                        className={cn(
                            "overflow-y-auto px-4 py-3.5 text-sm leading-relaxed focus:outline-none",
                            // Styling otomatis untuk elemen HTML hasil format di dalam editor
                            "[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-2",
                            "[&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mb-2",
                            "[&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mb-1.5",
                            "[&_ul]:list-disc [&_ul]:ps-5 [&_ul]:my-2",
                            "[&_ol]:list-decimal [&_ol]:ps-5 [&_ol]:my-2",
                            "[&_blockquote]:border-s-4 [&_blockquote]:border-gray-300 dark:[&_blockquote]:border-neutral-700 [&_blockquote]:ps-3 [&_blockquote]:italic [&_blockquote]:text-gray-600 dark:[&_blockquote]:text-neutral-400 [&_blockquote]:my-2",
                            "[&_pre]:rounded-lg [&_pre]:bg-gray-100 dark:[&_pre]:bg-neutral-800 [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-xs [&_pre]:my-2",
                            "[&_a]:text-primary dark:[&_a]:text-primary-dark [&_a]:underline",
                            disabled && "cursor-not-allowed"
                        )}
                    />
                </div>

                {/* Footer Char Count */}
                {showCharCount && (
                    <div className="flex justify-end border-t border-gray-100 bg-gray-50/50 px-3.5 py-1.5 text-[11px] text-gray-500 dark:border-neutral-800 dark:bg-neutral-950/40 dark:text-neutral-400">
                        {charCount} character{charCount !== 1 ? "s" : ""}
                    </div>
                )}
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
        </div>
    );
};
