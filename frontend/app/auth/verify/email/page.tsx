"use client";

import {Suspense} from "react";
import {useSearchParams} from "next/navigation";
import {VerifyRequestCard} from "../../../components/auth/verify-request-card";


function VerifyRequestContent() {
    const searchParams = useSearchParams();
    const initialEmail = searchParams.get("email") || "";

    return <VerifyRequestCard initialEmail={initialEmail}/>;
}

export default function VerifyRequestPage() {
    return (
        <main className="min-h-screen w-full flex items-center justify-center bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
            <Suspense fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-2xl bg-white/60"/>}>
                <VerifyRequestContent/>
            </Suspense>
        </main>
    );
}