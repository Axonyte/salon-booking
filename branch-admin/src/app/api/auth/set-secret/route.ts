import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const { secret } = await request.json();

        if (!secret) {
            return NextResponse.json({ error: "Secret is required" }, { status: 400 });
        }

        const response = NextResponse.json({ success: true });

        // Set the secret cookie securely
        response.cookies.set({
            name: "login_secret",
            value: secret,
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: 60 * 60 * 1, // 1 hour is enough for impersonation
        });

        return response;
    } catch (error) {
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
