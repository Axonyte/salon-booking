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

    // 2. Standard token validation
    // 2. Standard token validation (Simplified)
    if (token && !isAuthPage) {
        // We rely on the backend to reject invalid tokens on API calls
        // No proactive validation here to avoid double hits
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
