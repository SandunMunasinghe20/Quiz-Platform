import ScheduledTimeInput from "@/app/components/dateT-time-input/date-time-input";
import {Quiz} from "@/app/components/types/quiz";
import React from "react";


interface RightQuestionBarProps {
    quiz: Quiz;
    activeIdx: number;
    setQuiz: React.Dispatch<React.SetStateAction<Quiz>>;
}


export default function RightQuestionBar({
                                             quiz,
                                             activeIdx,
                                             setQuiz
                                         }: RightQuestionBarProps) {


    const currentQ = quiz.questions[activeIdx];
    const filledOptionsCount = currentQ
        ? currentQ.options.filter((o) => o.optionText.trim() !== "").length
        : 0;

    return (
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

    );
}