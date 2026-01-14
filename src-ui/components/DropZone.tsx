import React, { useState, useCallback } from "react";
import { UploadCloud } from "lucide-react";
import clsx from "clsx";

interface DropZoneProps {
    onFilesSelected: (files: File[]) => void;
    minimal?: boolean;
    accept?: string; // e.g. ".jpg,.png"
}

export const DropZone: React.FC<DropZoneProps> = ({ onFilesSelected, minimal = false, accept }) => {
    const [isDragOver, setIsDragOver] = useState(false);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
    }, []);

    const validateFiles = (files: File[]) => {
        if (!accept) return files;
        const acceptedExtensions = accept.split(',').map(ext => ext.trim().toLowerCase());
        return files.filter(file => {
            const fileName = file.name.toLowerCase();
            return acceptedExtensions.some(ext => fileName.endsWith(ext));
        });
    };

    const handleDrop = useCallback(
        (e: React.DragEvent) => {
            e.preventDefault();
            setIsDragOver(false);

            if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                const files = Array.from(e.dataTransfer.files);
                const validFiles = validateFiles(files);

                if (validFiles.length > 0) {
                    onFilesSelected(validFiles);
                } else {
                    // Optional: Shake animation or toast for invalid type
                    console.warn("No valid files for current converter");
                }
            }
        },
        [onFilesSelected, accept]
    );

    const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            // Input usually enforces accept, but good to be safe
            onFilesSelected(Array.from(e.target.files));
        }
    }, [onFilesSelected]);

    return (
        <div
            className={clsx(
                "border-2 border-dashed rounded-lg text-center transition-all cursor-pointer",
                minimal ? "p-4 border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50" : "p-12",
                isDragOver
                    ? "border-blue-500 bg-blue-50/10"
                    : "border-gray-300 dark:border-gray-700 hover:border-gray-400 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800/50"
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById("file-input")?.click()}
        >
            <input
                type="file"
                id="file-input"
                className="hidden"
                multiple
                accept={accept}
                onChange={handleFileInput}
            />
            <div className={`flex ${minimal ? 'flex-row items-center justify-between px-4' : 'flex-col items-center justify-center gap-4'}`}>
                <div className="flex items-center gap-3">
                    <UploadCloud className={clsx("text-gray-400", minimal ? "w-6 h-6" : "w-12 h-12")} />
                    <div className={minimal ? "text-left" : ""}>
                        <p className={clsx("font-medium text-gray-700 dark:text-gray-200", minimal ? "text-sm" : "text-lg")}>
                            {minimal ? "Add more files" : "Click or drag files here"}
                        </p>
                        {!minimal && (
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                {accept ? `Supports: ${accept.replace(/\./g, ' ').toUpperCase()}` : "Supports video, audio, PDFs, and images"}
                            </p>
                        )}
                    </div>
                </div>
                {minimal && (
                    <span className="text-xs text-gray-500 bg-white dark:bg-gray-700 px-2 py-1 rounded shadow-sm border border-gray-200 dark:border-gray-600">
                        Browse
                    </span>
                )}
            </div>
        </div>
    );
};
