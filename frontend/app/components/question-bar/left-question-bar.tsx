import React from "react";
import {Quiz, THEMES} from "@/app/components/types/quiz";

interface QuestionBarProps {
    quiz: Quiz;
    activeIdx: number;
    setActiveIdx: (index: number) => void;
    handleDuplicate: (index: number, e: React.MouseEvent<HTMLButtonElement>) => void;
    handleAddQuestion: () => void;
    handleDelete: (index: number, e: React.MouseEvent<HTMLButtonElement>) => void;
}

export default function LeftQuestionBar({
                                            quiz,
                                            activeIdx,
                                            setActiveIdx,
                                            handleDuplicate,
                                            handleAddQuestion,
                                            handleDelete,
                                        }: QuestionBarProps) {
    return (
        <aside className="hidden lg:flex w-56 xl:w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-3">
            <div className="flex-1 space-y-3 overflow-y-auto pr-1">
                {quiz.questions.map((q, idx) => (
                    <div
                        key={q.id ?? idx}
                        onClick={() => setActiveIdx(idx)}
                        className={`group relative flex cursor-pointer flex-col gap-2 rounded-xl border-2 p-3 transition ${
                            activeIdx === idx
                                ? "border-indigo-600 bg-indigo-50/40 shadow-sm"
                                : "border-slate-200 bg-white hover:border-slate-300"
                        }`}
                    >
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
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
                                    type="button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDuplicate(idx, e);
                                    }}
                                    title="Duplicate"
                                    className="rounded p-1 hover:bg-slate-200 text-xs"
                                >
                                    📋
                                </button>
                                {quiz.questions.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDelete(idx, e);
                                        }}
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
                type="button"
                onClick={handleAddQuestion}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-indigo-500 py-2.5 text-sm font-bold text-indigo-600 transition hover:bg-indigo-50"
            >
                + Add Question
            </button>
        </aside>
    );
}