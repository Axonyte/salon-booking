"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

/**
 * Server Action to set the auth_token cookie.
 * @param token The JWT access token.
 */
export async function setAuthCookieAction(token: string) {
    if (!token) {
        throw new Error("Token is required");
    }

    const cookieStore = await cookies();

    // Set the cookie securely
    cookieStore.set({
        name: "auth_token",
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 1 week
    });

    // Note: Do not redirect here - let the client handle navigation
    // to avoid the NEXT_REDIRECT error being caught by client catch blocks
}

/**
 * Server Action to clear the auth_token cookie and redirect to sign-in.
 */
export async function logoutAction() {
    const cookieStore = await cookies();
    cookieStore.set({
        name: "auth_token",
        value: "",
        httpOnly: true,
        expires: new Date(0),
        path: "/",
    });
    redirect("/signin");
}
