"use client";

import {useRouter} from "next/navigation";

interface QuizCardProps {
    id?: number | string;
    role?: string | null;
    deletingId?: number | string | null;
    onDelete?: (id: number | string, e: React.MouseEvent) => void;
    isLoading?: boolean;
}

export default function QuizCard({
                                     id,
                                     role,
                                     deletingId,
                                     onDelete,
                                     isLoading = false,
                                 }: QuizCardProps) {
    const router = useRouter();

    // Render skeleton state
    if (isLoading) {
        return (
            <div
                className="h-44 rounded-xl border border-slate-200 bg-white p-5 shadow-sm animate-pulse flex flex-col justify-between">
                <div className="space-y-2.5">
                    <div className="h-5 w-3/4 bg-slate-200 rounded"/>
                    <div className="h-4 w-1/2 bg-slate-100 rounded"/>
                </div>
                <div className="h-8 bg-slate-100 rounded"/>
            </div>
        );
    }

    // Render active card state
    return (
        <div
            className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div>
                <div className="flex items-start justify-between gap-2">
                    <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition">
                        Quiz #{id}
                    </h2>
                    <span
                        className="rounded border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                        {role === "teacher" ? "Active" : "Completed"}
                    </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                    {role === "teacher"
                        ? `Reference ID: #${id}`
                        : `Attempt recorded for Quiz #${id}`}
                </p>
            </div>

            <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4">
                <button
                    type="button"
                    onClick={() => router.push(`/quiz/view/${id}`)}
                    className="flex-1 rounded-lg bg-indigo-50 px-3 py-2 text-center text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
                >
                    {role === "teacher" ? "View Quiz" : "Review Answers"}
                </button>
                {role === "teacher" && (
                    <button
                        type="button"
                        onClick={() => router.push(`/quiz/analytics/${id}`)}
                        className="flex-1 rounded-lg bg-indigo-50 px-3 py-2 text-center text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"

                    >Student Marks
                    </button>
                )}
                {role === "teacher" && onDelete && id && (
                    <button
                        type="button"
                        onClick={(e) => onDelete(id, e)}
                        disabled={deletingId === id}
                        className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        title="Delete Quiz"
                    >
                        {deletingId === id ? "..." : "🗑️"}
                    </button>
                )}
            </div>
        </div>
    );
}