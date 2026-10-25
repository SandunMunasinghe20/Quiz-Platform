"use client";

import {useEffect, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";

export default function Navbar() {
    const router = useRouter();

    const [token, setToken] = useState<string | null>(null);
    const [role, setRole] = useState<string | null>(null);
    const [hasMounted, setHasMounted] = useState(false);

    useEffect(() => {
        setHasMounted(true);
        setToken(localStorage.getItem("token"));
        setRole(localStorage.getItem("role"));
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        setToken(null);
        setRole(null);
        router.push("/auth/login");
    };

    return (
        <nav className="w-full bg-[#46178f] border-b border-purple-900/40 px-6 py-3 shadow-md">
            <div className="max-w-7xl mx-auto flex items-center justify-between">
                <Link
                    href="/"
                    className="text-white text-2xl font-black tracking-wide hover:opacity-90 transition"
                >
                    QuizApp
                </Link>

                <div className="flex items-center gap-4">
                    {hasMounted && role === "student" && (
                        <>
                            <Link
                                href="/"
                                className="text-white/90 hover:text-white font-semibold text-sm transition"
                            >
                                Join Quiz
                            </Link>
                            <Link
                                href="/quiz/view/my-quizzes"
                                className="text-white/90 hover:text-white font-semibold text-sm transition"
                            >
                                My Scores
                            </Link>
                        </>
                    )}

                    {hasMounted && role === "teacher" && (
                        <>
                            <Link
                                href="/quiz/view/my-quizzes"
                                className="text-white/90 hover:text-white font-semibold text-sm transition"
                            >
                                My Quizzes
                            </Link>
                            <Link
                                href="/quiz/create"
                                className="bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-bold px-4 py-2 rounded-lg transition shadow"
                            >
                                + Create Quiz
                            </Link>
                        </>
                    )}S

                    {!hasMounted ? (
                        <div className="h-8 w-24"/>
                    ) : token ? (
                        <div className="flex items-center gap-3 ml-2 border-l border-purple-400/30 pl-4">
                            <span
                                className="text-xs uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-white/10 text-purple-200">
                                {role}
                            </span>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="bg-white/10 hover:bg-white/20 text-white text-sm font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="flex items-center gap-3">
                            <Link
                                href="/auth/login"
                                className="text-white hover:text-white/80 font-semibold text-sm transition"
                            >
                                Log In
                            </Link>
                            <Link
                                href="/auth/register"
                                className="bg-white text-[#46178f] hover:bg-gray-100 font-bold text-sm px-4 py-2 rounded-lg transition shadow"
                            >
                                Sign Up
                            </Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
}