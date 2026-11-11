"use client";

import {useEffect, useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import ConfirmDialog from "@/app/components/confirm-dialog/confirm-dialog";

export default function Navbar() {
    const router = useRouter();

    const [token, setToken] = useState<string | null>(null);
    const [role, setRole] = useState<string | null>(null);
    const [hasMounted, setHasMounted] = useState(false);
    const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);


    useEffect(() => {
        setHasMounted(true);
        setToken(localStorage.getItem("token"));
        setRole(localStorage.getItem("role"));
    }, []);


    const handleConfirmLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        setToken(null);
        setRole(null);
        setShowLogoutConfirm(false);
        router.push("/auth/login");
    };

    return (
        <>
            <nav className="w-full bg-[#46178f] border-b border-purple-900/40 px-6 py-3 shadow-md">
                <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
                    <Link
                        href="/"
                        className="text-white text-2xl font-black tracking-wide hover:opacity-90 transition shrink-0"
                    >
                        QuizApp
                    </Link>


                    <div className="flex items-center gap-4 shrink-0">
                        {hasMounted && (
                            <>
                                <Link
                                    href="/quiz/view/my-quizzes"
                                    className="text-white/90 hover:text-white font-semibold text-sm transition"
                                >
                                    {role == "student" ? "My Scores" : "View Quizzes"}
                                </Link>
                            </>
                        )}


                        {!hasMounted ? (
                            <div className="h-8 w-24"/>
                        ) : token ? (
                            <div className="flex items-center gap-3 ml-2 border-l border-purple-400/30 pl-4">
                                <button
                                    type="button"
                                    onClick={() => setShowLogoutConfirm(true)}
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

            {showLogoutConfirm && (
                <ConfirmDialog
                    title={"Confirm Sign Out"}
                    message={" Are you sure you want to log out of QuizApp?"}
                    onCancel={setShowLogoutConfirm}
                    onConfirm={handleConfirmLogout}

                />
            )}
        </>
    );
}