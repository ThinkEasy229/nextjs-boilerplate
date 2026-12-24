import "server-only"

import { clerkClient } from "@clerk/nextjs/server"
import { normalizeRole, type Role } from "./roles"

export interface StaffMember {
  id: string
  name: string
  email: string | null
}

export interface DirectoryUser {
  id: string
  name: string
  email: string | null
  role: Role
  imageUrl: string | null
  lastActiveAt: number | null
}

/**
 * Lists every Clerk user with their resolved role, for the HR role manager.
 * Sorted with staff roles first, then applicants, then by name.
 */
export async function listDirectoryUsers(): Promise<DirectoryUser[]> {
  const client = await clerkClient()
  const { data } = await client.users.getUserList({ limit: 200, orderBy: "-created_at" })

  const users: DirectoryUser[] = data.map((u) => ({
    id: u.id,
    name: [u.firstName, u.lastName].filter(Boolean).join(" ") || u.primaryEmailAddress?.emailAddress || u.id,
    email: u.primaryEmailAddress?.emailAddress ?? null,
    role: normalizeRole(u.publicMetadata?.role),
    imageUrl: u.imageUrl ?? null,
    lastActiveAt: u.lastActiveAt ?? null,
  }))

  const rank: Record<Role, number> = { owner: 0, hr_admin: 1, manager: 2, recruiter: 3, design: 4, employee: 5, driver: 6, client: 7, applicant: 8 }
  return users.sort((a, b) => rank[a.role] - rank[b.role] || a.name.localeCompare(b.name))
}

/**
 * Lists Clerk users whose publicMetadata.role is "recruiter", for HR admin
 * assignment. Runs server-side only with the Clerk secret key.
 */
export async function listRecruiters(): Promise<StaffMember[]> {
  const client = await clerkClient()
  const { data } = await client.users.getUserList({ limit: 200 })

  return data
    .filter((u) => normalizeRole(u.publicMetadata?.role) === "recruiter")
    .map((u) => ({
      id: u.id,
      name: [u.firstName, u.lastName].filter(Boolean).join(" ") || u.id,
      email: u.primaryEmailAddress?.emailAddress ?? null,
    }))
}

/**
 * Lists Clerk users whose role is "driver", for ops campaign assignment.
 */
export async function listDrivers(): Promise<StaffMember[]> {
  const client = await clerkClient()
  const { data } = await client.users.getUserList({ limit: 200 })

  return data
    .filter((u) => normalizeRole(u.publicMetadata?.role) === "driver")
    .map((u) => ({
      id: u.id,
      name: [u.firstName, u.lastName].filter(Boolean).join(" ") || u.primaryEmailAddress?.emailAddress || u.id,
      email: u.primaryEmailAddress?.emailAddress ?? null,
    }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/**
 * Resolves display names for a set of Clerk user ids (recruiters/applicants),
 * for rendering names instead of raw ids in staff views.
 */
export async function resolveUserNames(ids: string[]): Promise<Record<string, string>> {
  const unique = Array.from(new Set(ids.filter(Boolean)))
  if (unique.length === 0) return {}

  const client = await clerkClient()
  const { data } = await client.users.getUserList({ userId: unique, limit: unique.length })

  const map: Record<string, string> = {}
  for (const u of data) {
    map[u.id] = [u.firstName, u.lastName].filter(Boolean).join(" ") || u.primaryEmailAddress?.emailAddress || u.id
  }
  return map
}
