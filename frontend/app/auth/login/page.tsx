"use client";


import {useState} from "react";
import {toast} from "sonner";
import {useRouter} from "next/navigation";

export default function LoginPage() {

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const router = useRouter();

    function isValidEmail(email: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email.trim());
    }

    async function login() {
        const trimmedEmail = email?.trim() || "";
        const trimmedPassword = password?.trim() || "";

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

        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({email, password})
            });


            if (!response.ok) {
                const data = await response.json();
                console.log(data);

                const isNotVerified =
                    data.errorCode === "EMAIL_NOT_VERIFIED" ||
                    data.message?.toLowerCase().includes("verify your email first") ||
                    response.status === 403;

                if (isNotVerified) {
                    toast.info("Please verify your email address.");
                    router.push(`/auth/verify/email?email=${encodeURIComponent(email)}`);
                    return;
                }

                toast.error(data.message);
                return;
            }

            const data: [string, string] = await response.json();
            const [token, role] = data;

            localStorage.setItem("token", token);
            localStorage.setItem("role", role);
            toast.success("Login successful.");
            router.push("/");

        } catch (err) {
            toast.error("Login failed. Please try again.")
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
                        Welcome back
                    </h1>
                    <p className="text-sm text-slate-500">
                        Please enter your details to sign in
                    </p>
                </div>

                {/* Form */}
                <form className="mt-8 space-y-5" onSubmit={(e) => e.preventDefault()}>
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
                                type="email"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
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
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition-colors focus:border-blue-600 focus:outline-none focus:ring-4 focus:ring-blue-500/10"
                            />
                        </div>
                    </div>

                    {/* Options Row */}
                    <div className="flex items-center justify-between text-sm">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                                type="checkbox"
                                className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-slate-600">Remember for 30 days</span>
                        </label>
                        <a
                            href="/auth/forgot-password"
                            className="font-medium text-blue-600 hover:text-blue-500 hover:underline"
                        >
                            Forgot password?
                        </a>
                    </div>

                    <div
                        className="flex items-center justify-between rounded-lg bg-blue-50/70 border border-blue-100 px-3.5 py-2.5 text-xs text-slate-600">
                        <span>Haven&apos;t verified your email yet?</span>
                        <a
                            href="/auth/verify/email"
                            className="font-semibold text-blue-600 hover:text-blue-700 hover:underline shrink-0 ml-2"
                        >
                            Verify now &rarr;
                        </a>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 active:scale-[0.99] transition"
                        onClick={login}
                    >
                        Sign in
                    </button>
                </form>

                {/* Footer */}
                <p className="text-center text-sm text-slate-500">
                    Don&apos;t have an account?{' '}
                    <a href="/auth/register" className="font-semibold text-blue-600 hover:underline">
                        Sign up
                    </a>
                </p>

            </div>
        </main>
    );
}