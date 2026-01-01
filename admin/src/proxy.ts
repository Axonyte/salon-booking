import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const BACKEND_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3002";

async function validateToken(token: string): Promise<{ valid: boolean; user?: any }> {
    try {
        const response = await fetch(`${BACKEND_URL}/auth/super-admin/validate?t=${Date.now()}`, {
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

export async function proxy(request: NextRequest) {
    const token = request.cookies.get("auth_token")?.value;
    const { pathname } = request.nextUrl;

    // Define public routes
    const isAuthPage = pathname.startsWith("/signin") ||
        pathname.startsWith("/forgot-password") ||
        pathname.startsWith("/api/auth");

    if (!token && !isAuthPage) {
        // Redirect to signin if no token and trying to access private page
        return NextResponse.redirect(new URL("/signin", request.url));
    }

    if (token && !isAuthPage) {
        // Validate token with backend for protected routes
        const { valid, user } = await validateToken(token);

        if (!valid || user?.role !== "SUPER_ADMIN") {
            // Token is invalid OR not a Super Admin - clear cookie and redirect to signin
            const response = NextResponse.redirect(new URL("/signin", request.url));
            response.cookies.delete("auth_token");
            return response;
        }
    }

    if (token && isAuthPage && !pathname.startsWith("/api/auth")) {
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
