// Client-safe HR types, constants, and pure helpers.
// No "server-only" and no Supabase imports, so this is safe to import from
// Client Components. Server-side data access lives in lib/hr-data.ts.

export const HR_DOCUMENTS_BUCKET = "hr-documents"

export const DOCUMENT_CATEGORIES = ["policy", "handbook", "form", "benefits", "onboarding", "other"] as const
export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number]

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  policy: "Policy",
  handbook: "Handbook",
  form: "Form",
  benefits: "Benefits",
  onboarding: "Onboarding",
  other: "Other",
}

export interface CompanyDocument {
  id: string
  title: string
  category: string
  description: string | null
  file_path: string
  file_name: string
  mime_type: string | null
  size_bytes: number | null
  uploaded_by_clerk_id: string
  created_at: string
}

export interface OnboardingTask {
  id: string
  hire_name: string
  bamboohr_employee_id: string | null
  title: string
  description: string | null
  category: string
  is_complete: boolean
  completed_at: string | null
  due_date: string | null
  sort_order: number
  created_by_clerk_id: string
  created_at: string
}

/** Groups tasks by hire name for rendering onboarding checklists. */
export function groupTasksByHire(tasks: OnboardingTask[]): { hire: string; tasks: OnboardingTask[] }[] {
  const map = new Map<string, OnboardingTask[]>()
  for (const t of tasks) {
    const list = map.get(t.hire_name) ?? []
    list.push(t)
    map.set(t.hire_name, list)
  }
  return Array.from(map.entries()).map(([hire, list]) => ({ hire, tasks: list }))
}
