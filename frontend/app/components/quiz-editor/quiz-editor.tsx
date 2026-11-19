"use client";

import React, {useEffect, useMemo, useState} from "react";
import {toast} from "sonner";
import Navbar from "@/app/components/navbar";
import {useRouter} from "next/navigation";
import moment from "moment";
import LoadingSpinner from "@/app/components/loading-spinner/loading-spinner";
import {createNewQuestion, Question, Quiz} from "@/app/components/types/quiz";
import {FileUploader} from "react-drag-drop-files";
import ScheduledTimeInput from "@/app/components/dateT-time-input/date-time-input";

interface QuizEditorProps {
    quizId?: string;
}

const THEMES = [
    {bg: "bg-red-500", border: "border-red-600", shape: "▲", label: "Red"},
    {bg: "bg-blue-600", border: "border-blue-700", shape: "◆", label: "Blue"},
    {bg: "bg-amber-500", border: "border-amber-600", shape: "●", label: "Yellow"},
    {bg: "bg-emerald-600", border: "border-emerald-700", shape: "■", label: "Green"},
    {bg: "bg-purple-600", border: "border-purple-700", shape: "★", label: "Purple"},
] as const;

const fileTypes = ["jpg", "png", "gif"];

const getDefaultQuiz = (): Quiz => ({
    title: "Untitled Quiz",
    description: "",
    isPublic: true,
    batch: "E20",
    timeLimit: 60,
    allowAnswerReview: true,
    numOfAttemptsAllowed: 1,
    scheduledTime: null,
    questions: [createNewQuestion()],
});

export default function QuizEditor({quizId}: QuizEditorProps) {
    const isEditMode = Boolean(quizId);
    const router = useRouter();

    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(isEditMode);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [isGeneratingQuestion, setIsGeneratingQuestion] = useState<boolean>(false);
    const [activeIdx, setActiveIdx] = useState<number>(0);
    const [topic, setTopic] = useState<string>("");
    const [questionCount, setQuestionCount] = useState<number>(4);
    const [optionCount, setOptionCount] = useState<number>(4);
    const [quiz, setQuiz] = useState<Quiz>(getDefaultQuiz);

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        if (storedToken) {
            setToken(storedToken);
        } else {
            toast.error("Session Expired. Please login first.");
            router.push("/login");
        }
    }, [router]);

    useEffect(() => {
        if (!isEditMode || !token || !quizId) return;

        const fetchQuiz = async () => {
            setIsLoading(true);
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/quiz/teacher/${quizId}`, {
                    method: "GET",
                    headers: {Authorization: `Bearer ${token}`},
                });

                if (res.status === 401) {
                    toast.error("Session Expired. Please login first.");
                    router.push("/login");
                    return;
                }
                if (!res.ok) {
                    const err = await res.json();
                    toast.error(err.message || "Failed to fetch quiz");
                    return;
                }

                const data = await res.json();
                setQuiz({
                    ...data,
                    isPublic: Boolean(data.isPublic),
                    batch: data.batch ? data.batch.toUpperCase() : "E20",
                    numOfAttemptsAllowed: data.numOfAttemptsAllowed || 1,
                    questions: data.questions?.length
                        ? data.questions.map((q: Partial<Question>) => createNewQuestion(q))
                        : [createNewQuestion()],
                });
            } catch {
                toast.error("Failed to fetch quiz data.");
            } finally {
                setIsLoading(false);
            }
        };

        fetchQuiz();
    }, [isEditMode, token, quizId, router]);

    const currentQ = quiz.questions[activeIdx] ?? quiz.questions[0];

    const previewUrl = useMemo(() => {
        if (currentQ?.imageData) return URL.createObjectURL(currentQ.imageData);
        if (currentQ?.imageUrl) return currentQ.imageUrl;
        return null;
    }, [currentQ?.imageData, currentQ?.imageUrl]);

    useEffect(() => {
        return () => {
            if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    const generateQuizWithAi = async () => {
        if (!token) return;
        if (!topic.trim()) {
            toast.error("Please enter a topic.");
            return;
        }

        try {
            setIsGeneratingQuestion(true);
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/groq/ai`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    topic: topic.trim(),
                    questionCount: Number(questionCount),
                    optionCount: Number(optionCount),
                })
            });

            if (!response.ok) {
                if (response.status === 401) {
                    toast.error("Login Session Expired. Please Login Again.");
                    router.push("/login");
                    return;
                }
                const error = await response.json();
                toast.error(error.message || "AI failed to generate question.");
                return;
            }

            const data = await response.json();
            const generatedList = Array.isArray(data) ? data : [data];
            const newQuestions: Question[] = generatedList.map((q) => {
                const mappedOptions = (q.options || []).map((opt: { optionText: string; isCorrect: boolean }) => ({
                    id: undefined,
                    optionText: opt.optionText ?? "",
                    isCorrect: Boolean(opt.isCorrect),
                })) as Question["options"];

                return {
                    ...createNewQuestion(q),
                    id: undefined,
                    questionText: q.questionText ?? "",
                    options: mappedOptions,
                    answerCount: mappedOptions.filter((o) => o.isCorrect).length,
                };
            });


            setQuiz((prev) => {
                const isFirstEmpty =
                    prev.questions.length === 1 &&
                    !prev.questions[0].questionText.trim() &&
                    prev.questions[0].options.every((o) => !o.optionText.trim());

                const updatedQuestions = isFirstEmpty
                    ? newQuestions
                    : [...prev.questions, ...newQuestions];

                setActiveIdx(isFirstEmpty ? 0 : prev.questions.length);
                return {...prev, questions: updatedQuestions};
            });

            setTopic("");
            toast.success(`${newQuestions.length} AI question(s) loaded!`);
        } catch {
            toast.error("Failed to generate question.");
        } finally {
            setIsGeneratingQuestion(false);
        }
    };

    const updateQuestion = (updater: (q: Question) => Question) => {
        setQuiz((prev) => {
            const qs = [...prev.questions];
            qs[activeIdx] = updater(qs[activeIdx]);
            return {...prev, questions: qs};
        });
    };

    const handleImageChange = (file: File | null) =>
        updateQuestion((q) => ({...q, imageData: file, imageUrl: null}));

    const handleRemoveImage = () =>
        updateQuestion((q) => ({...q, imageData: null, imageUrl: null}));

    const handleQuestionTextChange = (val: string) =>
        updateQuestion((q) => ({...q, questionText: val}));

    const handleOptionChange = (optIdx: number, val: string) =>
        updateQuestion((q) => {
            const opts = [...q.options] as Question["options"];
            opts[optIdx] = {...opts[optIdx], optionText: val};
            return {...q, options: opts};
        });

    const handleToggleCorrect = (optIdx: number) =>
        updateQuestion((q) => {
            const opts = [...q.options] as Question["options"];
            opts[optIdx] = {...opts[optIdx], isCorrect: !opts[optIdx].isCorrect};
            return {...q, options: opts, answerCount: opts.filter((o) => o.isCorrect).length};
        });

    const handleAddQuestion = () => {
        setQuiz((prev) => ({...prev, questions: [...prev.questions, createNewQuestion()]}));
        setActiveIdx(quiz.questions.length);
    };

    const handleAddOption = () => {
        if (currentQ.options.length >= 5) return;
        updateQuestion((q) => ({
            ...q,
            options: [...q.options, {optionText: "", isCorrect: false}] as Question["options"],
        }));
    };

    const handleRemoveOption = (optIdx: number) => {
        if (currentQ.options.length <= 2) return;
        updateQuestion((q) => {
            const opts = q.options.filter((_, i) => i !== optIdx) as Question["options"];
            return {
                ...q,
                options: opts,
                answerCount: opts.filter((o) => o.isCorrect).length,
            };
        });
    };

    const handleDuplicate = (idx: number, e: React.MouseEvent) => {
        e.stopPropagation();
        const cloned: Question = {
            ...quiz.questions[idx],
            id: undefined,
            options: quiz.questions[idx].options.map((o) => ({...o, id: undefined})) as Question["options"],
        };
        setQuiz((prev) => {
            const qs = [...prev.questions];
            qs.splice(idx + 1, 0, cloned);
            return {...prev, questions: qs};
        });
        setActiveIdx(idx + 1);
    };

    const handleDelete = (idx: number, e: React.MouseEvent) => {
        e.stopPropagation();
        if (quiz.questions.length <= 1) return;
        setQuiz((prev) => ({
            ...prev,
            questions: prev.questions.filter((_, i) => i !== idx),
        }));
        setActiveIdx((prev) => (prev >= idx && prev > 0 ? prev - 1 : 0));
    };

    const fileToByteArray = async (file: File): Promise<number[]> => {
        const arrayBuffer = await file.arrayBuffer();
        return Array.from(new Uint8Array(arrayBuffer));
    };

    const handleSubmit = async () => {
        if (!quiz.title.trim()) return toast.error("Please provide a quiz title.");
        if (quiz.timeLimit <= 0 || isNaN(quiz.timeLimit)) {
            return toast.error("Please enter a valid time limit in seconds.");
        }
        if (quiz.scheduledTime && moment().isAfter(moment(quiz.scheduledTime))) {
            return toast.error("Scheduled Time Already Expired");
        }
        if (quiz.questions.some((q) => !q.questionText.trim())) {
            return toast.error("All questions must have a question title.");
        }
        if (quiz.questions.some((q) => q.options.filter((o) => o.optionText?.trim()).length < 2)) {
            return toast.error("Every question must have minimum 2 options filled out.");
        }
        if (quiz.questions.some((q) => !q.options.some((o) => o.optionText?.trim() && o.isCorrect))) {
            return toast.error("Every question must have at least one valid correct answer.");
        }

        setIsSaving(true);
        try {
            const questionsPayload = await Promise.all(
                quiz.questions.map(async (q) => {
                    const validOptions = q.options.filter((o) => o.optionText?.trim());
                    return {
                        ...(isEditMode ? {id: q.id, imageUrl: q.imageUrl || null} : {}),
                        questionText: q.questionText.trim(),
                        points: q.points,
                        answerCount: validOptions.filter((o) => o.isCorrect).length,
                        imageData: q.imageData ? await fileToByteArray(q.imageData) : null,
                        options: validOptions,
                    };
                })
            );

            const payload = {
                ...(isEditMode ? {id: quiz.id} : {}),
                title: quiz.title,
                description: quiz.description,
                isPublic: Boolean(quiz.isPublic),
                allowAnswerReview: Boolean(quiz.allowAnswerReview),
                timeLimit: quiz.timeLimit,
                questions: questionsPayload,
                batch: quiz.batch,
                scheduledTime: quiz.scheduledTime,
                numOfAttemptsAllowed: quiz.numOfAttemptsAllowed,
            };

            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/quiz`, {
                method: isEditMode ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? {Authorization: `Bearer ${token}`} : {}),
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                let errMessage = `Failed to ${isEditMode ? "update" : "save"} quiz`;
                try {
                    const errData = await response.json();
                    errMessage = errData.message || JSON.stringify(errData);
                } catch {
                    errMessage = await response.text();
                }
                toast.error(errMessage);
                return;
            }

            const msg = await response.text();
            toast.success(msg || (isEditMode ? "Quiz updated successfully!" : "Quiz created successfully!"));

            if (!isEditMode) {
                setQuiz(getDefaultQuiz());
                setActiveIdx(0);
            }
        } catch {
            toast.error(`Network error while ${isEditMode ? "updating" : "saving"} quiz.`);
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <LoadingSpinner message="Loading Quiz..." subMessage="Please wait a moment..."/>;
    if (isSaving) return <LoadingSpinner message={isEditMode ? "Updating Quiz..." : "Saving Quiz..."}/>;
    if (isGeneratingQuestion) {
        return <LoadingSpinner message="Generating question..." subMessage="Please wait a moment..."/>;
    }

    const filledOptionsCount = currentQ.options.filter((o) => o.optionText.trim()).length;

    return (
        <div>
            <Navbar/>

            <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-100 font-sans text-slate-800">
                <header
                    className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
                    <div className="flex items-center gap-3">
                        <span
                            className="rounded bg-indigo-600 px-2.5 py-1 text-xs font-black tracking-widest text-white uppercase">
                            {isEditMode ? "Edit Quiz" : "Quiz Title"}
                        </span>
                        <input
                            type="text"
                            value={quiz.title}
                            onChange={(e) => setQuiz((prev) => ({...prev, title: e.target.value}))}
                            placeholder="Enter quiz title..."
                            className="rounded border border-transparent px-2 py-1 text-lg font-bold text-slate-800 transition hover:border-slate-300 focus:border-indigo-600 focus:outline-none"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleSubmit}
                            disabled={isSaving}
                            className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow transition hover:bg-emerald-700 active:scale-95 disabled:opacity-50"
                        >
                            {isSaving
                                ? isEditMode ? "Updating..." : "Saving..."
                                : isEditMode ? "Update Quiz" : "Save Quiz"}
                        </button>
                    </div>
                </header>

                <div className="flex flex-1 overflow-hidden">
                    <aside
                        className="hidden lg:flex w-56 xl:w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-3">
                        <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                            {quiz.questions.map((q, idx) => (
                                <div
                                    key={idx}
                                    onClick={() => setActiveIdx(idx)}
                                    className={`group relative flex cursor-pointer flex-col gap-2 rounded-xl border-2 p-3 transition ${
                                        activeIdx === idx
                                            ? "border-indigo-600 bg-indigo-50/40 shadow-sm"
                                            : "border-slate-200 bg-white hover:border-slate-300"
                                    }`}
                                >
                                    <div
                                        className="flex items-center justify-between text-xs font-semibold text-slate-500">
                                        <span className="flex items-center gap-1.5">
                                            {idx + 1}. Quiz
                                            {(q.imageData || q.imageUrl) && (
                                                <span title="Image attached" className="text-indigo-600">
                                                    📷
                                                </span>
                                            )}
                                        </span>
                                        <div className="flex gap-1 opacity-0 transition group-hover:opacity-100">
                                            <button
                                                onClick={(e) => handleDuplicate(idx, e)}
                                                title="Duplicate"
                                                className="rounded p-1 hover:bg-slate-200 text-xs"
                                            >
                                                📋
                                            </button>
                                            {quiz.questions.length > 1 && (
                                                <button
                                                    onClick={(e) => handleDelete(idx, e)}
                                                    title="Delete"
                                                    className="rounded p-1 hover:bg-red-100 text-red-600 text-xs"
                                                >
                                                    🗑️
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="line-clamp-2 min-h-6 text-xs font-medium text-slate-700">
                                        {q.questionText || "Untitled question"}
                                    </div>

                                    <div className="grid grid-cols-2 gap-1.5 pt-1">
                                        {q.options.map((opt, optIdx) => (
                                            <div
                                                key={optIdx}
                                                className={`h-2.5 rounded-sm ${
                                                    opt.isCorrect
                                                        ? "bg-emerald-500 ring-2 ring-emerald-600 ring-offset-1"
                                                        : (THEMES[optIdx]?.bg ?? "bg-slate-400")
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            onClick={handleAddQuestion}
                            className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-indigo-500 py-2.5 text-sm font-bold text-indigo-600 transition hover:bg-indigo-50"
                        >
                            + Add Question
                        </button>
                    </aside>

                    <main
                        className="flex flex-1 flex-col items-center justify-between overflow-y-auto p-6 md:p-10 gap-6">
                        <div className="w-full max-w-4xl">
                            <textarea
                                key={activeIdx}
                                rows={1}
                                value={currentQ.questionText}
                                ref={(el) => {
                                    if (el) {
                                        el.style.height = "auto";
                                        el.style.height = `${el.scrollHeight}px`;
                                    }
                                }}
                                onChange={(e) => {
                                    handleQuestionTextChange(e.target.value);
                                    e.target.style.height = "auto";
                                    e.target.style.height = `${e.target.scrollHeight}px`;
                                }}
                                placeholder="Start typing your question here..."
                                className="w-full resize-none overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 text-center text-xl font-bold leading-relaxed text-slate-800 shadow-sm transition-all focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                            />
                        </div>

                        <div className="w-full max-w-4xl">
                            <div
                                className="flex flex-col sm:flex-row sm:items-center gap-2 rounded-2xl border border-indigo-200/80 bg-white p-2 shadow-sm transition-all focus-within:border-indigo-600 focus-within:ring-4 focus-within:ring-indigo-100">

                                <div className="flex flex-1 items-center gap-2 px-2 py-1">
                                    <span
                                        className="shrink-0 text-indigo-600 font-bold text-sm flex items-center gap-1.5">
                                        ✨ AI Topic
                                    </span>
                                    <input
                                        type="text"
                                        value={topic}
                                        onChange={(e) => setTopic(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter") {
                                                e.preventDefault();
                                                generateQuizWithAi();
                                            }
                                        }}
                                        placeholder="Type topic (e.g., Data Structures, World War II)..."
                                        className="w-full bg-transparent text-sm font-medium text-slate-700 placeholder-slate-400 focus:outline-none"
                                    />
                                </div>

                                <div className="h-px w-full bg-slate-200 sm:h-7 sm:w-px"/>

                                <div
                                    className="flex flex-wrap sm:flex-nowrap items-center justify-between sm:justify-end gap-2 px-1 sm:px-0">

                                    <div className="relative flex items-center">
                                        <select
                                            aria-label="Question Count"
                                            value={questionCount}
                                            onChange={(e) => setQuestionCount(Number(e.target.value))}
                                            className="appearance-none cursor-pointer rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3 pr-8 text-xs font-bold text-slate-700 transition hover:bg-slate-100 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                                        >
                                            <option value={1}>1 Question</option>
                                            <option value={2}>2 Questions</option>
                                            <option value={3}>3 Questions</option>
                                            <option value={4}>4 Questions</option>
                                            <option value={5}>5 Questions</option>
                                            <option value={10}>10 Questions</option>
                                        </select>
                                        <svg
                                            className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-slate-500"
                                            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
                                        </svg>
                                    </div>

                                    <div className="relative flex items-center">
                                        <select
                                            aria-label="Option Count"
                                            value={optionCount}
                                            onChange={(e) => setOptionCount(Number(e.target.value))}
                                            className="appearance-none cursor-pointer rounded-xl border border-slate-200 bg-slate-50 py-2 pl-3 pr-8 text-xs font-bold text-slate-700 transition hover:bg-slate-100 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                                        >
                                            <option value={2}>2 Options</option>
                                            <option value={3}>3 Options</option>
                                            <option value={4}>4 Options</option>
                                            <option value={5}>5 Options</option>
                                        </select>
                                        <svg
                                            className="pointer-events-none absolute right-2.5 h-3.5 w-3.5 text-slate-500"
                                            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7"/>
                                        </svg>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={generateQuizWithAi}
                                        disabled={isGeneratingQuestion}
                                        className="ml-auto sm:ml-0 shrink-0 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:bg-indigo-700 active:scale-95 disabled:opacity-50"
                                    >
                                        Generate
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="w-full max-w-xl flex flex-col items-center justify-center my-auto">
                            {previewUrl ? (
                                <div
                                    className="relative group w-full h-56 md:h-64 rounded-2xl border-2 border-slate-200 bg-white shadow-sm overflow-hidden flex items-center justify-center">
                                    <img
                                        src={previewUrl}
                                        alt="Uploaded Preview"
                                        className="w-full h-full object-contain p-3"
                                    />
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        aria-label="Remove image"
                                        className="absolute top-3 right-3 rounded-full bg-slate-900/70 p-2 text-white shadow backdrop-blur-sm transition hover:bg-slate-900 focus:outline-none"
                                    >
                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth="2"
                                                d="M6 18L18 6M6 6l12 12"
                                            />
                                        </svg>
                                    </button>
                                </div>
                            ) : (
                                <div
                                    className="w-full h-52 md:h-56 rounded-2xl border-2 border-dashed border-slate-300 bg-white p-4 transition-colors hover:border-indigo-500 hover:bg-slate-50 shadow-sm flex items-center justify-center text-center">
                                    <FileUploader
                                        key={activeIdx}
                                        handleChange={handleImageChange}
                                        name={`file-${activeIdx}`}
                                        types={fileTypes}
                                        classes="w-full h-full flex flex-col items-center justify-center cursor-pointer"
                                    >
                                        <div className="flex flex-col items-center pointer-events-none space-y-2">
                                            <div
                                                className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                                                <svg
                                                    className="w-6 h-6"
                                                    fill="none"
                                                    stroke="currentColor"
                                                    viewBox="0 0 24 24"
                                                >
                                                    <path
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                        strokeWidth="1.75"
                                                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                                                    />
                                                </svg>
                                            </div>
                                            <div className="text-sm font-semibold text-slate-700">
                                                <span className="text-indigo-600">Upload an image</span> for this
                                                question
                                            </div>
                                            <span className="text-xs text-slate-400">PNG, JPG, or GIF up to 5MB</span>
                                        </div>
                                    </FileUploader>
                                </div>
                            )}
                        </div>

                        <div className="w-full max-w-5xl space-y-4">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                {currentQ.options.map((opt, optIdx) => (
                                    <div
                                        key={optIdx}
                                        className={`group relative flex min-h-[64px] items-center gap-3.5 rounded-xl border p-3.5 transition-all duration-150 ${
                                            opt.isCorrect
                                                ? "border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500 shadow-sm"
                                                : "border-slate-200/90 bg-white hover:border-slate-300 hover:bg-slate-50/50 shadow-sm"
                                        }`}
                                    >
                                        <span
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-colors ${
                                                opt.isCorrect
                                                    ? "bg-emerald-600 text-white"
                                                    : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
                                            }`}
                                        >
                                            {String.fromCharCode(65 + optIdx)}
                                        </span>

                                        <textarea
                                            rows={1}
                                            value={opt.optionText}
                                            ref={(el) => {
                                                if (el) {
                                                    el.style.height = "auto";
                                                    el.style.height = `${el.scrollHeight}px`;
                                                }
                                            }}
                                            onChange={(e) => {
                                                handleOptionChange(optIdx, e.target.value);
                                                e.target.style.height = "auto";
                                                e.target.style.height = `${e.target.scrollHeight}px`;
                                            }}
                                            placeholder={`Option ${String.fromCharCode(65 + optIdx)}...`}
                                            className="min-w-0 flex-1 resize-none overflow-hidden bg-transparent py-1 text-sm font-semibold tracking-tight text-slate-800 placeholder-slate-400 focus:outline-none"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => handleToggleCorrect(optIdx)}
                                            title={opt.isCorrect ? "Correct answer (click to deselect)" : "Click to mark as correct"}
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-all duration-150 ${
                                                opt.isCorrect
                                                    ? "border-emerald-600 bg-emerald-600 text-white shadow-sm hover:bg-emerald-700"
                                                    : "border-slate-300 bg-white text-transparent hover:border-slate-400 hover:text-slate-300"
                                            }`}
                                        >
                                            <svg
                                                className="h-4 w-4 stroke-[3]"
                                                fill="none"
                                                viewBox="0 0 24 24"
                                                stroke="currentColor"
                                            >
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                                            </svg>
                                        </button>

                                        {currentQ.options.length > 2 && (
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveOption(optIdx)}
                                                title="Remove option"
                                                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-400 opacity-0 transition hover:bg-red-50 hover:text-red-600 group-hover:opacity-100"
                                            >
                                                ✕
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>

                            {currentQ.options.length < 5 && (
                                <button
                                    type="button"
                                    onClick={handleAddOption}
                                    className="flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-slate-300 bg-white/60 py-3 text-sm font-bold text-slate-600 transition hover:border-indigo-500 hover:bg-indigo-50/40 hover:text-indigo-600"
                                >
                                    + Add Option ({currentQ.options.length}/5)
                                </button>
                            )}
                        </div>
                    </main>

                    <aside
                        className="hidden lg:block w-64 shrink-0 border-l border-slate-200 bg-white p-5 shadow-sm space-y-6 overflow-y-auto">
                        <div>
                            <h3 className="text-xs font-black uppercase tracking-wider text-slate-400 mb-4">
                                Quiz Settings
                            </h3>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-slate-600">
                                    Time Limit (seconds)
                                </label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        min={5}
                                        step={5}
                                        value={quiz.timeLimit}
                                        onChange={(e) => {
                                            const val = Math.max(0, parseInt(e.target.value, 10) || 0);
                                            setQuiz((prev) => ({...prev, timeLimit: val}));
                                        }}
                                        placeholder="e.g. 60"
                                        className="w-full rounded-lg border border-slate-300 p-2 text-sm font-semibold focus:border-indigo-600 focus:outline-none"
                                    />
                                    <span className="absolute right-3 top-2 text-xs font-bold text-slate-400">
                                        sec
                                    </span>
                                </div>
                                <p className="text-[11px] text-slate-400">
                                    Total: {Math.floor(quiz.timeLimit / 60)}m {quiz.timeLimit % 60}s
                                </p>
                            </div>

                            <div className="flex items-center justify-between pt-4">
                                <label className="text-sm font-bold text-slate-600">Public Quiz</label>
                                <input
                                    type="checkbox"
                                    checked={Boolean(quiz.isPublic)}
                                    onChange={(e) => setQuiz((prev) => ({
                                        ...prev,
                                        isPublic: e.target.checked,
                                        scheduledTime: null,
                                    }))}
                                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                            </div>
                            <div className="flex items-center justify-between pt-4">
                                <label className="text-sm font-bold text-slate-600">Allow Answer Review</label>
                                <input
                                    type="checkbox"
                                    checked={quiz.allowAnswerReview}
                                    onChange={(e) =>
                                        setQuiz((prev) => ({
                                            ...prev,
                                            allowAnswerReview: e.target.checked,
                                        }))
                                    }
                                    className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                />
                            </div>
                        </div>

                        <div className="text-sm font-bold flex items-center justify-between">
                            Quiz For:
                            <select
                                value={quiz.batch}
                                onChange={(e) => setQuiz({...quiz, batch: e.target.value})}
                                className="rounded border border-slate-300 p-1 text-sm font-medium focus:border-indigo-600 focus:outline-none"
                            >
                                <option value="E20">E 20</option>
                                <option value="E21">E 21</option>
                                <option value="E22">E 22</option>
                                <option value="E23">E 23</option>
                                <option value="E24">E 24</option>
                                <option value="E25">E 25</option>
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-600">
                                Attempts Allowed
                            </label>
                            <div className="relative">
                                <input
                                    type="number"
                                    min={1}
                                    step={1}
                                    value={quiz.numOfAttemptsAllowed || 1}
                                    onChange={(e) => {
                                        const val = e.target.value === "" ? 1 : Number(e.target.value);
                                        setQuiz((prev) => ({...prev, numOfAttemptsAllowed: val}));
                                    }}
                                    placeholder="e.g. 3"
                                    className="w-full rounded-lg border border-slate-300 p-2 text-sm font-semibold focus:border-indigo-600 focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-600">
                                Schedule Quiz (Date & Time)
                            </label>
                            <div className="relative">
                                <ScheduledTimeInput quiz={quiz} setQuiz={setQuiz}/>
                            </div>
                        </div>

                        <hr className="border-slate-200"/>

                        <div className="rounded-lg bg-slate-50 p-3 text-xs space-y-1.5 text-slate-600">
                            <div className="font-bold text-slate-700">Checklist</div>
                            <div>
                                Question Text:{" "}
                                {currentQ.questionText.trim() ? (
                                    <span className="font-semibold text-emerald-600">Set</span>
                                ) : (
                                    <span className="font-semibold text-amber-600">Empty</span>
                                )}
                            </div>
                            <div>
                                Image:{" "}
                                {currentQ.imageData || currentQ.imageUrl ? (
                                    <span className="font-semibold text-emerald-600">Attached</span>
                                ) : (
                                    <span className="font-semibold text-slate-400">None</span>
                                )}
                            </div>
                            <div>
                                Correct Option:{" "}
                                {currentQ.options.some((o) => o.optionText.trim() && o.isCorrect) ? (
                                    <span className="font-semibold text-emerald-600">Selected</span>
                                ) : (
                                    <span className="font-semibold text-red-600">None chosen</span>
                                )}
                            </div>
                            <div>
                                Options Filled:{" "}
                                {filledOptionsCount >= 2 ? (
                                    <span className="font-semibold text-emerald-600">
                                        {filledOptionsCount} / {currentQ.options.length}
                                    </span>
                                ) : (
                                    <span className="font-semibold text-red-600">
                                        {filledOptionsCount} / 2 (Min 2 required)
                                    </span>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}