"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import ConfirmDialog from "@/app/components/confirm-dialog/confirm-dialog";

interface QuizCardProps {
    id?: number | string;
    role?: string | null;
    title?: string;
    deletingId?: number | string | null;
    onDelete?: (id: number | string, e: React.MouseEvent) => void;
    isLoading?: boolean;
    score?: number;
    isPublic?: boolean;
}

export default function QuizCard({
                                     id,
                                     title,
                                     role,
                                     deletingId,
                                     isPublic,
                                     score,
                                     onDelete,
                                     isLoading = false,
                                 }: QuizCardProps) {
    const router = useRouter();
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const isTeacher = role === "teacher";
    const isDeletingThis = deletingId === id;

    const getBadgeStyles = () => {
        if (isTeacher) {
            return isPublic
                ? "bg-green-100 text-green-800"
                : "bg-amber-100 text-amber-800";
        }

        const numericScore = Number(score) || 0;
        const sizeClasses = "text-base font-bold px-3 py-1";

        if (numericScore >= 75) {
            return `bg-green-100 text-green-800 ${sizeClasses}`;
        }
        if (numericScore >= 50) {
            return `bg-yellow-100 text-yellow-800 ${sizeClasses}`;
        }
        return `bg-red-100 text-red-800 ${sizeClasses}`;
    };

    if (isLoading) {
        return (
            <div
                className="flex h-48 flex-col justify-between rounded-2xl border border-slate-100 bg-white p-6 shadow-sm animate-pulse">
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-xl bg-slate-100"/>
                        <div className="space-y-2">
                            <div className="h-5 w-24 rounded bg-slate-200"/>
                            <div className="h-3 w-32 rounded bg-slate-100"/>
                        </div>
                    </div>
                    <div className="h-6 w-20 rounded-full bg-slate-100"/>
                </div>
                <div className="h-10 w-full rounded-xl bg-slate-100"/>
            </div>
        );
    }

    return (
        <>
            <div
                className="group relative flex flex-col justify-between rounded-2xl border border-slate-150 bg-white p-6 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_8px_30px_-4px_rgba(37,99,235,0.1)]">
                <div>
                    <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3.5">
                            <div
                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white">
                                <svg
                                    className="h-5 w-5"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                    />
                                </svg>
                            </div>

                            <div>
                                <h2 className="text-base font-bold text-slate-800 transition-colors group-hover:text-blue-600 line-clamp-1">
                                    {title || "Untitled Quiz"}
                                </h2>
                                <p className="text-xs font-medium text-slate-400">
                                    {`Quiz #${id}`}
                                </p>
                            </div>
                        </div>

                        <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getBadgeStyles()}`}
                        >
              {isTeacher ? (isPublic ? "Published" : "Private") : `${score}%`}
            </span>
                    </div>
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4">
                    <button
                        type="button"
                        onClick={() => router.push(`/quiz/view/${id}`)}
                        className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-500/20 transition-all hover:bg-blue-700 active:scale-[0.98]"
                    >
                        <span>{isTeacher ? "View Quiz" : "Review Answers"}</span>
                        <svg
                            className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth="2.5"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7"/>
                        </svg>
                    </button>

                    {isTeacher && (
                        <button
                            type="button"
                            onClick={() => router.push(`/quiz/analytics/${id}`)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-purple-200 bg-purple-50/60 px-3.5 py-2.5 text-xs font-semibold text-purple-700 transition hover:bg-purple-100 active:scale-[0.98]"
                        >
                            <svg
                                className="h-3.5 w-3.5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                />
                            </svg>
                            <span>Analytics</span>
                        </button>
                    )}

                    {isTeacher && onDelete && id && (
                        <button
                            type="button"
                            onClick={() => setShowDeleteDialog(true)}
                            disabled={isDeletingThis}
                            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-250 bg-white text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 active:scale-95 disabled:opacity-50"
                            title="Delete Quiz"
                        >
                            {isDeletingThis ? (
                                <div
                                    className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-rose-600 border-t-transparent"/>
                            ) : (
                                <svg
                                    className="h-4 w-4"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                    />
                                </svg>
                            )}
                        </button>
                    )}
                </div>
            </div>

            {showDeleteDialog && id && onDelete && (
                <ConfirmDialog
                    title="Delete Quiz"
                    message={`Are you sure you want to delete "${title || `Quiz #${id}`}"? This action cannot be undone.`}
                    confirmText="Delete Quiz"
                    isDestructive={true}
                    isLoading={isDeletingThis}
                    onCancel={setShowDeleteDialog}
                    onConfirm={(e?: any) => {
                        setShowDeleteDialog(false);
                        onDelete(id, e);
                    }}
                />
            )}
        </>
    );
}