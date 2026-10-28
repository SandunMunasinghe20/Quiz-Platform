"use client";

import {useEffect, useMemo, useState} from "react";
import {toast} from "sonner";
import {useRouter} from "next/navigation";
import Link from "next/link";
import Navbar from "@/app/components/navbar";
import QuizCard from "@/app/components/quiz-card/quiz-card";

export default function QuizzesPage() {
    const [quizIds, setQuizIds] = useState<number[]>([]);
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
                const data: number[] = await res.json();
                setQuizIds(Array.isArray(data) ? data : []);
                console.log(data);
            } catch {
                toast.error("Failed to fetch quizzes");
            } finally {
                setIsLoading(false);
            }
        };

        fetchQuizzes();
    }, [router]);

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
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                            {role === "teacher" ? "My Quizzes" : "My Scores"}
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                            {role === "teacher"
                                ? "Manage and launch quizzes you have created."
                                : "Review your completed quiz attempts and scores."}
                        </p>
                    </div>

                    {role === "teacher" && (
                        <Link
                            href="/quiz/create"
                            className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 active:scale-95 shrink-0"
                        >
                            + Create Quiz
                        </Link>
                    )}
                </div>

                <div className="mb-8 max-w-md">
                    <div className="relative w-full">
                        <span
                            className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
                            <svg
                                className="w-4 h-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M21 21l-4.35-4.35M17 11a6 6 0 11-12 0 6 6 0 0112 0z"
                                />
                            </svg>
                        </span>
                        <input
                            type="text"
                            placeholder="Filter by Quiz ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-white text-slate-900 placeholder-slate-400 text-sm rounded-lg pl-9 pr-8 py-2 outline-none border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 shadow-sm transition"
                        />
                        {searchQuery && (
                            <button
                                type="button"
                                onClick={() => setSearchQuery("")}
                                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {Array.from({length: 6}).map((_, index) => (
                            <QuizCard key={index}/>
                        ))}
                    </div>
                ) : filteredQuizIds.length === 0 ? (
                    <div
                        className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white p-12 text-center">
                        <span className="text-5xl">
                            {searchQuery ? "🔍" : "📝"}
                        </span>
                        <h3 className="mt-4 text-lg font-bold text-slate-800">
                            {searchQuery ? "No matching quizzes found" : "No quizzes found"}
                        </h3>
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
        </div>
    );
}