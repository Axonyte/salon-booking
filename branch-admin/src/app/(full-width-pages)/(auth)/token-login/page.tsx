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

                // Save token and set auth cookies
                authService.saveToken(access_token);
                await authService.setAuthCookie(access_token);
                await authService.setSecretCookie(token);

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
        <div className="flex flex-col flex-1 lg:w-1/2 w-full">
            <div className="w-full max-w-md mx-auto mb-5 text-right">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 dark:border-gray-800">
                    <span className="text-xs font-bold text-brand-500 uppercase">EN</span>
                    <div className="w-px h-3 bg-gray-200"></div>
                    <span className="text-xs font-medium text-gray-400 uppercase">AR</span>
                </div>
            </div>

            <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
                <div className="mb-5 sm:mb-8 text-center">
                    <h1 className="mb-2 font-bold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                        Branch Admin Portal
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Secure Access Verification
                    </p>
                </div>

                <div className="bg-white dark:bg-white/[0.03] rounded-2xl border border-gray-100 dark:border-gray-800 p-8 text-center shadow-sm">
                    {status === "loading" && (
                        <div className="flex flex-col items-center py-4">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500 mb-6"></div>
                            <h2 className="text-xl font-semibold text-gray-800 dark:text-white mb-2">Authenticating</h2>
                            <p className="text-gray-500 dark:text-gray-400">{message}</p>
                        </div>
                    )}

                    {status === "success" && (
                        <div className="flex flex-col items-center py-4">
                            <div className="h-16 w-16 bg-success/10 text-success rounded-full flex items-center justify-center mb-6">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Welcome Back</h2>
                            <p className="text-gray-600 dark:text-gray-400">{message}</p>
                        </div>
                    )}

                    {status === "error" && (
                        <div className="flex flex-col items-center py-4">
                            <div className="h-16 w-16 bg-error/10 text-error rounded-full flex items-center justify-center mb-6">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Session Error</h2>
                            <p className="text-gray-600 dark:text-gray-400 mb-8">{message}</p>
                            <button
                                onClick={() => router.push("/signin")}
                                className="w-full py-3 px-4 bg-brand-500 text-white rounded-xl font-bold hover:bg-brand-600 transition-colors shadow-lg shadow-brand-500/20"
                            >
                                Back to Login
                            </button>
                        </div>
                    )}
                </div>

                <div className="mt-8 text-center border-t border-gray-100 pt-6 dark:border-gray-800">
                    <p className="text-xs text-gray-400">
                        Connection established via <span className="font-semibold">Super Admin Panel</span>.
                    </p>
                </div>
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
