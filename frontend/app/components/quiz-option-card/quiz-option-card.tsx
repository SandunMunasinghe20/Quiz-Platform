"use client";

import React from "react";

export interface QuizOptionProps {
    label: string;
    text: string;
    isSelected?: boolean;
    isCorrect?: boolean;
    showResult?: boolean;
    disabled?: boolean;
    onClick?: () => void;
}

export default function QuizOption({
                                       label,
                                       text,
                                       isSelected = false,
                                       isCorrect = false,
                                       showResult = false,
                                       disabled = false,
                                       onClick,
                                   }: QuizOptionProps) {
    const getContainerStyles = () => {
        if (showResult) {
            if (isCorrect && isSelected) {
                return "border-emerald-600 bg-emerald-50/70 text-emerald-950 ring-1 ring-emerald-600 shadow-sm";
            }
            if (isCorrect) {
                return "border-emerald-500 bg-emerald-50/40 text-emerald-950 shadow-sm";
            }
            if (isSelected && !isCorrect) {
                return "border-rose-300 bg-rose-50/40 text-rose-950 shadow-sm";
            }
            return "border-slate-200 bg-white/70 text-slate-400 opacity-60";
        }

        if (isSelected) {
            return "border-blue-600 bg-blue-50/50 text-blue-900 shadow-[0_2px_12px_rgba(37,99,235,0.08)] ring-1 ring-blue-600";
        }

        return "border-slate-200/90 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50/60 shadow-sm";
    };

    const getBadgeStyles = () => {
        if (showResult) {
            if (isCorrect) return "bg-emerald-600 text-white";
            if (isSelected && !isCorrect) return "bg-rose-500 text-white";
            return "bg-slate-100 text-slate-400";
        }

        if (isSelected) {
            return "bg-blue-600 text-white";
        }

        return "bg-slate-100 text-slate-600 group-hover:bg-slate-200";
    };

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled || showResult}
            className={`group relative flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left transition-all duration-150 ${getContainerStyles()} ${
                disabled || showResult ? "cursor-default" : "cursor-pointer"
            }`}
        >
            <div className="flex items-center gap-3.5">
                <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold transition-colors ${getBadgeStyles()}`}
                >
                    {label}
                </span>

                <span className="text-sm font-semibold tracking-tight">{text}</span>
            </div>

            {showResult && isCorrect && isSelected && (
                <span
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-semibold text-white shadow-2xs"
                >
                    <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="3"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                    </svg>
                    Your Answer
                </span>
            )}

            {showResult && isCorrect && !isSelected && (
                <span
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-xs font-semibold text-emerald-800"
                >
                    <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="3"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7"/>
                    </svg>
                    Correct Answer
                </span>
            )}

            {showResult && isSelected && !isCorrect && (
                <span
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-rose-100/80 px-2.5 py-0.5 text-xs font-semibold text-rose-700"
                >
                    <svg
                        className="h-3.5 w-3.5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="3"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                    Your Answer
                </span>
            )}
        </button>
    );
}