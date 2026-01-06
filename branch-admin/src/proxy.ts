import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
    const token = request.cookies.get("auth_token")?.value;
    const { pathname } = request.nextUrl;

    // Define public routes
    const isAuthPage = pathname.startsWith("/signin") ||
        pathname.startsWith("/forgot-password") ||
        pathname.startsWith("/api/auth");

    // 1. If no token and not public page -> redirect to signin
    if (!token && !isAuthPage) {
        return NextResponse.redirect(new URL("/signin", request.url));
    }

    // 2. Proactive token validation
    if (token && !isAuthPage) {
        try {
            const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3002";
            const validateRes = await fetch(`${serverUrl}/auth/branch-admin/validate`, {
                headers: {
                    Cookie: `auth_token=${token}`,
                },
                cache: 'no-store',
            });

            if (validateRes.status === 401) {
                const url = new URL("/signin", request.url);
                const response = NextResponse.redirect(url);
                response.cookies.set({
                    name: "auth_token",
                    value: "",
                    path: "/",
                    expires: new Date(0),
                });
                return response;
            }

            if (validateRes.ok) {
                const data = await validateRes.json();
                if (data.refreshed && data.access_token) {
                    const response = NextResponse.next();
                    response.cookies.set({
                        name: "auth_token",
                        value: data.access_token,
                        httpOnly: true,
                        secure: process.env.NODE_ENV === "production",
                        sameSite: "lax",
                        path: "/",
                        maxAge: 60 * 60 * 24 * 7, // 1 week
                    });
                    return response;
                }
            }
        } catch (error) {
            console.error("Token validation error in branch-admin proxy:", error);
        }
    }

    // 3. Redirect to dashboard if token exists and trying to access auth pages
    if (token && isAuthPage && !pathname.startsWith("/api/auth")) {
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
