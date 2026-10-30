"use client";

import {Suspense, useState, useTransition} from "react";
import {useRouter, useSearchParams} from "next/navigation";
import {toast} from "sonner";
import Link from "next/link";

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isPending, startTransition] = useTransition();

    if (!token) {
        return (
            <div className="text-center">
                <div
                    className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-xl font-bold text-rose-600">
                    ✕
                </div>
                <h2 className="mt-4 text-xl font-bold text-slate-800">Invalid Reset Link</h2>
                <p className="mt-2 text-sm text-slate-500">
                    The password reset token is missing. Please open the link directly from your email.
                </p>
                <Link
                    href="/auth/login"
                    className="mt-6 inline-block w-full rounded-xl bg-indigo-600 py-3 text-center text-sm font-semibold text-white transition hover:bg-indigo-700"
                >
                    Back to Login
                </Link>
            </div>
        );
    }

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (password.length < 8) {
            toast.error("Password must be at least 8 characters long.");
            return;
        }

        if (password !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
        }

        startTransition(async () => {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/reset-password`, {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        token,
                        password: password,
                        confirmPassword: confirmPassword,
                        email: email,
                    }),
                });

                const responseText = await res.text();

                if (!res.ok) {
                    toast.error(responseText || "Failed to reset password. Link may have expired.");
                    return;
                }

                toast.success(responseText || "Password updated successfully!");
                router.push("/auth/login");
            } catch {
                toast.error("Could not reach the server. Please try again.");
            }
        });
    };

    const isMismatch = confirmPassword.length > 0 && password !== confirmPassword;

    return (
        <div>
            <div className="text-center">
                <h2 className="text-2xl font-bold text-slate-800">Reset Your Password</h2>
                <p className="mt-1 text-sm text-slate-500">Enter and confirm your new password below</p>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
                <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                        New Password
                    </label>
                    <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-xs font-semibold uppercase text-slate-600">
                        Confirm New Password
                    </label>
                    <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className={`w-full rounded-xl border px-4 py-2.5 text-sm outline-none transition focus:ring-2 ${
                            isMismatch
                                ? "border-rose-400 focus:border-rose-500 focus:ring-rose-100"
                                : "border-slate-300 focus:border-indigo-600 focus:ring-indigo-100"
                        }`}
                    />
                    {isMismatch && (
                        <p className="mt-1 text-xs text-rose-500">Passwords do not match.</p>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    <input
                        id="toggle-visibility"
                        type="checkbox"
                        checked={showPassword}
                        onChange={() => setShowPassword(!showPassword)}
                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <label htmlFor="toggle-visibility" className="cursor-pointer text-xs text-slate-600">
                        Show passwords
                    </label>
                </div>

                <button
                    type="submit"
                    disabled={isPending || isMismatch || password.length === 0}
                    className="mt-2 w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700 active:scale-95 disabled:pointer-events-none disabled:opacity-50"
                >
                    {isPending ? "Updating Password..." : "Change Password"}
                </button>
            </form>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 font-sans text-slate-900">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
                <Suspense
                    fallback={
                        <div className="flex flex-col items-center py-6">
                            <div
                                className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"/>
                        </div>
                    }
                >
                    <ResetPasswordForm/>
                </Suspense>
            </div>
        </div>
    );
}