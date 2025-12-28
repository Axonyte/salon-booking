import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000";

async function validateToken(token: string): Promise<{ valid: boolean; user?: any }> {
    try {
        const response = await fetch(`${BACKEND_URL}/auth/validate?t=${Date.now()}`, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
        });
        if (!response.ok) return { valid: false };
        const data = await response.json();
        return { valid: true, user: data.user };
    } catch {
        return { valid: false };
    }
}

async function validateSecret(secret: string): Promise<boolean> {
    try {
        const response = await fetch(`${BACKEND_URL}/auth/verify-secret/${secret}?t=${Date.now()}`, {
            cache: "no-store",
        });
        if (!response.ok) return false;
        const data = await response.json();
        return data.valid;
    } catch {
        return false;
    }
}

export async function proxy(request: NextRequest) {
    const token = request.cookies.get("auth_token")?.value;
    const secret = request.cookies.get("login_secret")?.value;
    const { pathname } = request.nextUrl;

    // Define public routes
    const isAuthPage = pathname.startsWith("/signin") ||
        pathname.startsWith("/forgot-password") ||
        pathname.startsWith("/api/auth") ||
        pathname.startsWith("/token-login");

    // 1. If no token and no secret, and not public page -> redirect to signin
    if (!token && !secret && !isAuthPage) {
        return NextResponse.redirect(new URL("/signin", request.url));
    }

    // 2. If we have a secret, prioritize it (Super Admin impersonation)
    if (secret && !isAuthPage) {
        const isValidSecret = await validateSecret(secret);
        if (isValidSecret) {
            // Secret is valid - allow entry
            return NextResponse.next();
        }
    }

    // 3. Standard token validation
    if (token && !isAuthPage) {
        const { valid, user } = await validateToken(token);

        if (!valid || (user?.role !== "BRANCH_ADMIN" && !secret)) {
            // Token is invalid OR not a Branch Admin (and no secret fallback)
            const response = NextResponse.redirect(new URL("/signin", request.url));
            response.cookies.delete("auth_token");
            response.cookies.delete("login_secret");
            return response;
        }
    }

    if (token && isAuthPage && !pathname.startsWith("/api/auth") && !pathname.startsWith("/token-login")) {
        // Redirect to dashboard if token exists and trying to access auth pages
        return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
}

// Config to match all routes except public files
export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - images (public images)
         */
        "/((?!_next/static|_next/image|favicon.ico|images).*)",
    ],
};

