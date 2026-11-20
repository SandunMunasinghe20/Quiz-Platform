"use client";

import React, {Suspense, useCallback, useEffect, useRef, useState} from "react";
import {toast} from "sonner";
import {useParams, useRouter} from "next/navigation";
import Image from "next/image";
import Navbar from "@/app/components/navbar";
import QuizOption from "@/app/components/quiz-option-card/quiz-option-card";
import Link from "next/link";
import LoadingSpinner from "@/app/components/loading-spinner/loading-spinner";

interface AnswerOption {
    id: number;
    optionText: string;
}

interface Question {
    id: number;
    questionText: string;
    imageData: File | null;
    answerCount: number;
    options: [AnswerOption, AnswerOption, AnswerOption, AnswerOption];
}

interface Quiz {
    title: string;
    description?: string;
    isPublic?: boolean;
    timeLimit: number;
    expiresAt?: string;
    attemptsRemaining: number;
    questions: Question[];
}

interface SavedQuizProgress {
    selectedAnswers: Record<number, number[]>;
    currentIdx: number;
    expiresAt: number; // Epoch ms
    pendingSubmission?: boolean;
}

function QuizPlayContent() {
    const params = useParams();
    const quizId = params?.id as string;
    const router = useRouter();

    const STORAGE_KEY = `quiz_progress_${quizId}`;

    const [quiz, setQuiz] = useState<Quiz | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [currentIdx, setCurrentIdx] = useState<number>(0);
    const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number[]>>({});
    const [expiresAt, setExpiresAt] = useState<number | null>(null);
    const [timeLeft, setTimeLeft] = useState<number>(0);

    const [isHydrated, setIsHydrated] = useState<boolean>(false);
    const [isOnline, setIsOnline] = useState<boolean>(true);
    const [pendingSubmission, setPendingSubmission] = useState<boolean>(false);
    const [submitFailed, setSubmitFailed] = useState<boolean>(false);

    const [isFinished, setIsFinished] = useState<boolean>(false);
    const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
    const [resultMessage, setResultMessage] = useState<string | null>(null);
    const [errorTitle, setErrorTitle] = useState<string>("");
    const [errorMessage, setErrorMessage] = useState<string | null>(null);


    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const isSubmittingRef = useRef<boolean>(false);
    const selectedAnswersRef = useRef<Record<number, number[]>>({});
    selectedAnswersRef.current = selectedAnswers;

    useEffect(() => {
        if (typeof window === "undefined") return;
        setIsOnline(navigator.onLine);

        const handleOnline = () => {
            setIsOnline(true);
            toast.success("Connection restored.");
        };
        const handleOffline = () => {
            setIsOnline(false);
            toast.error("Connection lost. Your answers are saved locally.");
        };

        window.addEventListener("online", handleOnline);
        window.addEventListener("offline", handleOffline);
        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    useEffect(() => {
        if (!quiz || isFinished || quiz.attemptsRemaining === 0) return;

        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = "";
        };

        window.addEventListener("beforeunload", handleBeforeUnload);
        return () => window.removeEventListener("beforeunload", handleBeforeUnload);
    }, [quiz, isFinished]);

    const handleSubmit = useCallback(async (finalAnswers: Record<number, number[]>) => {
        if (quiz?.attemptsRemaining == 0 || isSubmittingRef.current)
            return;

        if (timerRef.current) clearInterval(timerRef.current);

        if (typeof navigator !== "undefined" && !navigator.onLine) {
            setPendingSubmission(true);
            setSubmitFailed(true);
            toast.warning("You are offline. Your quiz will auto-submit once reconnected.");
            return;
        }

        isSubmittingRef.current = true;
        setIsSubmitting(true);
        setSubmitFailed(false);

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

            if (response.status === 401) {
                toast.error("Session expired. Please login again.");
                router.push("/auth/login");
                return;
            }

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                setSubmitFailed(true);
                toast.error(data.message || "Failed to submit quiz");
                return;
            }

            const result = await response.text();
            localStorage.removeItem(STORAGE_KEY);
            setPendingSubmission(false);
            setResultMessage(result);
            toast.success("Quiz submitted successfully!");
            setIsFinished(true);
        } catch {
            setSubmitFailed(true);
            setPendingSubmission(true);
            toast.error("Network error while submitting. Your progress is safe—retrying when online.");
        } finally {
            isSubmittingRef.current = false;
            setIsSubmitting(false);
        }
    }, [quiz?.attemptsRemaining, quizId, router, STORAGE_KEY]);

    useEffect(() => {
        if (isOnline && pendingSubmission && !isFinished && !isSubmitting) {
            handleSubmit(selectedAnswersRef.current);
        }
    }, [isOnline, pendingSubmission, isFinished, isSubmitting, handleSubmit]);


    const handleTimeExpiry = useCallback(() => {
        toast.warning("Time's up! Submitting your answers...");
        handleSubmit(selectedAnswersRef.current);
    }, [handleSubmit]);

    useEffect(() => {
        if (!quizId) return;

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
                    setErrorMessage(data.message);
                    setErrorTitle(data.topic);
                    return;
                }

                const data: Quiz = await res.json();
                setQuiz(data);

                const rawSaved = localStorage.getItem(STORAGE_KEY);
                let restoredAnswers: Record<number, number[]> = {};
                let restoredIdx = 0;
                let deadline: number;
                let wasPending = false;

                if (rawSaved) {
                    try {
                        const parsed: SavedQuizProgress = JSON.parse(rawSaved);
                        restoredAnswers = parsed.selectedAnswers || {};
                        restoredIdx =
                            parsed.currentIdx >= 0 && parsed.currentIdx < data.questions.length
                                ? parsed.currentIdx
                                : 0;
                        deadline =
                            parsed.expiresAt ||
                            (data.expiresAt
                                ? new Date(data.expiresAt).getTime()
                                : Date.now() + (data.timeLimit || 60) * 1000);
                        wasPending = Boolean(parsed.pendingSubmission);
                    } catch {
                        deadline = Date.now() + (data.timeLimit || 60) * 1000;
                    }
                } else {
                    deadline = data.expiresAt
                        ? new Date(data.expiresAt).getTime()
                        : Date.now() + (data.timeLimit || 60) * 1000;
                }

                const remaining = Math.max(0, Math.floor((deadline - Date.now()) / 1000));

                setSelectedAnswers(restoredAnswers);
                setCurrentIdx(restoredIdx);
                setExpiresAt(deadline);
                setTimeLeft(remaining);
                setPendingSubmission(wasPending);
                setIsHydrated(true);

                if (remaining === 0 && data.attemptsRemaining > 0)
                    setPendingSubmission(true);

            } catch {
                toast.error("Failed to fetch quiz. Check your internet connection.");
                setErrorTitle("Connection Error");
                setErrorMessage("Unable to reach the server. Please check your network and refresh.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchQuiz();
    }, [quizId, router, STORAGE_KEY]);

    useEffect(() => {
        if (!isHydrated || !quizId || !expiresAt || isFinished) return;

        const payload: SavedQuizProgress = {
            selectedAnswers,
            currentIdx,
            expiresAt,
            pendingSubmission,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    }, [isHydrated, quizId, selectedAnswers, currentIdx, expiresAt, pendingSubmission, isFinished, STORAGE_KEY]);


    useEffect(() => {
        if (!quiz || !expiresAt || isFinished || quiz.attemptsRemaining === 0) return;

        if (timerRef.current) clearInterval(timerRef.current);

        timerRef.current = setInterval(() => {
            const remaining = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
            setTimeLeft(remaining);

            if (remaining <= 0) {
                clearInterval(timerRef.current as NodeJS.Timeout);
                handleTimeExpiry();
            }
        }, 1000);

        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, [quiz, expiresAt, isFinished, handleTimeExpiry]);


    const activeQuestion: Question | undefined = quiz?.questions[currentIdx];

    const handleSelectOption = (optionId: number) => {
        if (timeLeft === 0 || !activeQuestion) return;

        const maxAllowed = activeQuestion.answerCount || 1;

        setSelectedAnswers((prev) => {
            const currentSelected = prev[activeQuestion.id] ?? [];
            const isAlreadySelected = currentSelected.includes(optionId);

            let updatedSelected: number[];

            if (isAlreadySelected) {
                updatedSelected = currentSelected.filter((id) => id !== optionId);
            } else if (maxAllowed === 1) {
                updatedSelected = [optionId];
            } else if (currentSelected.length < maxAllowed) {
                updatedSelected = [...currentSelected, optionId];
            } else {
                toast.info(`You can only select up to ${maxAllowed} answers.`);
                return prev;
            }

            if (updatedSelected.length === 0) {
                const {[activeQuestion.id]: _, ...rest} = prev;
                return rest;
            }

            return {
                ...prev,
                [activeQuestion.id]: updatedSelected,
            };
        });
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
            <LoadingSpinner message={"Loading quiz.."}/>
        );
    }

    if (!quiz || quiz.questions.length === 0) {
        return (
            <div>
                <Navbar/>
                <div
                    className="flex h-screen w-screen flex-col items-center justify-center bg-slate-100 font-sans p-6 text-center">
                    <h2 className="text-2xl font-bold text-slate-800">{errorTitle}.</h2>
                    <p className="mt-2 text-sm text-slate-500">{errorMessage}.</p>
                </div>
            </div>

        );
    }

    if (quiz.attemptsRemaining === 0) {
        return (
            <div>
                <Navbar/>
                <div className="min-h-screen w-full flex items-center justify-center p-4 bg-[#46178f]">

                    <div
                        className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl flex flex-col items-center text-center">
                        <h2 className="text-xl font-bold text-neutral-900 mb-2">
                            No Attempts Left.
                        </h2>

                        <p className="text-sm text-neutral-500 mb-6">
                            You have used all allowed attempts.
                        </p>

                        <Link
                            href={`/quiz/view/${quizId}`}
                            className="w-full p-3 bg-emerald-500 hover:bg-emerald-600 active:scale-[0.98] text-white font-bold rounded-lg transition duration-150 shadow"
                        >
                            View Quiz
                        </Link>
                    </div>
                </div>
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
                            onClick={() => router.push("/")}
                            className="flex-1 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-700 active:scale-95 shadow-lg shadow-indigo-600/30"
                        >
                            Go To Homepage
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
        <div className="flex min-h-screen flex-col bg-slate-50 font-sans text-slate-800">
            <Navbar/>

            {(!isOnline || submitFailed) && (
                <div className="bg-amber-500 px-4 py-2.5 text-center text-xs font-bold text-white shadow-xs">
                    {!isOnline
                        ? "⚠️ You are offline. Your answers are saved locally and will submit automatically once reconnected."
                        : "⚠️ Submission failed due to a connection issue. Click 'Retry Submit' below."}
                </div>
            )}
            
            <main className="mx-auto flex w-full max-w-full flex-1 flex-col justify-between p-4 sm:p-6 lg:p-8">
                <div>
                    <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
                        <div
                            className="flex items-center justify-between border-b border-slate-100 bg-slate-50/60 px-6 py-3.5">

                            <h2 className="max-w-sm truncate text-xl font-extrabold text-slate-800 sm:max-w-md sm:text-base">
                                {quiz.title || "Untitled Quiz"}
                            </h2>
                            <div className="flex flex-col items-start text-left">

                                <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
                                Question {currentIdx + 1} of {quiz.questions.length}
                              </span>

                            </div>

                            <div className="flex flex-col items-end gap-1.5">
                                <div
                                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold transition-all shadow-2xs ${
                                        isCriticalTime
                                            ? "animate-pulse border border-rose-300 bg-rose-50 text-rose-600 ring-2 ring-rose-200"
                                            : "border border-slate-200 bg-white text-slate-700"
                                    }`}
                                >
                                    <span>⏱</span>
                                    <span>{formatTime(timeLeft)}</span>
                                </div>

                                <div className="h-1 w-20 overflow-hidden rounded-full bg-slate-200">
                                    <div
                                        className={`h-full transition-all duration-1000 ease-linear ${
                                            isCriticalTime ? "bg-rose-500" : "bg-blue-600"
                                        }`}
                                        style={{
                                            width: `${Math.min(100, Math.max(0, timerPercentage))}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="p-6 text-center sm:p-10">
                            <h3 className="text-xl font-bold text-slate-900 sm:text-2xl">
                                {activeQuestion.questionText || "Untitled Question"}
                            </h3>
                        </div>
                    </div>

                    {activeQuestion.imageData && (
                        <div className="relative mx-auto my-6 flex justify-center">
                            <Image
                                src={formatImageData(activeQuestion.imageData)}
                                alt={activeQuestion.questionText || "Question visual reference"}
                                width={500}
                                height={320}
                                className="rounded-xl border border-slate-200 object-contain shadow-xs"
                                priority={false}
                                unoptimized
                            />
                        </div>
                    )}

                    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {activeQuestion.options.map((opt, optIdx) => {
                            const optionLabel = String.fromCharCode(65 + optIdx);
                            const isSelected = selectedAnswers[activeQuestion.id]?.includes(opt.id) ?? false;

                            return (
                                <QuizOption
                                    key={opt.id}
                                    label={optionLabel}
                                    text={opt.optionText || `Option ${optionLabel}`}
                                    isSelected={isSelected}
                                    showResult={false}
                                    disabled={timeLeft === 0}
                                    onClick={() => handleSelectOption(opt.id)}
                                />
                            );
                        })}
                    </div>
                </div>

                <div className="mt-8 flex items-center justify-between border-t border-slate-200/80 pt-4">
                    <button
                        type="button"
                        disabled={currentIdx === 0}
                        onClick={handlePreviousQuestion}
                        className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        ← Previous
                    </button>

                    <button
                        type="button"
                        disabled={isSubmitting || quiz.attemptsRemaining == 0}
                        onClick={handleNextQuestion}
                        className="rounded-xl bg-blue-600 px-6 py-2.5 text-xs font-bold text-white shadow-xs shadow-blue-500/20 transition hover:bg-blue-700 active:scale-95 disabled:opacity-50"
                    >
                        {isSubmitting
                            ? "Submitting..."
                            : currentIdx + 1 < quiz.questions.length
                                ? "Next Question →"
                                : "Submit Quiz"}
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
            <QuizPlayContent/>
        </Suspense>
    );
}