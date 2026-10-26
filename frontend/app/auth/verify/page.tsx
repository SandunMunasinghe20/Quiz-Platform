"use client";

import {Suspense, useEffect, useRef, useState} from "react";
import {useRouter, useSearchParams} from "next/navigation";
import Link from "next/link";
import {toast} from "sonner";

function VerifyContent() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token");

    const router = useRouter();

    const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
    const [message, setMessage] = useState<string>("Verifying your email address...");

    const hasRequested = useRef(false);

    useEffect(() => {
        if (!token) {
            setStatus("error");
            setMessage("Invalid verification link. No token provided.");
            return;
        }

        if (hasRequested.current) return;
        hasRequested.current = true;

        const verifyToken = async () => {
            try {
                const backendUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/verify-email?token=${encodeURIComponent(token)}`;
                const res = await fetch(backendUrl, {
                    method: "GET",
                });


                if (!res.ok) {

                    if (res.status === 401) {
                        toast.error("Login Session Expired. ")
                        router.push("/login");
                        return;
                    }

                    const data = await res.json();
                    toast.error(data.message);
                    return;
                }

                const message = await res.text();
                toast.success(message);
                setStatus("success");
                setMessage(message);
            } catch {
                setStatus("error");
                setMessage("Could not connect to the verification server. Please try again.");
            }
        };

        verifyToken();
    }, [token]);

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4 font-sans text-slate-900">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg">
                {status === "loading" && (
                    <div className="flex flex-col items-center">
                        <div
                            className="h-12 w-12 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"/>
                        <h2 className="mt-5 text-xl font-bold text-slate-800">Verifying Email</h2>
                        <p className="mt-2 text-sm text-slate-500">{message}</p>
                    </div>
                )}

                {status === "success" && (
                    <div className="flex flex-col items-center">
                        <div
                            className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-2xl text-emerald-600">
                            ✓
                        </div>
                        <h2 className="mt-5 text-2xl font-extrabold text-slate-800">Account Verified!</h2>
                        <p className="mt-2 text-sm text-slate-500">{message}</p>
                        <Link
                            href="/auth/login"
                            className="mt-6 w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700 active:scale-95"
                        >
                            Proceed to Login
                        </Link>
                    </div>
                )}

                {status === "error" && (
                    <div className="flex flex-col items-center">
                        <div
                            className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-2xl text-rose-600">
                            ✕
                        </div>
                        <h2 className="mt-5 text-2xl font-extrabold text-slate-800">Verification Failed</h2>
                        <p className="mt-2 text-sm text-slate-500">{message}</p>
                        <div className="mt-6 flex w-full flex-col gap-2">
                            <Link
                                href="/auth/register"
                                className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-indigo-700 active:scale-95"
                            >
                                Back to Sign Up
                            </Link>
                            <Link
                                href="/auth/login"
                                className="w-full rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                                Go to Login
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function VerifyAccount() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-slate-50">
                    <div
                        className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"/>
                </div>
            }
        >
            <VerifyContent/>
        </Suspense>
    );
}