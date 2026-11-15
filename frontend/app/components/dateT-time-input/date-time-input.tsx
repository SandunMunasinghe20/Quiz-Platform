import React, {useEffect, useState} from "react";

const getMinDateTime = (): string => {
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - tzOffset).toISOString().slice(0, 16);
};

interface AnswerOption {
    id?: number;
    optionText: string;
    isCorrect: boolean;
}

interface Question {
    questionText: string;
    points: number;
    imageData: File | null;
    options: [AnswerOption, AnswerOption, AnswerOption, AnswerOption];
}

export interface Quiz {
    title: string;
    description: string;
    isPublic: boolean;
    timeLimit: number;
    batch: string;
    allowAnswerReview: boolean;
    numOfAttemptsAllowed: number;
    scheduledTime: string | null;
    questions: Question[];
}

interface Props {
    quiz: Quiz;
    setQuiz: React.Dispatch<React.SetStateAction<Quiz>>;
}

export default function ScheduledTimeInput({quiz, setQuiz}: Props) {
    const [timeError, setTimeError] = useState<string>("");
    const [minDateTime, setMinDateTime] = useState<string>("");

    useEffect(() => {
        setMinDateTime(getMinDateTime());
    }, []);
    
    const handleDateTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;

        if (!val) {
            setTimeError("");
            setQuiz((prev) => ({
                ...prev,
                scheduledTime: null,
                isPublic: true,
            }));
            return;
        }

        const selectedDate = new Date(val);
        const currentDate = new Date();

        if (selectedDate.getTime() <= currentDate.getTime()) {
            setTimeError("Please pick a time that is in the future.");
        } else {
            setTimeError("");
        }

        setQuiz((prev) => ({
            ...prev,
            scheduledTime: val,
            isPublic: false,
        }));
    };

    return (
        <div className="relative">
            <input
                type="datetime-local"
                min={getMinDateTime()}
                value={quiz.scheduledTime || ""}
                onChange={handleDateTimeChange}
                className={`w-full rounded-lg border p-2 text-sm font-semibold focus:outline-none ${
                    timeError
                        ? "border-red-500 focus:border-red-600"
                        : "border-slate-300 focus:border-indigo-600"
                }`}
            />
            {timeError && (
                <p className="mt-1 text-xs font-medium text-red-500">{timeError}</p>
            )}
        </div>
    );
}