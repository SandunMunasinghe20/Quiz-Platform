"use client";

import {FormEvent, useState} from "react";
import {toast} from "sonner";
import Link from "next/link";

type UserRole = "STUDENT" | "TEACHER";

export default function RegisterPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<UserRole>("STUDENT");
    const [isLoading, setIsLoading] = useState(false);

    function isValidEmail(val: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
        return emailRegex.test(val);
    }

    async function handleRegister(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();

        const trimmedEmail = email.trim();
        const trimmedPassword = password.trim();

        if (!trimmedEmail || !trimmedPassword) {
            toast.error("Please enter a valid email and password");
            return;
        }

        if (!isValidEmail(trimmedEmail)) {
            toast.error("Please enter a valid email address");
            return;
        }

        if (trimmedPassword.length < 8) {
            toast.error("Password must be at least 8 characters long");
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/createUser`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email: trimmedEmail.toLowerCase(),
                    password: trimmedPassword,
                    role: role.toLowerCase(),
                }),
            });

            if (!response.ok) {
                const data = await response.json();
                toast.error(data.message || "Registration failed. Please check your details.");
                return;
            }

            const message = await response.text();

            toast.success(message || "Account created successfully!");
            setEmail("");
            setPassword("");
            setRole("STUDENT");
        } catch (err) {
            toast.error("Unable to connect to server. Please try again later.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <main className="min-h-screen w-full flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
            <div
                className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl shadow-slate-200/50 border border-slate-100">
                {/* Header */}
                <div className="text-center space-y-2">
                    <div
                        className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md shadow-blue-500/20">
                        <svg
                            className="h-6 w-6"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                            />
                        </svg>
                    </div>
                    <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                        Welcome
                    </h1>
                    <p className="text-sm text-slate-500">
                        Please enter your details to sign up
                    </p>
                </div>

                {/* Form */}
                <form className="mt-8 space-y-5" onSubmit={handleRegister}>
                    <div className="space-y-4">
                        {/* Email Field */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="email"
                                className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
                            >
                                Email address
                            </label>
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                autoCapitalize="none"
                                autoCorrect="off"
                                spellCheck="false"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isLoading}
                                required
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-100 disabled:cursor-not-allowed"
                            />
                        </div>

                        {/* Password Field */}
                        <div className="space-y-1.5">
                            <label
                                htmlFor="password"
                                className="block text-xs font-semibold uppercase tracking-wider text-slate-700"
                            >
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                disabled={isLoading}
                                required
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-100 disabled:cursor-not-allowed"
                            />
                        </div>

                        {/* Role Selection */}
                        <div className="space-y-1.5">
                            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                                I am a
                            </label>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    disabled={isLoading}
                                    onClick={() => setRole("STUDENT")}
                                    className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 px-4 text-sm font-medium transition-all ${
                                        role === "STUDENT"
                                            ? "border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-600/20"
                                            : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50"
                                    } disabled:cursor-not-allowed disabled:opacity-60`}
                                >
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M12 14l9-5-9-5-9 5 9 5z"/>
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"/>
                                    </svg>
                                    Student
                                </button>

                                <button
                                    type="button"
                                    disabled={isLoading}
                                    onClick={() => setRole("TEACHER")}
                                    className={`flex items-center justify-center gap-2 rounded-lg border py-2.5 px-4 text-sm font-medium transition-all ${
                                        role === "TEACHER"
                                            ? "border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-600/20"
                                            : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50"
                                    } disabled:cursor-not-allowed disabled:opacity-60`}
                                >
                                    <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"/>
                                    </svg>
                                    Teacher
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 active:scale-[0.99] transition disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-blue-600"
                    >
                        {isLoading ? "Signing up..." : "Sign up"}
                    </button>
                </form>

                {/* Footer */}
                <p className="text-center text-sm text-slate-500">
                    Already have an account?{" "}
                    <Link
                        href="/auth/login"
                        className="font-semibold text-blue-600 hover:underline"
                    >
                        Sign in
                    </Link>
                </p>
            </div>
        </main>
    );
}