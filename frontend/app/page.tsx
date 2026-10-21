"use client";

import {useState} from "react";
import {useRouter} from "next/navigation";
import Navbar from "@/app/components/navbar";

export default function HomePage() {
    const router = useRouter();
    const [quizId, setQuizId] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedId = quizId.trim();

        if (trimmedId) {
            setLoading(true);
            router.push(`/quiz/view/${trimmedId}`);
        }
    };

    return (
        <div>
            <Navbar/>

            <div className="min-h-screen flex flex-col items-center justify-center bg-[#46178f] p-5 font-sans">
                <h1 className="text-white text-5xl font-extrabold mb-6 tracking-wide drop-shadow-md">
                    QuizApp
                </h1>

                <div className="bg-white p-7 rounded-xl w-full max-w-xs shadow-2xl text-center">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                        <input
                            type="text"
                            placeholder="Enter Quiz ID"
                            value={quizId}
                            onChange={(e) => setQuizId(e.target.value)}
                            disabled={loading}
                            autoFocus
                            className="w-full p-3 text-gray-700 font-bold text-center border-2 border-gray-300 rounded-lg outline-none focus:border-[#46178f] focus:ring-2 focus:ring-[#46178f]/20 transition disabled:bg-gray-100 disabled:cursor-not-allowed"
                        />
                        <button
                            type="submit"
                            disabled={loading || !quizId.trim()}
                            className="w-full p-3 bg-neutral-900 hover:bg-neutral-800 active:scale-[0.98] text-white text-base font-bold rounded-lg transition duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                        >
                            {loading ? "Loading..." : "Join Quiz"}
                        </button>
                    </form>
                </div>
            </div>

        </div>
    );
}