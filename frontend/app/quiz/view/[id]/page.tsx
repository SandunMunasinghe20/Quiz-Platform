"use client";

import React, {Suspense, useEffect, useState} from "react";
import {toast} from "sonner";
import {useParams, useRouter} from "next/navigation";
import Link from "next/link";
import Navbar from "@/app/components/navbar";
import Image from "next/image";

interface AnswerOption {
    id: number;
    optionText: string;
    isCorrect?: boolean;
}

interface Question {
    id: number;
    questionText: string;
    imageData: File | null;
    orderIndex?: number;
    options: AnswerOption[];
}

interface Quiz {
    quizId?: number | string;
    quizTitle?: string;
    title?: string;
    description?: string;
    isPublic?: boolean;
    score?: number;
    totalQuestions?: number;
    submittedAt?: string;
    timeLimit: number;
    submittedAnswers?: Record<string | number, number>;
    questions: Question[];
}

const THEMES = [
    {bg: "bg-red-500", border: "border-red-600", shape: "▲"},
    {bg: "bg-blue-600", border: "border-blue-700", shape: "◆"},
    {bg: "bg-amber-500", border: "border-amber-600", shape: "●"},
    {bg: "bg-emerald-600", border: "border-emerald-700", shape: "■"},
] as const;

function QuizViewerContent() {
    const params = useParams();
    const quizId = params?.id as string;
    const router = useRouter();

    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [currentIdx, setCurrentIdx] = useState<number>(0);

    const [role] = useState<string | null>(() => {
        if (typeof window !== "undefined") return localStorage.getItem("role");
        return null;
    });

    function getImageMimeType(base64: string): string {
        if (base64.startsWith("/9j/")) return "image/jpeg";
        if (base64.startsWith("iVBORw0KGgo")) return "image/png";
        if (base64.startsWith("R0lGOD")) return "image/gif";
        if (base64.startsWith("UklGR")) return "image/webp";
        if (base64.startsWith("PHN2Zy") || base64.startsWith("PD94bWw")) return "image/svg+xml";

        return "image/jpeg";
    }

    function formatImageData(imageData: string): string {
        if (imageData.startsWith("data:")) {
            return imageData;
        }
        const mimeType = getImageMimeType(imageData);
        return `data:${mimeType};base64,${imageData}`;
    }


    useEffect(() => {
        if (!quizId) return;

        const fetchQuiz = async () => {
            setIsLoading(true);
            const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

            const backendUrl =
                role === "teacher"
                    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/quiz/${role}/${quizId}`
                    : `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/quiz/review/${quizId}`;

            try {
                const res = await fetch(backendUrl, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (res.status === 401) {
                    toast.error("Session expired. Please log in again.");
                    router.push("/auth/login");
                    return;
                }

                if (!res.ok) {
                    const data = await res.json();
                    toast.error(data.message || "Failed to load quiz");
                    return;
                }

                const data: Quiz = await res.json();
                setQuiz(data);
                console.log("data", data);
            } catch {
                toast.error("Failed to fetch quiz");
            } finally {
                setIsLoading(false);
            }
        };

        fetchQuiz();
    }, [quizId, role, router]);

    if (isLoading) {
        return (
            <div className="flex h-screen w-screen items-center justify-center bg-slate-900 text-white font-sans">
                <div className="flex flex-col items-center gap-3">
                    <div
                        className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"/>
                    <p className="text-sm font-semibold tracking-wide text-slate-300">Loading quiz preview...</p>
                </div>
            </div>
        );
    }

    if (!quiz || !quiz.questions || quiz.questions.length === 0) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 p-6 font-sans">
                <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
                    <span className="text-4xl">⚠️</span>
                    <h2 className="mt-3 text-xl font-bold text-slate-800">Quiz not found</h2>
                    <p className="mt-1 text-sm text-slate-500">
                        This quiz doesn&apos;t contain any questions or does not exist.
                    </p>
                    <Link
                        href="/quiz/my-quizzes"
                        className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-2 text-sm font-bold text-white shadow hover:bg-indigo-700"
                    >
                        Back to My Quizzes
                    </Link>
                </div>
            </div>
        );
    }

    const activeQuestion = quiz.questions[currentIdx];
    const userSelectedOptionId = quiz.submittedAnswers?.[activeQuestion.id];

    return (
        <div className="flex min-h-screen flex-col bg-slate-100 font-sans text-slate-900">
            <Navbar/>

            <div className="border-b border-slate-200 bg-white shadow-sm">
                <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
                    <div>
                        <div className="flex items-center gap-2">
                            <span
                                className="rounded bg-indigo-100 px-2.5 py-0.5 text-xs font-bold uppercase text-indigo-700">
                                {role === "teacher" ? "Teacher Preview" : "Review Submission"}
                            </span>
                            <span className="text-xs text-slate-400">ID: #{quiz.quizId ?? quizId}</span>
                            {quiz.score !== undefined && (
                                <span className="rounded bg-emerald-100 px-2 py-0.5 text-s font-bold text-emerald-800">
                                    Score: {quiz.score}%
                                </span>
                            )}
                        </div>
                        <h1 className="mt-1 text-2xl font-black text-slate-900">
                            {quiz.quizTitle || quiz.title || "Quiz Review"}
                        </h1>
                        {quiz.description && (
                            <p className="text-xs text-slate-500">{quiz.description}</p>
                        )}
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href="/quiz/view/my-quizzes"
                            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
                        >
                            Back to List
                        </Link>
                    </div>
                </div>

                <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 py-2 sm:px-6 scrollbar-thin">
                    {quiz.questions.map((q, idx) => {
                        const selectedOpt = quiz.submittedAnswers?.[q.id];
                        const correctOpt = q.options?.find((o) => o.isCorrect)?.id;
                        const isAnswerCorrect = selectedOpt !== undefined && selectedOpt === correctOpt;

                        return (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => setCurrentIdx(idx)}
                                className={`flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-bold transition ${
                                    currentIdx === idx
                                        ? "bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-400 ring-offset-1"
                                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                                }`}
                            >
                                <span>Q{idx + 1}</span>
                                {quiz.submittedAnswers && (
                                    <span
                                        className={`inline-block h-2 w-2 rounded-full ${
                                            isAnswerCorrect ? "bg-emerald-400" : "bg-red-400"
                                        }`}
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-between p-4 sm:p-6 lg:p-8">
                <div className="flex items-center justify-between text-s font-bold text-slate-500">
                    <span>
                        Question {currentIdx + 1} of {quiz.questions.length}
                    </span>
                    {quiz.timeLimit && (
                        <span>Time Limit: {quiz.timeLimit} Seconds</span>
                    )}
                </div>

                <div className="my-6 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 text-center shadow-sm">
                    <h2 className="text-xl font-black text-slate-800 md:text-2xl">
                        {activeQuestion.questionText || "Untitled Question"}
                    </h2>
                </div>

                <div className="relative mx-auto my-10">
                    {activeQuestion.imageData && (
                        <Image
                            src={formatImageData(activeQuestion.imageData)}
                            alt={activeQuestion.questionText || "Question visual reference"}
                            width={600}
                            height={400}
                            className="rounded-lg object-contain"
                            priority={false}
                            unoptimized
                        />
                    )}
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {(activeQuestion.options ?? []).map((opt, optIdx) => {
                        const theme = THEMES[optIdx % THEMES.length];
                        const isCorrect = Boolean(opt.isCorrect);
                        const isStudentChoice = userSelectedOptionId === opt.id;

                        let containerStyles = "";
                        let borderRing = "";

                        if (role !== "teacher") {
                            if (isCorrect && isStudentChoice) {
                                containerStyles = "bg-emerald-600 text-white shadow-md";
                                borderRing = "ring-4 ring-emerald-400 ring-offset-2 ring-offset-slate-100";
                            } else if (isCorrect) {
                                containerStyles = "bg-emerald-600 text-white shadow-md";
                                borderRing = "ring-4 ring-emerald-400/80 ring-offset-2 ring-offset-slate-100";
                            } else if (isStudentChoice && !isCorrect) {
                                containerStyles = "bg-red-600 text-white shadow-md";
                                borderRing = "ring-4 ring-red-400 ring-offset-2 ring-offset-slate-100";
                            } else {
                                containerStyles = "bg-slate-200 text-slate-500 opacity-60";
                                borderRing = "border border-slate-300";
                            }
                        } else {
                            containerStyles = `${theme.bg} text-white`;
                            if (isCorrect) {
                                borderRing = "ring-4 ring-white/80 ring-offset-2 ring-offset-slate-800";
                            }
                        }

                        return (
                            <div
                                key={opt.id ?? optIdx}
                                className={`relative flex min-h-[72px] items-center justify-between rounded-xl p-4 transition-all ${containerStyles} ${borderRing}`}
                            >
                                <div className="flex items-center gap-3 pr-2">
                                    <span
                                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/15 text-xl font-black">
                                        {theme.shape}
                                    </span>
                                    <span className="text-base font-bold sm:text-lg">
                                        {opt.optionText}
                                    </span>
                                </div>

                                <div className="flex shrink-0 flex-col items-end gap-1.5">
                                    {isCorrect && (
                                        <span
                                            className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950/80 px-3 py-1 text-xs font-black text-emerald-300 ring-1 ring-emerald-400/50">
                                            <span className="text-sm font-black text-emerald-400">✓</span> Correct Answer
                                        </span>
                                    )}

                                    {isStudentChoice && (
                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black shadow-sm ${
                                                isCorrect
                                                    ? "bg-white text-emerald-800 font-extrabold"
                                                    : "bg-red-950/90 text-red-200 ring-1 ring-red-300"
                                            }`}
                                        >
                                            {isCorrect ? (
                                                <>
                                                    <span className="text-sm font-black text-emerald-600">✓</span> Your
                                                    Answer
                                                </>
                                            ) : (
                                                <>
                                                    <span className="text-sm font-black text-red-400">✕</span> Your
                                                    Answer
                                                </>
                                            )}
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-4">
                    <button
                        type="button"
                        onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
                        disabled={currentIdx === 0}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-40"
                    >
                        ← Previous
                    </button>

                    <span className="text-xs font-semibold text-slate-400">
                        {currentIdx + 1} / {quiz.questions.length}
                    </span>

                    <button
                        type="button"
                        onClick={() => setCurrentIdx((prev) => Math.min(quiz.questions.length - 1, prev + 1))}
                        disabled={currentIdx === quiz.questions.length - 1}
                        className="rounded-lg bg-indigo-600 px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-40"
                    >
                        Next →
                    </button>
                </div>
            </main>
        </div>
    );
}

export default function QuizViewerPage() {
    return (
        <Suspense
            fallback={
                <div className="flex h-screen w-screen items-center justify-center bg-slate-900 text-white font-sans">
                    <div className="flex flex-col items-center gap-3">
                        <div
                            className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"/>
                        <p className="text-sm font-semibold tracking-wide text-slate-300">Loading quiz...</p>
                    </div>
                </div>
            }
        >
            <QuizViewerContent/>
        </Suspense>
    );
}