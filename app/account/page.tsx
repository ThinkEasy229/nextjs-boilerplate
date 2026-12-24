import { redirect } from "next/navigation"
import { requireUser } from "@/lib/auth"

export default async function AccountPage() {
  const user = await requireUser("/account")
  if (user.role === "client") redirect("/client")
  if (user.role === "applicant") redirect("/dashboard")
  if (user.role === "owner") redirect("/owner")
  if (user.role === "hr_admin") redirect("/hr")
  if (user.role === "recruiter") redirect("/recruiter")
  if (user.role === "design") redirect("/design")
  redirect("/portal")
}
