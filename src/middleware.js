import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"

// Routes that require specific roles
const protectedRoutes = {
    "/student": ["STUDENT"],
    "/staff": ["STAFF"],
    "/hod": ["HOD"],
}

// Public routes that don't require authentication
const publicRoutes = ["/login", "/api/auth"]

export default auth(async (req) => {
    const { nextUrl } = req
    const { pathname } = nextUrl

    // Allow public routes
    if (publicRoutes.some(route => pathname.startsWith(route))) {
        return NextResponse.next()
    }

    // Get the session - auth wrapper provides req.auth
    const session = req.auth

    // If no session and trying to access protected route, redirect to login
    if (!session) {
        const loginUrl = new URL("/login", req.url)
        loginUrl.searchParams.set("callbackUrl", pathname)
        return NextResponse.redirect(loginUrl)
    }

    // Check role-based access
    // Iterate over protected routes and check if the current path starts with one of them
    // But we need to check if the user has the right role
    for (const [path, allowedRoles] of Object.entries(protectedRoutes)) {
        if (pathname.startsWith(path)) {
            // Check if user role is allowed
            // session.user.role might be undefined if not logged in, but we checked session above
            if (!allowedRoles.includes(session.user.role)) {
                // Redirect to appropriate dashboard based on role
                const redirectPath = getRoleRedirect(session.user.role)
                return NextResponse.redirect(new URL(redirectPath, req.url))
            }
        }
    }

    // Root redirect based on role
    if (pathname === "/") {
        const redirectPath = getRoleRedirect(session.user.role)
        return NextResponse.redirect(new URL(redirectPath, req.url))
    }

    return NextResponse.next()
})

function getRoleRedirect(role) {
    switch (role) {
        case "STUDENT":
            return "/student/dashboard"
        case "STAFF":
            return "/staff/dashboard"
        case "HOD":
            return "/hod/console"
        default:
            return "/login"
    }
}

export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files (public folder)
         */
        "/((?!_next/static|_next/image|favicon.ico|.*\\..*|api/auth).*)",
    ],
}
