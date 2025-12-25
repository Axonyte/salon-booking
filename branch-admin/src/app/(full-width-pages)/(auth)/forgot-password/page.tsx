"use client";
import React, { useState } from "react";
import Input from "@/components/form/input/InputField";
import Label from "@/components/form/Label";
import Button from "@/components/ui/button/Button";
import Link from "next/link";
import { ChevronLeftIcon, EnvelopeIcon } from "@/icons";

export default function ForgotPassword() {
    const [submitted, setSubmitted] = useState(false);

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
                {!submitted ? (
                    <div>
                        <div className="mb-8 text-center">
                            <h1 className="mb-2 font-bold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
                                Forgot Password?
                            </h1>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Enter your email address and we&apos;ll send you a link to reset your password.
                            </p>
                        </div>
                        <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}>
                            <div className="space-y-6">
                                <div>
                                    <Label>Email Address</Label>
                                    <Input placeholder="admin@salon.com" type="email" />
                                </div>
                                <div>
                                    <Button className="w-full py-3" size="sm">
                                        Send Reset Link
                                    </Button>
                                </div>
                                <div className="text-center">
                                    <Link
                                        href="/signin"
                                        className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-brand-500 font-medium"
                                    >
                                        <ChevronLeftIcon className="w-4 h-4" />
                                        Back to Sign In
                                    </Link>
                                </div>
                            </div>
                        </form>
                    </div>
                ) : (
                    <div className="text-center">
                        <div className="inline-flex items-center justify-center w-16 h-16 bg-brand-50 rounded-full mb-6">
                            <EnvelopeIcon className="w-8 h-8 text-brand-500" />
                        </div>
                        <h1 className="mb-3 font-bold text-gray-800 text-title-sm dark:text-white/90">
                            Check your email
                        </h1>
                        <p className="text-sm text-gray-500 mb-8 max-w-xs mx-auto">
                            We have sent a password reset link to <span className="font-bold text-gray-800">admin@salon.com</span>.
                        </p>
                        <div className="space-y-4">
                            <button onClick={() => setSubmitted(false)} className="text-sm text-brand-500 font-bold hover:underline">
                                Didn&apos;t receive anything? Resend
                            </button>
                            <div className="pt-4">
                                <Link
                                    href="/signin"
                                    className="text-sm text-gray-500 hover:text-gray-700 font-medium underline"
                                >
                                    Back to Sign In
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
