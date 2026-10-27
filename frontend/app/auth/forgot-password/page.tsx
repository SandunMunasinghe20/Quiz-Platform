"use client";

import {Suspense} from "react";
import {VerifyRequestCard} from "../../components/auth/verify-request-card";

export default function VerifyRequestContent() {

    return (
        <main className="min-h-screen w-full flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
            <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-white/60"/>}>
                <VerifyRequestCard
                    initialEmail={""}
                    title="Reset your password"
                    description="Enter your email address and we will send you a password reset link."
                    submitUrl={`${process.env.NEXT_PUBLIC_BACKEND_URL}/api/auth/forgot-password`}
                    loginUrl="/auth/login"
                />
            </Suspense>
        </main>
    );


}

