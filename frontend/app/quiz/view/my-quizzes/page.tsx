"use client";

import {useEffect, useMemo, useState} from "react";
import {toast} from "sonner";
import {useRouter} from "next/navigation";
import Link from "next/link";
import Navbar from "@/app/components/navbar";
import QuizCard from "@/app/components/quiz-card/quiz-card";

interface SpringPage<T> {
    content: T[];
    totalPages: number;
    totalElements: number;
    number: number;
    first: boolean;
    last: boolean;
    empty: boolean;
}

export default function QuizzesPage() {
    const [quizIds, setQuizIds] = useState<number[]>([]);
    const [currentPage, setCurrentPage] = useState<number>(0);
    const [totalPages, setTotalPages] = useState<number>(0);

    const [isLoading, setIsLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<number | string | null>(null);
    const router = useRouter();

    const [role, setRole] = useState<string | null>(null);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        const storedRole = localStorage.getItem("role");
        const token = localStorage.getItem("token");
        setRole(storedRole);

        if (!token) {
            router.push("/auth/login");
            return;
        }

        const fetchQuizzes = async (page: number) => {
            setIsLoading(true);

            const backendUrl =
                storedRole === "teacher"
                    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/quiz/all/${page}`
                    : `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/quiz/review/all/${page}`;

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


                const data: SpringPage<number> = await res.json();
                setQuizIds(Array.isArray(data.content) ? data.content : []);
                setTotalPages(data.totalPages ?? 0);
                console.log(data);
            } catch {
                toast.error("Failed to fetch quizzes");
            } finally {
                setIsLoading(false);
            }
        };

        fetchQuizzes(currentPage);
    }, [router, currentPage]);

    const filteredQuizIds = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        if (!query) return quizIds;

        return quizIds.filter((id) =>
            id.toString().toLowerCase().includes(query)
        );
    }, [quizIds, searchQuery]);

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

            setQuizIds((prev) => prev.filter((quizId) => quizId !== id));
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
                ) : filteredQuizIds.length === 0 ? (
                    <div
                        className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-12 text-center">
                        <span className="text-5xl">📝</span>
                        <h3 className="mt-4 text-lg font-bold text-slate-800">No quizzes found</h3>
                        <p className="mt-1 text-sm text-slate-500">
                            {searchQuery
                                ? `No quiz matches "${searchQuery}". Try a different ID.`
                                : role === "teacher"
                                    ? "You haven't created any quizzes yet. Get started by making your first one!"
                                    : "You haven't completed any quizzes yet."}
                        </p>
                        {searchQuery ? (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                            >
                                Clear search
                            </button>
                        ) : (
                            role === "teacher" && (
                                <Link
                                    href="/quiz/create"
                                    className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow hover:bg-indigo-700 transition"
                                >
                                    Create Your First Quiz
                                </Link>
                            )
                        )}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredQuizIds.map((id) => (
                            <QuizCard
                                key={id}
                                id={id}
                                role={role}
                                deletingId={deletingId}
                                onDelete={handleDeleteQuiz}
                            />
                        ))}
                    </div>
                )}
            </main>

            {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => setCurrentPage((prev) => Math.max(0, prev - 1))}
                        disabled={currentPage == 0 || isLoading}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Previous
                    </button>

                    <span className="text-sm font-medium text-slate-600">
            Page {currentPage + 1} of {totalPages}
        </span>

                    <button
                        type="button"
                        onClick={() => setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1))}
                        disabled={currentPage == totalPages - 1 || isLoading}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}