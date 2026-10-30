"use client";

import React, {Suspense, useCallback, useEffect, useRef, useState} from "react";
import {toast} from "sonner";
import {useParams, useRouter} from "next/navigation";
import Image from "next/image";

interface AnswerOption {
    id: number;
    optionText: string;
}

interface Question {
    id: number;
    questionText: string;
    imageData: File | null;
    options: [AnswerOption, AnswerOption, AnswerOption, AnswerOption];
}

interface Quiz {
    title: string;
    description?: string;
    isPublic?: boolean;
    timeLimit: number;
    questions: Question[];
}

const THEMES = [
    {
        bg: "bg-red-500 hover:bg-red-600 active:bg-red-700",
        border: "border-red-600",
        shape: "▲",
        label: "Red",
        ring: "ring-red-400",
    },
    {
        bg: "bg-blue-600 hover:bg-blue-700 active:bg-blue-800",
        border: "border-blue-700",
        shape: "◆",
        label: "Blue",
        ring: "ring-blue-400",
    },
    {
        bg: "bg-amber-500 hover:bg-amber-600 active:bg-amber-700",
        border: "border-amber-600",
        shape: "●",
        label: "Yellow",
        ring: "ring-amber-400",
    },
    {
        bg: "bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800",
        border: "border-emerald-700",
        shape: "■",
        label: "Green",
        ring: "ring-emerald-400",
    },
] as const;

function QuizPlayContent() {
    const params = useParams();
    const quizId = params?.id as string;
    const router = useRouter();

    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [currentIdx, setCurrentIdx] = useState<number>(0);
    const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});

    const [timeLeft, setTimeLeft] = useState<number>(0);

    const [isFinished, setIsFinished] = useState<boolean>(false);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [resultMessage, setResultMessage] = useState<string | null>(null);

    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const selectedAnswersRef = useRef<Record<number, number>>({});
    selectedAnswersRef.current = selectedAnswers;

    const handleSubmit = useCallback(async (finalAnswers: Record<number, number>) => {
        if (timerRef.current) clearInterval(timerRef.current);
        setIsSubmitting(true);
        const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
        try {
            const backendUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/quiz/submit/${quizId}`;
            const response = await fetch(backendUrl, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({selectedAnswers: finalAnswers}),
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                toast.error(data.message || "Failed to submit quiz");
                return;
            }

            const result = await response.text();
            setResultMessage(result);
            toast.success("Quiz submitted successfully!");
            setIsFinished(true);
        } catch {
            toast.error("Failed to submit quiz");
        } finally {
            setIsSubmitting(false);
        }
    }, [quizId]);

    const handleTimeExpiry = useCallback(() => {
        toast.warning("Time's up! Submitting your answers...");
        handleSubmit(selectedAnswersRef.current);
    }, [handleSubmit]);

    useEffect(() => {
        if (!quizId) return;

        setQuiz(null);
        setCurrentIdx(0);

        const fetchQuiz = async () => {
            setIsLoading(true);
            const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
            const role = typeof window !== "undefined" ? localStorage.getItem("role") : null;

            const backendUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/quiz/${role}/${quizId}`;
            try {
                const res = await fetch(backendUrl, {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                if (res.status === 401) {
                    toast.error("Session Expired. Please login again.");
                    router.push("/auth/login");
                    return;
                }

                if (!res.ok) {
                    const data = await res.json().catch(() => ({}));
                    toast.error(data.message || "Failed to load quiz");
                    return;
                }
                const data: Quiz = await res.json();
                setQuiz(data);
                console.log(data);

                setTimeLeft(data.timeLimit || 60);
            } catch {
                toast.error("Failed to fetch quiz");
            } finally {
                setIsLoading(false);
            }
        };

        fetchQuiz();
    }, [quizId, router]);

    useEffect(() => {
        if (!quiz || isFinished) return;

        if (timerRef.current) clearInterval(timerRef.current);

        timerRef.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timerRef.current as NodeJS.Timeout);
                    handleTimeExpiry();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [quiz, isFinished, handleTimeExpiry]);

    const activeQuestion: Question | undefined = quiz?.questions[currentIdx];

    const hasAnsweredCurrent = Boolean(activeQuestion && selectedAnswers[activeQuestion.id] !== undefined);

    const handleSelectOption = (optionId: number) => {
        if (timeLeft === 0 || !activeQuestion) return;

        setSelectedAnswers((prev) => ({
            ...prev,
            [activeQuestion.id]: optionId,
        }));
    };

    const handleNextQuestion = () => {
        if (!quiz) return;
        if (currentIdx + 1 < quiz.questions.length) {
            setCurrentIdx((prev) => prev + 1);
        } else {
            handleSubmit(selectedAnswers);
        }
    };

    const handlePreviousQuestion = () => {
        if (!quiz) return;
        if (currentIdx > 0)
            setCurrentIdx((prev) => prev - 1);
        else
            return;
    };

    const handleRestart = () => {
        if (quiz) setTimeLeft(quiz.timeLimit || 60);
        setCurrentIdx(0);
        setSelectedAnswers({});
        setResultMessage(null);
        setIsFinished(false);
    };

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


    if (isLoading) {
        return (
            <div className="flex h-screen w-screen items-center justify-center bg-slate-900 text-white font-sans">
                <div className="flex flex-col items-center gap-3">
                    <div
                        className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent"/>
                    <p className="text-sm font-semibold tracking-wide text-slate-300">Loading quiz...</p>
                </div>
            </div>
        );
    }

    if (!quiz || quiz.questions.length === 0) {
        return (
            <div
                className="flex h-screen w-screen flex-col items-center justify-center bg-slate-100 font-sans p-6 text-center">
                <h2 className="text-2xl font-bold text-slate-800">No questions found</h2>
                <p className="mt-2 text-sm text-slate-500">This quiz doesn&#39;t have any questions configured yet.</p>
            </div>
        );
    }

    if (isFinished) {
        return (
            <div
                className="flex min-h-screen w-screen flex-col items-center justify-center bg-slate-950 p-6 font-sans text-white">
                <div
                    className="w-full max-w-2xl rounded-3xl border border-slate-800 bg-slate-900/90 p-8 shadow-2xl backdrop-blur">
                    <div className="text-center">
                        <span
                            className="inline-block rounded-full bg-indigo-500/10 px-4 py-1.5 text-xs font-black tracking-widest text-indigo-400 uppercase">
                            Quiz Completed
                        </span>
                        <h1 className="mt-3 text-3xl font-black text-white md:text-4xl">{quiz.title}</h1>
                        <p className="mt-2 text-sm text-slate-400">{quiz.description || "Here is your result:"}</p>
                    </div>

                    <div className="mt-8 flex justify-center text-center">
                        <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-800/50 p-5">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                Result
                            </span>
                            <p className="mt-2 text-xl font-black text-indigo-400">
                                {resultMessage || `${Object.keys(selectedAnswers).length} / ${quiz.questions.length} answered`}
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 flex gap-3">
                        <button
                            type="button"
                            onClick={handleRestart}
                            className="flex-1 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-700 active:scale-95 shadow-lg shadow-indigo-600/30"
                        >
                            Play Again
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (!activeQuestion) return null;

    const timerPercentage = quiz.timeLimit > 0 ? (timeLeft / quiz.timeLimit) * 100 : 0;
    const isCriticalTime = timeLeft <= 10 && timeLeft > 0;

    const formatTime = (secs: number) => {
        const m = Math.floor(secs / 60).toString().padStart(2, "0");
        const s = (secs % 60).toString().padStart(2, "0");
        return `${m}:${s}`;
    };

    return (
        <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-900 font-sans text-slate-800">
            <header
                className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800 bg-slate-950 px-6 shadow-md">
                <div className="flex items-center gap-3">
                    <span
                        className="rounded bg-indigo-600 px-2.5 py-1 text-xs font-black tracking-widest text-white uppercase">
                        QuizApp!
                    </span>
                    <span className="max-w-xs truncate text-sm font-bold text-slate-200 md:max-w-md">
                        {quiz.title}
                    </span>
                </div>
            </header>

            <main className="flex flex-1 flex-col items-center justify-between overflow-y-auto p-4 md:p-8">
                <div
                    className="flex w-full max-w-5xl items-center justify-between text-xs font-bold px-2">
                    <span className="text-slate-400">
                        Question {currentIdx + 1} of {quiz.questions.length}
                    </span>

                    <span
                        className={`rounded-lg px-2.5 py-1 font-mono text-sm font-black transition-colors ${
                            isCriticalTime
                                ? "bg-red-500/20 text-red-400 border border-red-500/30 animate-pulse"
                                : "bg-slate-800 text-indigo-400 border border-slate-700"
                        }`}
                    >
                        ⏱ {formatTime(timeLeft)}
                    </span>
                </div>

                <div className="w-full max-w-5xl">
                    <div className="rounded-2xl border border-slate-700/60 bg-white p-6 text-center shadow-xl">
                        <h2 className="text-xl font-black text-slate-900 md:text-2xl">
                            {activeQuestion.questionText || "Untitled Question"}
                        </h2>
                    </div>
                </div>

                <div className="w-full max-w-5xl px-2 mt-7">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                            className={`h-full transition-all duration-1000 ease-linear ${
                                isCriticalTime ? "bg-red-500" : "bg-green-400"
                            }`}
                            style={{width: `${timerPercentage}%`}}
                        />
                    </div>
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

                <div className="grid w-full max-w-5xl grid-cols-1 gap-3 pt-4 pb-2 md:grid-cols-2 md:gap-4">
                    {activeQuestion.options.map((opt, optIdx) => {
                        const theme = THEMES[optIdx % THEMES.length];
                        const isSelected = selectedAnswers[activeQuestion.id] === opt.id;

                        const dynamicClasses = theme.bg;
                        let opacityClass = "opacity-100";
                        let ringClass = "";

                        if (hasAnsweredCurrent) {
                            if (isSelected) {
                                ringClass = "ring-4 ring-white shadow-2xl scale-[1.02] z-10";
                            } else {
                                opacityClass = "opacity-35";
                            }
                        }

                        return (
                            <button
                                key={opt.id}
                                type="button"
                                disabled={timeLeft === 0}
                                onClick={() => handleSelectOption(opt.id)}
                                className={`group relative flex min-h-[5.5rem] items-center rounded-2xl p-4 text-left shadow-lg transition-all duration-200 ${dynamicClasses} ${opacityClass} ${ringClass} disabled:cursor-not-allowed`}
                            >
                                <span
                                    className="mr-3 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/20 text-2xl font-black text-white shadow-inner">
                                    {theme.shape}
                                </span>

                                <span className="flex-1 text-base font-bold text-white md:text-lg">
                                    {opt.optionText || `Option ${optIdx + 1}`}
                                </span>
                            </button>
                        );
                    })}
                </div>

                <div className="flex h-12 w-full max-w-5xl justify-between px-2">

                    {(currentIdx >= 0 &&
                        <button
                            type="button"
                            disabled={currentIdx === 0}
                            onClick={handlePreviousQuestion}
                            className="rounded-xl bg-white px-6 py-2.5 text-sm font-black text-slate-900 shadow-md transition hover:bg-slate-200 active:scale-95 disabled:opacity-50"
                        >

                            Previous Question

                        </button>
                    )}


                    {(
                        <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={handleNextQuestion}
                            className="rounded-xl bg-white px-6 py-2.5 text-sm font-black text-slate-900 shadow-md transition hover:bg-slate-200 active:scale-95 disabled:opacity-50"
                        >
                            {isSubmitting
                                ? "Submitting..."
                                : currentIdx + 1 < quiz.questions.length
                                    ? "Next Question →"
                                    : "Submit Quiz 🏆"}
                        </button>
                    )}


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
            <QuizPlayContent/>
        </Suspense>
    );
}