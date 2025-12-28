"use client";
import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authService } from "@/services/auth.service";
import axiosInstance from "@/api/axios";
import toast from "react-hot-toast";

function TokenLoginContent() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [status, setStatus] = useState<"loading" | "error" | "success">("loading");
    const [message, setMessage] = useState("Authenticating...");

    const hasFired = React.useRef(false);

    useEffect(() => {
        const token = searchParams.get("token");

        if (!token) {
            setStatus("error");
            setMessage("No access token provided.");
            return;
        }

        if (hasFired.current) return;
        hasFired.current = true;

        const loginWithToken = async () => {
            try {
                const response = await axiosInstance.post("/auth/branch-admin/token-login", { token });
                const { access_token } = response.data;

                // Save token and set auth cookie
                authService.saveToken(access_token);
                await authService.setAuthCookie(access_token);

                setStatus("success");
                setMessage("Authenticated successfully! Redirecting...");
                toast.success("Logged in successfully");

                // Redirect to dashboard
                setTimeout(() => {
                    router.push("/");
                }, 1500);
            } catch (error: any) {
                console.error("Token login failed:", error);
                const backendMessage = error.response?.data?.message;
                setStatus("error");
                setMessage(backendMessage || "Invalid or expired session. Please contact Super Admin.");
                toast.error(backendMessage || "Authentication failed");
            }
        };

        loginWithToken();
    }, [searchParams, router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
                {status === "loading" && (
                    <div className="flex flex-col items-center">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500 mb-4"></div>
                        <p className="text-gray-600 font-medium">{message}</p>
                    </div>
                )}

                {status === "success" && (
                    <div className="flex flex-col items-center">
                        <div className="h-16 w-16 bg-success/10 text-success rounded-full flex items-center justify-center mb-4">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome Back</h2>
                        <p className="text-gray-600">{message}</p>
                    </div>
                )}

                {status === "error" && (
                    <div className="flex flex-col items-center">
                        <div className="h-16 w-16 bg-error/10 text-error rounded-full flex items-center justify-center mb-4">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900 mb-2">Authentication Failed</h2>
                        <p className="text-gray-600 mb-6">{message}</p>
                        <button
                            onClick={() => router.push("/signin")}
                            className="w-full py-3 px-4 bg-brand-500 text-white rounded-xl font-bold hover:bg-brand-600 transition-colors"
                        >
                            Back to Login
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function TokenLoginPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
            </div>
        }>
            <TokenLoginContent />
        </Suspense>
    );
}
