export interface AnswerOption {
    id?: number;
    optionText: string;
    isCorrect: boolean;
}

export interface Question {
    id?: number;
    questionText: string;
    points: number;
    imageData?: File | null;
    imageUrl?: string | null;
    answerCount: number;
    options: [AnswerOption, AnswerOption, AnswerOption, AnswerOption];
}

export interface Quiz {
    id?: number;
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

export const createNewQuestion = (data?: Partial<Question>): Question => ({
    id: data?.id,
    questionText: data?.questionText || "",
    imageData: null,
    imageUrl: data?.imageUrl || null,
    points: data?.points ?? 1000,
    answerCount: data?.answerCount ?? 0,
    options: (data?.options && data.options.length === 4
        ? data.options.map((opt) => ({
            id: opt.id,
            optionText: opt.optionText || "",
            isCorrect: Boolean(opt.isCorrect),
        }))
        : [
            {optionText: "", isCorrect: false},
            {optionText: "", isCorrect: false},
            {optionText: "", isCorrect: false},
            {optionText: "", isCorrect: false},
        ]) as Question["options"],
});

export const THEMES = [
    {bg: "bg-red-500", border: "border-red-600", shape: "▲", label: "Red"},
    {bg: "bg-blue-600", border: "border-blue-700", shape: "◆", label: "Blue"},
    {bg: "bg-amber-500", border: "border-amber-600", shape: "●", label: "Yellow"},
    {bg: "bg-emerald-600", border: "border-emerald-700", shape: "■", label: "Green"},
    {bg: "bg-purple-600", border: "border-purple-700", shape: "★", label: "Purple"},
] as const;
