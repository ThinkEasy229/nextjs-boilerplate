import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"
import { getPublishableKey } from "@/lib/clerk-keys"

/**
 * Routes that require an authenticated session. Fine-grained role checks live
 * in the server components / actions themselves (via requireRole / authorize),
 * but the middleware guarantees no unauthenticated request reaches them.
 *
 * Public pages (marketing site, sign-in, sign-up, health) are intentionally
 * excluded so the existing public experience is preserved.
 */
const isProtectedRoute = createRouteMatcher([
  // Note: /apply is intentionally NOT listed. It renders its own sign-in /
  // create-account gate for signed-out visitors, then loads the application
  // for authenticated applicants. Its server data calls remain protected.
  "/dashboard(.*)",
  "/recruiter(.*)",
  "/hr(.*)",
  "/design(.*)",
  "/leads(.*)",
  "/marketing(.*)",
  "/admin(.*)",
  "/training(.*)",
  "/time-off(.*)",
  "/portal(.*)",
  "/redeem(.*)",
  "/owner(.*)",
  "/presentation(.*)",
  // Note: /studio (Wrap Lab) and /billboards (Billboard Lab) are intentionally
  // NOT listed. Anyone can design and preview a mockup; only sending it to the
  // team (the submit server actions) requires an authenticated session.
  "/review(.*)",
  "/documents(.*)",
  "/api/applications(.*)",
  "/api/documents(.*)",
  "/api/recruiter(.*)",
  "/api/hr(.*)",
  "/api/admin(.*)",
])

export default clerkMiddleware(
  async (auth, req) => {
    if (isProtectedRoute(req)) {
      const { userId } = await auth()
      if (!userId) {
        // API routes get a 401; pages get redirected to sign-in.
        if (req.nextUrl.pathname.startsWith("/api/")) {
          return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
        }
        const signInUrl = new URL("/sign-in", req.url)
        signInUrl.searchParams.set("redirect_url", req.nextUrl.pathname)
        return NextResponse.redirect(signInUrl)
      }
    }
  },
  {
    // Guard against a malformed NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY env value.
    // CLERK_SECRET_KEY is read from the environment automatically; passing it
    // here would enable dynamic-keys mode and require CLERK_ENCRYPTION_KEY.
    publishableKey: getPublishableKey(),
  },
)

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpg|jpeg|gif|png|svg|ico|webp|woff2?|ttf|otf|map)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
}
