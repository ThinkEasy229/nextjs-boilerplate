import { NextResponse } from "next/server"
import { getSessionUser } from "@/lib/auth"
import { canManageHr } from "@/lib/roles"
import { createDocumentSignedUrl, getApplicationForStaff, getDocumentById } from "@/lib/data"

/**
 * Authorized document access. Documents live in a private Supabase Storage
 * bucket and are ONLY reachable through this route, which:
 *   1. requires a Clerk session,
 *   2. verifies the caller may see this specific document, then
 *   3. issues a short-lived (60s) signed URL and redirects to it.
 *
 * Applicants can read only their own documents; recruiters only documents on
 * applications assigned to them; HR admins any document.
 */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser()
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const { id } = await ctx.params
  const doc = await getDocumentById(id)
  if (!doc) {
    return NextResponse.json({ error: "Not found" }, { status: 404 })
  }

  let authorized = false
  if (user.role === "applicant") {
    authorized = doc.applicant_clerk_id === user.userId
  } else if (user.role === "recruiter" || canManageHr(user.role)) {
    // getApplicationForStaff enforces recruiter assignment; HR admin and Owner see all.
    const app = await getApplicationForStaff(user, doc.application_id)
    authorized = app !== null
  }

  if (!authorized) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  try {
    const signedUrl = await createDocumentSignedUrl(doc.file_path, 60)
    return NextResponse.redirect(signedUrl)
  } catch {
    return NextResponse.json({ error: "Could not generate download link" }, { status: 500 })
  }
}
