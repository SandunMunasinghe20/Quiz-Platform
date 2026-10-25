"use client";

import {useEffect, useState} from "react";
import {toast} from "sonner";
import {useRouter} from "next/navigation";
import Link from "next/link";
import Navbar from "@/app/components/navbar";

interface QuizItem {
    id: number | string;
    title: string;
    description?: string;
    isPublic?: boolean;
    questions?: unknown[];
    questionCount?: number;
    createdAt?: string;
}

export default function QuizzesPage() {
    const [quizIds, setQuizIds] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<number | string | null>(null);
    const router = useRouter();

    const [role, setRole] = useState<string | null>(null);

    useEffect(() => {
        const storedRole = localStorage.getItem("role");
        const token = localStorage.getItem("token");
        setRole(storedRole);

        if (!token) {
            router.push("/auth/login");
            return;
        }

        const fetchQuizzes = async () => {
            setIsLoading(true);

            const backendUrl =
                storedRole === "teacher"
                    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/quiz/all`
                    : `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/quiz/review/all`;

            try {
                const res = await fetch(backendUrl, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (res.status === 401) {
                    localStorage.removeItem("token");
                    toast.error("Session Expired. Please login again.");
                    router.push("/auth/login");
                    return;
                }

                if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    toast.error(data.message || "Failed to load quizzes");
                    return;
                }

                const data = await res.json();
                setQuizzes(Array.isArray(data) ? data : []);
            } catch {
                toast.error("Failed to fetch quizzes");
            } finally {
                setIsLoading(false);
            }
        };


        fetchQuizzes();
    }, []);

    const handleDeleteQuiz = async (id: number | string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (!confirm("Are you sure you want to delete this quiz?")) return;

        setDeletingId(id);
        const token = localStorage.getItem("token");
        const backendUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/quiz/${id}`;

        try {
            const res = await fetch(backendUrl, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.status === 401) {
                localStorage.removeItem("token");
                router.push("/auth/login");
                return;
            }

            if (!res.ok) {
                toast.error("Failed to delete quiz");
                return;
            }

            setQuizzes((prev) => prev.filter((q) => q.id !== id));
            toast.success("Quiz deleted successfully");
        } catch {
            toast.error("Error occurred while deleting quiz");
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            <Navbar/>

            <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                            My Quizzes
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            Manage and launch quizzes you have created.
                        </p>
                    </div>
                    {role == "teacher" && <Link
                        href="/quiz/create"
                        className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95"
                    >
                        + Create Quiz
                    </Link>}
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <div
                                key={i}
                                className="h-44 rounded-xl border border-slate-200 bg-white p-5 shadow-sm animate-pulse flex flex-col justify-between"
                            >
                                <div className="space-y-2.5">
                                    <div className="h-5 w-3/4 bg-slate-200 rounded"/>
                                    <div className="h-4 w-1/2 bg-slate-100 rounded"/>
                                </div>
                                <div className="h-8 bg-slate-100 rounded"/>
                            </div>
                        ))}
                    </div>
                ) : quizzes.length === 0 ? (
                    <div
                        className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-12 text-center">
                        <span className="text-5xl">📝</span>
                        <h3 className="mt-4 text-lg font-bold text-slate-800">No quizzes found</h3>
                        <p className="mt-1 text-sm text-slate-500">
                            You haven&apos;t created any quizzes yet. Get started by making your first one!
                        </p>
                        <Link
                            href="/quiz/create"
                            className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-indigo-700 transition"
                        >
                            Create Your First Quiz
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {quizzes.map((quiz) => {
                            const count =
                                quiz.questionCount ?? (quiz.questions ? quiz.questions.length : 0);

                            return (
                                <div
                                    key={quiz.id}
                                    className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                                >
                                    <div>
                                        <div className="flex items-start justify-between gap-2">
                                            <h2 className="text-lg font-bold text-slate-900 group-hover:text-indigo-600 transition line-clamp-1">
                                                {quiz.title || "Untitled Quiz"}
                                            </h2>
                                            {quiz.isPublic !== undefined && (
                                                <span
                                                    className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                                                        quiz.isPublic
                                                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                                            : "bg-slate-100 text-slate-600 border border-slate-200"
                                                    }`}
                                                >
                                                    {quiz.isPublic ? "Public" : "Private"}
                                                </span>
                                            )}
                                        </div>

                                        <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                                            {quiz.description || "No description provided."}
                                        </p>

                                        <div
                                            className="mt-4 flex items-center gap-3 text-xs font-semibold text-slate-500">
                                            <span>
                                                📌 {count} {count === 1 ? "Question" : "Questions"}
                                            </span>
                                            <span>•</span>
                                            <span>ID: #{quiz.id}</span>
                                        </div>
                                    </div>

                                    {/* Action buttons */}
                                    <div className="mt-6 flex items-center gap-2 border-t border-slate-100 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => router.push(`/quiz/view/${quiz.id}`)}
                                            className="flex-1 rounded-lg bg-indigo-50 px-3 py-2 text-center text-xs font-bold text-indigo-700 transition hover:bg-indigo-100"
                                        >
                                            View
                                        </button>
                                        <button
                                            type="button"
                                            onClick={(e) => handleDeleteQuiz(quiz.id, e)}
                                            disabled={deletingId === quiz.id}
                                            className="rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                            title="Delete Quiz"
                                        >
                                            {deletingId === quiz.id ? "..." : "🗑️"}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}