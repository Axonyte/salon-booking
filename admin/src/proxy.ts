import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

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
        try {
            const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3002";
            const validateRes = await fetch(`${serverUrl}/auth/super-admin/validate`, {
                headers: {
                    Cookie: `auth_token=${token}`,
                },
                // Avoid caching the validation result
                cache: 'no-store',
            });

            if (validateRes.status === 401) {
                const errorData = await validateRes.json();
                const isPasswordChanged = errorData.message?.toLowerCase().includes('password');

                const url = new URL("/signin", request.url);
                if (isPasswordChanged) {
                    url.searchParams.set("error", "password_changed");
                }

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
            console.error("Token validation error in middleware:", error);
            // In case of transient network errors, we might want to let it pass
            // but for security we should probably be strict. 
            // Letting it pass for now to avoid locking out on server issues.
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
