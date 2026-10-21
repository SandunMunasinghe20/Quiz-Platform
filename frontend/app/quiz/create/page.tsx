"use client";

import React, {useEffect, useState} from "react";
import {toast} from "sonner";
import Navbar from "@/app/components/navbar";

interface AnswerOption {
    optionText: string;
    isCorrect: boolean;
}

interface Question {
    questionText: string;
    mediaUrl: string;
    timeLimit: number;
    points: number;
    options: [AnswerOption, AnswerOption, AnswerOption, AnswerOption];
}

interface Quiz {
    title: string;
    description: string;
    isPublic: boolean;
    questions: Question[];
}

const THEMES = [
    {bg: "bg-red-500", border: "border-red-600", shape: "▲", label: "Red"},
    {bg: "bg-blue-600", border: "border-blue-700", shape: "◆", label: "Blue"},
    {bg: "bg-amber-500", border: "border-amber-600", shape: "●", label: "Yellow"},
    {bg: "bg-emerald-600", border: "border-emerald-700", shape: "■", label: "Green"},
] as const;

const createNewQuestion = (): Question => ({
    questionText: "",
    timeLimit: 20,
    mediaUrl: "",
    points: 1000,
    options: [
        {optionText: "", isCorrect: false},
        {optionText: "", isCorrect: false},
        {optionText: "", isCorrect: false},
        {optionText: "", isCorrect: false},
    ],
});

export default function QuizMakerPage() {
    const [quiz, setQuiz] = useState<Quiz>({
        title: "Untitled Quiz",
        description: "",
        isPublic: true,
        questions: [createNewQuestion()],
    });

    const [activeIdx, setActiveIdx] = useState<number>(0);
    const [isSaving, setIsSaving] = useState<boolean>(false);
    const [token, setToken] = useState<string | null>(null);

    useEffect(() => {
        const storedToken = localStorage.getItem("token");
        if (storedToken) setToken(storedToken);
    }, []);

    const currentQ = quiz.questions[activeIdx];

    const handleQuestionTextChange = (val: string) => {
        setQuiz((prev) => {
            const qs = [...prev.questions];
            qs[activeIdx] = {...qs[activeIdx], questionText: val};
            return {...prev, questions: qs};
        });
    };

    const handleOptionChange = (optIdx: number, val: string) => {
        setQuiz((prev) => {
            const qs = [...prev.questions];
            const opts = [...qs[activeIdx].options] as Question["options"];
            opts[optIdx] = {...opts[optIdx], optionText: val};
            qs[activeIdx] = {...qs[activeIdx], options: opts};
            return {...prev, questions: qs};
        });
    };

    const handleToggleCorrect = (optIdx: number) => {
        setQuiz((prev) => {
            const qs = [...prev.questions];
            const opts = [...qs[activeIdx].options] as Question["options"];
            opts[optIdx] = {...opts[optIdx], isCorrect: !opts[optIdx].isCorrect};
            qs[activeIdx] = {...qs[activeIdx], options: opts};
            return {...prev, questions: qs};
        });
    };

    const handleAddQuestion = () => {
        setQuiz((prev) => ({
            ...prev,
            questions: [...prev.questions, createNewQuestion()],
        }));
        setActiveIdx(quiz.questions.length);
    };

    const handleDuplicate = (idx: number, e: React.MouseEvent) => {
        e.stopPropagation();
        const cloned: Question = {
            ...quiz.questions[idx],
            options: quiz.questions[idx].options.map((o) => ({...o})) as Question["options"],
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

    const handleSaveQuiz = async () => {
        if (!quiz.title.trim()) {
            toast.error("Please provide a quiz title.");
            return;
        }

        const missingQuestionText = quiz.questions.some((q) => !q.questionText.trim());
        if (missingQuestionText) {
            toast.error("All questions must have a question title.");
            return;
        }

        const missingCorrectAnswer = quiz.questions.some(
            (q) => !q.options.some((o) => o.isCorrect)
        );
        if (missingCorrectAnswer) {
            toast.error("Every question must have at least one correct answer.");
            return;
        }

        setIsSaving(true);
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL;

        try {
            const response = await fetch(`${backendUrl}/api/quiz`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(token ? {Authorization: `Bearer ${token}`} : {}),
                },
                body: JSON.stringify(quiz),
            });

            if (!response.ok) {
                let errMessage = "Failed to save quiz";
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
            toast.success(msg || "Quiz created successfully!");
        } catch {
            toast.error("Network error while saving quiz.");
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div>
            <Navbar/>
            <div className="flex h-screen w-screen flex-col overflow-hidden bg-slate-100 font-sans text-slate-800">
                <header
                    className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
                    <div className="flex items-center gap-3">
          <span className="rounded bg-indigo-600 px-2.5 py-1 text-xs font-black tracking-widest text-white uppercase">
            Quiz! Maker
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
                            onClick={handleSaveQuiz}
                            disabled={isSaving}
                            className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-bold text-white shadow transition hover:bg-emerald-700 active:scale-95 disabled:opacity-50"
                        >
                            {isSaving ? "Saving..." : "Save Quiz"}
                        </button>
                    </div>
                </header>

                <div className="flex flex-1 overflow-hidden">
                    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-3">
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
                                        <span>{idx + 1}. Quiz</span>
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
                                                        : THEMES[optIdx].bg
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

                    <main className="flex flex-1 flex-col items-center justify-between overflow-y-auto p-6 md:p-10">
                        <div className="w-full max-w-4xl">
                            <input
                                type="text"
                                value={currentQ.questionText}
                                onChange={(e) => handleQuestionTextChange(e.target.value)}
                                placeholder="Start typing your question here..."
                                className="w-full rounded-2xl border border-slate-200 bg-white p-5 text-center text-xl font-bold shadow-sm transition focus:border-indigo-600 focus:outline-none focus:ring-4 focus:ring-indigo-100"
                            />
                        </div>

                        <div
                            className="my-4 flex h-48 w-80 flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white/60 text-slate-400 shadow-inner">
                            <span className="text-4xl">🖼️</span>
                            <span className="mt-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Media Preview
            </span>
                        </div>

                        <div className="grid w-full max-w-5xl grid-cols-1 gap-4 md:grid-cols-2">
                            {currentQ.options.map((opt, optIdx) => {
                                const theme = THEMES[optIdx];
                                return (
                                    <div
                                        key={optIdx}
                                        className={`relative flex items-center rounded-xl p-4 shadow-md transition ${theme.bg}`}
                                    >
                  <span
                      className="mr-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-black/20 text-xl font-black text-white">
                    {theme.shape}
                  </span>

                                        <input
                                            type="text"
                                            value={opt.optionText}
                                            onChange={(e) => handleOptionChange(optIdx, e.target.value)}
                                            placeholder={`Answer option ${optIdx + 1}`}
                                            className="w-full bg-transparent text-lg font-semibold text-white placeholder-white/70 focus:outline-none"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => handleToggleCorrect(optIdx)}
                                            title={opt.isCorrect ? "Marked as correct" : "Mark as correct"}
                                            className={`ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 transition ${
                                                opt.isCorrect
                                                    ? "border-white bg-white text-emerald-600 shadow"
                                                    : "border-white/50 bg-transparent text-transparent hover:border-white"
                                            }`}
                                        >
                                            ✓
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </main>

                    <aside className="w-64 shrink-0 border-l border-slate-200 bg-white p-5 shadow-sm space-y-6">
                        <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                            Question Settings
                        </h3>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-600">Time Limit</label>
                            <select
                                value={currentQ.timeLimit}
                                onChange={(e) => {
                                    const limit = Number(e.target.value);
                                    setQuiz((prev) => {
                                        const qs = [...prev.questions];
                                        qs[activeIdx] = {...qs[activeIdx], timeLimit: limit};
                                        return {...prev, questions: qs};
                                    });
                                }}
                                className="w-full rounded-lg border border-slate-300 p-2 text-sm font-semibold focus:border-indigo-600 focus:outline-none"
                            >
                                <option value={5}>5 seconds</option>
                                <option value={10}>10 seconds</option>
                                <option value={20}>20 seconds</option>
                                <option value={30}>30 seconds</option>
                                <option value={60}>60 seconds</option>
                            </select>
                        </div>

                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-600">Points Multiplier</label>
                            <select
                                value={currentQ.points}
                                onChange={(e) => {
                                    const pts = Number(e.target.value);
                                    setQuiz((prev) => {
                                        const qs = [...prev.questions];
                                        qs[activeIdx] = {...qs[activeIdx], points: pts};
                                        return {...prev, questions: qs};
                                    });
                                }}
                                className="w-full rounded-lg border border-slate-300 p-2 text-sm font-semibold focus:border-indigo-600 focus:outline-none"
                            >
                                <option value={0}>0 points (No points)</option>
                                <option value={1000}>1,000 points (Standard)</option>
                                <option value={2000}>2,000 points (Double)</option>
                            </select>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                            <label className="text-xs font-bold text-slate-600">Public Quiz</label>
                            <input
                                type="checkbox"
                                checked={quiz.isPublic}
                                onChange={(e) => setQuiz((prev) => ({...prev, isPublic: e.target.checked}))}
                                className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                            />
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
                                Correct Option:{" "}
                                {currentQ.options.some((o) => o.isCorrect) ? (
                                    <span className="font-semibold text-emerald-600">Selected</span>
                                ) : (
                                    <span className="font-semibold text-red-600">None chosen</span>
                                )}
                            </div>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}