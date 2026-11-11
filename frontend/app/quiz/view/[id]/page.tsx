"use client";

import React, {Suspense, useEffect, useState} from "react";
import {toast} from "sonner";
import {useParams, useRouter} from "next/navigation";
import Link from "next/link";
import Navbar from "@/app/components/navbar";
import Image from "next/image";
import QuizOption from "@/app/components/quiz-option-card/quiz-option-card";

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
    title?: string;
    description?: string;
    batch: string;
    isPublic: boolean;
    allowAnswerReview: boolean;
    numOfAttemptsAllowed: number;
    scheduledTime: string;
    score?: number;
    totalQuestions?: number;
    submittedAt?: string;
    timeLimit: number;
    submittedAnswers?: Record<string | number, number>;
    questions: Question[];
}

function QuizViewerContent() {
    const params = useParams();
    const quizId = params?.id as string;
    const router = useRouter();

    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [currentIdx, setCurrentIdx] = useState<number>(0);
    const [error, setError] = useState<string>("");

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
                    toast.error(data.message);
                    setError(data.message);
                    return;
                }

                const data: Quiz = await res.json();
                setQuiz(data);
                console.log(data);
            } catch (error) {
                setError("Failed to fetch quiz");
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
                    <h2 className="mt-3 text-xl font-bold text-slate-800">{error}</h2>

                    <Link
                        href="/quiz/view/my-quizzes"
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
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
                    <div>
                        <div className="flex items-center gap-2">
                            <span
                                className="rounded bg-indigo-100 px-2.5 py-0.5 text-xs font-bold uppercase text-indigo-700">
                                {role === "teacher" ? "Teacher Preview" : "Review Submission"}
                            </span>
                            <span className="text-xs text-slate-400">ID: #{quiz.quizId ?? quizId}</span>
                            {role === "student" && (
                                <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                                    Score: {quiz.score}%
                                </span>
                            )}
                        </div>
                        <h1 className="mt-1 text-2xl font-black text-slate-900">
                            {quiz.title}
                        </h1>

                    </div>

                    <div className="flex items-center gap-3">
                        {role === "teacher" && (
                            <Link
                                href={`/quiz/edit/${quizId}`}
                                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-sm transition hover:bg-slate-50"
                            >
                                Edit Quiz
                            </Link>
                        )}
                    </div>
                </div>
            </div>

            <div className="mx-auto flex w-full max-w-full flex-1 flex-col gap-6 p-4 sm:p-6 lg:flex-row">

                <main
                    className="flex flex-1 flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div>
                        <div className="flex items-center justify-between text-s font-bold text-slate-500">
                            {quiz.timeLimit && (
                                <span>Time Limit: {quiz.timeLimit} Seconds</span>
                            )}
                        </div>

                        <div className="my-6 rounded-xl border border-slate-100 bg-slate-50 p-6 text-center">
                            <h2 className="text-xl font-black text-slate-800 md:text-2xl">
                                {activeQuestion.questionText || "Untitled Question"}
                            </h2>
                        </div>

                        {activeQuestion.imageData && (
                            <div className="relative mx-auto my-6 flex justify-center">
                                <Image
                                    src={formatImageData(activeQuestion.imageData)}
                                    alt={activeQuestion.questionText || "Question visual reference"}
                                    width={600}
                                    height={400}
                                    className="max-h-[380px] rounded-lg object-contain"
                                    priority={false}
                                    unoptimized
                                />
                            </div>
                        )}

                        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                            {(activeQuestion.options ?? []).map((opt, optIdx) => {
                                const optionLabel = String.fromCharCode(65 + optIdx);
                                const isCorrect = Boolean(opt.isCorrect);
                                const isStudentChoice = userSelectedOptionId === opt.id;

                                return (
                                    <QuizOption
                                        key={opt.id ?? optIdx}
                                        label={optionLabel}
                                        text={opt.optionText}
                                        isSelected={isStudentChoice}
                                        isCorrect={isCorrect}
                                        showResult={true}
                                        disabled={true}
                                    />
                                );
                            })}
                        </div>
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

                <aside className="w-full shrink-0 lg:w-72">
                    <div className="sticky top-6 flex flex-col gap-4">
                        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all">

                            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                                <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase">
                                    Questions
                                </h3>
                                <span
                                    className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                    {quiz.questions.length} total
                </span>
                            </div>

                            <div
                                className="grid max-h-[55vh] grid-cols-4 gap-2 overflow-y-auto pr-1 sm:grid-cols-6 lg:grid-cols-4">
                                {quiz.questions.map((q, idx) => {
                                    const selectedOpt = quiz.submittedAnswers?.[q.id];
                                    const correctOpt = q.options?.find((o) => o.isCorrect)?.id;
                                    const isAnswerCorrect = selectedOpt !== undefined && selectedOpt === correctOpt;
                                    const isActive = currentIdx === idx;

                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => setCurrentIdx(idx)}
                                            className={`group relative flex h-10 w-full items-center justify-center rounded-xl text-xs font-bold transition-all duration-150 active:scale-95 ${
                                                isActive
                                                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 ring-2 ring-indigo-500 ring-offset-2"
                                                    : "bg-slate-50 text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-slate-200/60"
                                            }`}
                                        >
                                            <span>{idx + 1}</span>

                                            {quiz.submittedAnswers && (
                                                <span
                                                    className={`absolute top-1.5 right-1.5 h-2 w-2 rounded-full ring-2 ring-white ${
                                                        isAnswerCorrect ? "bg-emerald-500" : "bg-rose-500"
                                                    }`}
                                                />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>

                            {quiz.submittedAnswers && (
                                <div
                                    className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] font-semibold text-slate-500">
                                    <div className="flex items-center gap-1.5">
                                        <span className="h-2 w-2 rounded-full bg-emerald-500"/>
                                        <span>Correct</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <span className="h-2 w-2 rounded-full bg-rose-500"/>
                                        <span>Incorrect</span>
                                    </div>
                                </div>
                            )}

                            <div className="mt-4 border-t border-slate-100 pt-3">
                                <div
                                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs border border-slate-100">
                                    <span className="font-medium text-slate-500">Attempts Allowed</span>
                                    <span className="font-bold text-slate-800">
                                        {quiz.numOfAttemptsAllowed > 0 ? quiz.numOfAttemptsAllowed : 0}
                                    </span>
                                </div>
                                <div
                                    className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs border border-slate-100">
                                    <span className="font-medium text-slate-500">Batch</span>
                                    <span className="font-bold text-slate-800">
                                        {quiz.batch.toUpperCase()}
                                    </span>
                                </div>

                                {quiz.isPublic &&
                                    <div
                                        className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2 text-xs border border-slate-100">
                                        <span className="font-medium text-slate-500">Public</span>
                                        <span className="font-bold text-slate-800">
                                        {quiz.isPublic ? "True" : "False"}
                                    </span>
                                    </div>
                                }

                                {quiz.scheduledTime && (
                                    <div className="flex items-center justify-between rounded-lg p-2">
                                        <span className="text-xs font-medium text-slate-500">Scheduled:</span>
                                        <div className="flex flex-col text-right">
                                          <span className="text-xs font-bold text-slate-800">
                                            {new Date(quiz.scheduledTime).toLocaleDateString("en-US", {
                                                weekday: "short",
                                                month: "short",
                                                day: "numeric",
                                                year: "numeric",
                                            })}
                                          </span>
                                            <span className="text-xs font-semibold text-slate-500">
                                            {new Date(quiz.scheduledTime).toLocaleTimeString("en-US", {
                                                hour: "numeric",
                                                minute: "2-digit",
                                                hour12: true,
                                            })}
                                          </span>
                                        </div>
                                    </div>
                                )}

                            </div>
                        </div>
                    </div>
                </aside>

            </div>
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