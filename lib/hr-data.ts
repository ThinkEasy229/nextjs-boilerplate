import "server-only"

import { HR_DOCUMENTS_BUCKET, type CompanyDocument, type OnboardingTask } from "./hr-shared"
import { getSupabaseAdmin } from "./supabase/admin"

// Re-export client-safe types/constants/helpers so existing server-side
// imports from "@/lib/hr-data" keep working.
export {
  HR_DOCUMENTS_BUCKET,
  DOCUMENT_CATEGORIES,
  DOCUMENT_CATEGORY_LABELS,
  groupTasksByHire,
  type DocumentCategory,
  type CompanyDocument,
  type OnboardingTask,
} from "./hr-shared"

/* ----------------------------- Company documents ---------------------------- */

export async function listCompanyDocuments(): Promise<CompanyDocument[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("company_documents")
    .select("*")
    .order("created_at", { ascending: false })
  if (error) throw new Error(error.message)
  return (data ?? []) as CompanyDocument[]
}

export async function insertCompanyDocument(input: {
  title: string
  category: string
  description: string | null
  file_path: string
  file_name: string
  mime_type: string | null
  size_bytes: number | null
  uploaded_by_clerk_id: string
}): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from("company_documents").insert(input)
  if (error) throw new Error(error.message)
}

export async function getCompanyDocument(id: string): Promise<CompanyDocument | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.from("company_documents").select("*").eq("id", id).maybeSingle()
  if (error) throw new Error(error.message)
  return (data as CompanyDocument | null) ?? null
}

export async function deleteCompanyDocument(id: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const doc = await getCompanyDocument(id)
  if (doc) {
    await supabase.storage.from(HR_DOCUMENTS_BUCKET).remove([doc.file_path])
  }
  const { error } = await supabase.from("company_documents").delete().eq("id", id)
  if (error) throw new Error(error.message)
}

/** Creates a short-lived signed URL for downloading a private document. */
export async function signDocumentUrl(filePath: string): Promise<string | null> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase.storage.from(HR_DOCUMENTS_BUCKET).createSignedUrl(filePath, 60 * 10)
  if (error) return null
  return data?.signedUrl ?? null
}

/* ----------------------------- Onboarding tasks ----------------------------- */

export async function listOnboardingTasks(): Promise<OnboardingTask[]> {
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("onboarding_tasks")
    .select("*")
    .order("hire_name", { ascending: true })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true })
  if (error) throw new Error(error.message)
  return (data ?? []) as OnboardingTask[]
}

export async function insertOnboardingTask(input: {
  hire_name: string
  title: string
  description: string | null
  category: string
  due_date: string | null
  created_by_clerk_id: string
}): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from("onboarding_tasks").insert(input)
  if (error) throw new Error(error.message)
}

export async function setOnboardingTaskComplete(id: string, isComplete: boolean): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase
    .from("onboarding_tasks")
    .update({ is_complete: isComplete, completed_at: isComplete ? new Date().toISOString() : null })
    .eq("id", id)
  if (error) throw new Error(error.message)
}

export async function deleteOnboardingTask(id: string): Promise<void> {
  const supabase = getSupabaseAdmin()
  const { error } = await supabase.from("onboarding_tasks").delete().eq("id", id)
  if (error) throw new Error(error.message)
}
