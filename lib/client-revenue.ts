import "server-only"

import type { SessionUser } from "@/lib/auth"
import { getSupabaseAdmin } from "@/lib/supabase/admin"

export async function ensureClient(user: SessionUser) {
  if (!user.email) throw new Error("A verified email is required for client billing.")
  const supabase = getSupabaseAdmin()
  const { data, error } = await supabase
    .from("clients")
    .upsert({ clerk_user_id: user.userId, email: user.email, name: user.fullName }, { onConflict: "clerk_user_id" })
    .select()
    .single()
  if (error) throw new Error(error.message)
  return data
}

export async function getClientWorkspace(user: SessionUser) {
  const client = await ensureClient(user)
  const supabase = getSupabaseAdmin()
  const [{ data: projects }, { data: payments }, { data: subscriptions }, { data: credits }, { data: quotes }] = await Promise.all([
    supabase.from("client_projects").select("*, project_milestones(*), project_documents(*)").eq("client_id", client.id).order("created_at", { ascending: false }),
    supabase.from("client_payments").select("*").eq("client_id", client.id).order("created_at", { ascending: false }),
    supabase.from("client_subscriptions").select("*").eq("client_id", client.id).order("created_at", { ascending: false }),
    supabase.from("consultation_credits").select("*").eq("client_id", client.id).order("created_at", { ascending: false }),
    supabase.from("client_quotes").select("*").eq("client_id", client.id).order("created_at", { ascending: false }),
  ])
  return { client, projects: projects ?? [], payments: payments ?? [], subscriptions: subscriptions ?? [], credits: credits ?? [], quotes: quotes ?? [] }
}

export async function getOwnerRevenueSummary() {
  const supabase = getSupabaseAdmin()
  const [{ data: clients }, { data: payments }, { data: subscriptions }, { data: quotes }] = await Promise.all([
    supabase.from("clients").select("id, name, company, email, stripe_customer_id").order("created_at", { ascending: false }).limit(50),
    supabase.from("client_payments").select("amount_cents, status, paid_at"),
    supabase.from("client_subscriptions").select("offer_id, status"),
    supabase.from("client_quotes").select("id, title, status, subtotal_cents, deposit_percent, clients(name, company)").order("created_at", { ascending: false }).limit(20),
  ])
  return { clients: clients ?? [], payments: payments ?? [], subscriptions: subscriptions ?? [], quotes: quotes ?? [] }
}
