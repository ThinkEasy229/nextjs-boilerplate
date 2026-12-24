import "server-only"

import { auth, currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { DEFAULT_ROLE, isBootstrapOwnerEmail, normalizeRole, type Role } from "./roles"

/**
 * The Owner is the top-level superuser and controls every outlet of the app:
 * wherever a gate lists any set of roles, the Owner is always allowed through.
 */
function expandAllowed(allowed: Role[]): Role[] {
  if (!allowed.includes("owner")) {
    return [...allowed, "owner"]
  }
  return allowed
}

export interface SessionUser {
  userId: string
  role: Role
  email: string | null
  fullName: string | null
}

/**
 * Reads the current Clerk session and resolves the user's role from
 * publicMetadata. Returns null when the request is unauthenticated.
 *
 * Role resolution prefers the session-token claim (if a Clerk session-token
 * customization exposes publicMetadata) and falls back to the full user record.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  const { userId, sessionClaims } = await auth()
  if (!userId) return null

  // Fast path: role present on the session token.
  const claimRole = (sessionClaims?.metadata as { role?: unknown } | undefined)?.role
  const claimEmail = (sessionClaims?.email as string | undefined) ?? null
  if (claimRole && claimEmail) {
    return {
      userId,
      // Bootstrap owners always resolve as owner, even before metadata is set.
      role: isBootstrapOwnerEmail(claimEmail) ? "owner" : normalizeRole(claimRole),
      email: claimEmail,
      fullName: (sessionClaims?.name as string | undefined) ?? null,
    }
  }

  // Fallback: read publicMetadata from the full user record.
  const user = await currentUser()
  const email = user?.primaryEmailAddress?.emailAddress ?? null
  const fullName = user ? [user.firstName, user.lastName].filter(Boolean).join(" ") || null : null

  return {
    userId,
    role: isBootstrapOwnerEmail(email) ? "owner" : normalizeRole(user?.publicMetadata?.role ?? DEFAULT_ROLE),
    email,
    fullName,
  }
}

/**
 * For pages: ensures the user is signed in, otherwise redirects to sign-in.
 */
export async function requireUser(returnTo?: string): Promise<SessionUser> {
  const sessionUser = await getSessionUser()
  if (!sessionUser) {
    const target = returnTo ? `/sign-in?redirect_url=${encodeURIComponent(returnTo)}` : "/sign-in"
    redirect(target)
  }
  return sessionUser
}

/**
 * For pages: ensures the user is signed in AND holds one of the allowed roles.
 * Redirects unauthenticated users to sign-in and unauthorized users to /denied.
 */
export async function requireRole(allowed: Role[], returnTo?: string): Promise<SessionUser> {
  const sessionUser = await requireUser(returnTo)
  if (!expandAllowed(allowed).includes(sessionUser.role)) {
    redirect("/denied")
  }
  return sessionUser
}

export type AuthResult =
  | { ok: true; user: SessionUser }
  | { ok: false; status: 401 | 403; error: string }

/**
 * For server actions / route handlers: returns a discriminated result instead
 * of redirecting, so callers can surface permission-denied states in the UI.
 */
export async function authorize(allowed: Role[]): Promise<AuthResult> {
  const sessionUser = await getSessionUser()
  if (!sessionUser) {
    return { ok: false, status: 401, error: "You must be signed in." }
  }
  if (!expandAllowed(allowed).includes(sessionUser.role)) {
    return { ok: false, status: 403, error: "You do not have permission to perform this action." }
  }
  return { ok: true, user: sessionUser }
}
