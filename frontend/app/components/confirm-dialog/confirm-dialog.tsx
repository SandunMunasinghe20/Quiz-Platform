"use client";

import {Dispatch, SetStateAction} from "react";

interface ConfirmDialogProps {
    title?: string;
    message?: string;
    confirmText?: string;
    cancelText?: string;
    isDestructive?: boolean;
    isLoading?: boolean;
    onCancel: Dispatch<SetStateAction<boolean>> | (() => void);
    onConfirm: () => void;
}

export default function ConfirmDialog({
                                          title = "Are you sure?",
                                          message = "This action cannot be undone.",
                                          confirmText = "Confirm",
                                          cancelText = "Cancel",
                                          isDestructive = true,
                                          isLoading = false,
                                          onCancel,
                                          onConfirm,
                                      }: ConfirmDialogProps) {
    const handleClose = () => {
        if (typeof onCancel === "function") {
            (onCancel as (val: boolean) => void)(false);
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
            <div
                className="w-full max-w-sm rounded-2xl border border-gray-100 bg-white p-6 text-gray-800 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
                <h3 className="text-lg font-bold text-gray-900 dark:text-zinc-100">
                    {title}
                </h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-zinc-400">
                    {message}
                </p>

                <div className="mt-6 flex justify-end gap-3">
                    <button
                        type="button"
                        disabled={isLoading}
                        onClick={handleClose}
                        className="rounded-xl bg-gray-100 px-4 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-200 disabled:opacity-50 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                    >
                        {cancelText}
                    </button>
                    <button
                        type="button"
                        disabled={isLoading}
                        onClick={onConfirm}
                        className={`rounded-xl px-4 py-2 text-xs font-semibold text-white transition shadow-sm disabled:opacity-50 ${
                            isDestructive
                                ? "bg-rose-600 hover:bg-rose-700"
                                : "bg-blue-600 hover:bg-blue-700"
                        }`}
                    >
                        {isLoading ? "Deleting..." : confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}