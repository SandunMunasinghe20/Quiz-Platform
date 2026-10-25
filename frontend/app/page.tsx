"use client";

import {useEffect, useState} from "react";
import {useRouter} from "next/navigation";
import Navbar from "@/app/components/navbar";

export default function HomePage() {
    const router = useRouter();
    const [quizId, setQuizId] = useState("");
    const [loading, setLoading] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);

    const [role] = useState<string | null>(() => {
        if (typeof window !== 'undefined')
            return localStorage.getItem("role");
        return null;
    });

    const [token] = useState<string | null>(() => {
        if (typeof window !== 'undefined')
            return localStorage.getItem("token");
        return null;
    });

    useEffect(() => {

        if (!token) {
            router.replace("/auth/login");
            return;
        }

        try {
            const payload = JSON.parse(atob(token.split(".")[1]));
            if (payload.exp * 1000 < Date.now()) {
                localStorage.removeItem("token");
                router.replace("/auth/login");
                return;
            }
        } catch {
            localStorage.removeItem("token");
            router.replace("/auth/login");
            return;
        }

        setCheckingAuth(false);
    }, [router]);


    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedId = quizId.trim();

        if (trimmedId) {
            setLoading(true);
            router.push(`/quiz/play/${trimmedId}`);
        }
    };

    if (checkingAuth) {
        return null;
    }

    return (
        <div>
            <Navbar/>

            <div className="min-h-screen flex flex-col items-center justify-center bg-[#46178f] p-5 font-sans">
                <h1 className="text-white text-5xl font-extrabold mb-6 tracking-wide drop-shadow-md">
                    QuizApp
                </h1>

                {role == "student" && (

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
                )}
            </div>

        </div>
    );
}