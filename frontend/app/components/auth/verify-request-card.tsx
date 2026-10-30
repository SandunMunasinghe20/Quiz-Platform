"use client";

import {useState} from "react";
import Link from "next/link";
import {toast} from "sonner";

interface VerifyRequestCardProps {
    initialEmail?: string;
    title?: string;
    description?: string;
    submitUrl?: string;
    loginUrl?: string;
    onSuccess?: (email: string) => void;
}

export function VerifyRequestCard({
                                      initialEmail = "",
                                      title = "Verify your email",
                                      description = "Enter your email address and we will send you a verification link.",
                                      submitUrl,
                                      loginUrl = "/auth/login",
                                      onSuccess,
                                  }: VerifyRequestCardProps) {
    const [email, setEmail] = useState(initialEmail);
    const [isLoading, setIsLoading] = useState(false);

    function isValidEmail(val: string): boolean {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());
    }

    async function handleSendEmail(e: React.FormEvent) {
        e.preventDefault();

        const trimmedEmail = email.trim();
        if (!trimmedEmail || !isValidEmail(trimmedEmail)) {
            toast.error("Please enter a valid email address");
            return;
        }

        try {
            setIsLoading(true);
            const endpoint = submitUrl
                ? `${submitUrl}/${encodeURIComponent(trimmedEmail)}`
                : `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/verify/${encodeURIComponent(trimmedEmail)}`;

            const response = await fetch(endpoint, {
                method: "GET",
                headers: {"Content-Type": "application/json"},
            });

            if (!response.ok) {
                const data = await response.json().catch(() => ({}));
                toast.error(data.message || "Failed to send verification link.");
                return;
            }

            toast.success("Verification link sent! Please check your inbox.");
            onSuccess?.(trimmedEmail);
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
        }
    }

    return (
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
                            d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                        />
                    </svg>
                </div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                    {title}
                </h1>
                <p className="text-sm text-slate-500">
                    {description}
                </p>
            </div>

            {/* Form */}
            <form className="mt-8 space-y-5" onSubmit={handleSendEmail}>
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

                <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 active:scale-[0.99] transition disabled:opacity-50"
                >
                    {isLoading ? "Sending email..." : "Get verification link"}
                </button>
            </form>

            {/* Back to sign in */}
            <p className="text-center text-sm text-slate-500">
                Already verified?{" "}
                <Link href={loginUrl} className="font-semibold text-blue-600 hover:underline">
                    Back to sign in
                </Link>
            </p>
        </div>
    );
}