import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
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
