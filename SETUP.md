# Wrap Lab Driver Hiring Portal — Setup

This app runs a production driver-hiring workflow with **Clerk** for authentication
and **Supabase** for storage. Access is **server-authoritative**: the browser never
talks to Supabase directly. Every database and storage operation happens in a server
action or route handler behind a Clerk session + role check, using a server-only
Supabase client (`lib/supabase/admin.ts`). Supabase Row-Level Security is enabled on
every table as defense-in-depth.

There are three roles: `applicant` (default), `recruiter`, and `hr_admin`.

---

## 1. Environment variables (Vercel project)

Set these in **Project → Settings → Environment Variables** for every environment
(Production, Preview, Development).

| Variable | Exposure | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Browser | Clerk frontend key (`pk_test_…` / `pk_live_…`) |
| `CLERK_SECRET_KEY` | **Server only** | Clerk backend key (`sk_test_…` / `sk_live_…`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Browser | Supabase project URL |
| `SUPABASE_URL` | Server | Supabase project URL (server) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server only** | Service-role key — full DB + Storage access |

Already provided by the Supabase integration: `NEXT_PUBLIC_SUPABASE_URL`,
`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, plus the anon/publishable keys and
`POSTGRES_*` connection strings.

> **Never expose `SUPABASE_SERVICE_ROLE_KEY` or `CLERK_SECRET_KEY` to the browser.**
> They must not appear in any `NEXT_PUBLIC_*` variable or client component. In this
> codebase they are only imported from files marked `import "server-only"`.

> **Watch the value formatting.** Each variable must contain **only its own value**
> (e.g. the publishable key field holds `pk_test_…` and nothing else). Pasting a
> whole `KEY=value KEY=value` block into a single field produces a
> `Publishable key not valid` error at boot.

---

## 2. Clerk configuration

1. Create a Clerk application and copy the **Publishable key** and **Secret key**
   into the env vars above.
2. **Authentication method:** enable **Email + Password**. No other method is
   required.
3. **Roles via `publicMetadata`.** Each user's role is read from
   `publicMetadata.role`. Missing/unknown values default to `applicant`.
   Set a user's role from the Clerk Dashboard (**Users → user → Metadata →
   Public**) or via the Backend API:

   ```jsonc
   // publicMetadata
   { "role": "recruiter" }   // or "hr_admin", or "applicant"
   ```

4. **(Recommended) Surface the role on the session token** for fewer lookups.
   In **Clerk → Sessions → Customize session token**, add:

   ```json
   { "metadata": "{{user.public_metadata}}" }
   ```

   The app reads `sessionClaims.metadata.role` first and falls back to the full
   user record, so this step is optional but faster.

5. **Allowed redirect / paths.** Sign-in lives at `/sign-in`, sign-up at
   `/sign-up`. After auth, applicants land on `/apply`.

---

## 3. Supabase schema + RLS

Run the SQL below in the **Supabase SQL Editor** (Dashboard → SQL). It creates the
tables, indexes, and RLS policies.

> **About RLS + Clerk.** Requests from this app use the **service-role** key, which
> bypasses RLS — authorization is enforced in server code (`lib/auth.ts`,
> `lib/data.ts`). The policies below are defense-in-depth for any future direct
> (anon/authenticated) access and assume a Clerk-Supabase JWT integration where the
> Clerk user id is exposed as `auth.jwt() ->> 'sub'`. They deny-by-default so no
> data is world-readable even if a non-service key is ever used.

```sql
-- ---------- Enums ----------
do $$ begin
  create type application_status as enum
    ('draft','submitted','under_review','approved','rejected');
exception when duplicate_object then null; end $$;

do $$ begin
  create type document_type as enum
    ('drivers_license','medical_certificate','resume','other');
exception when duplicate_object then null; end $$;

-- ---------- Applications ----------
create table if not exists public.driver_applications (
  id                    uuid primary key default gen_random_uuid(),
  applicant_clerk_id    text not null,
  status                application_status not null default 'draft',
  assigned_recruiter_id text,
  full_name             text,
  email                 text,
  phone                 text,
  license_number        text,
  license_class         text,
  license_state         text,
  license_expiry        date,
  years_experience      int,
  has_cdl               boolean not null default false,
  desired_position      text,
  availability          text,
  applicant_notes       text,
  reviewer_notes        text,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  submitted_at          timestamptz
);
create index if not exists idx_apps_applicant on public.driver_applications(applicant_clerk_id);
create index if not exists idx_apps_recruiter on public.driver_applications(assigned_recruiter_id);
create index if not exists idx_apps_status    on public.driver_applications(status);

-- ---------- Documents ----------
create table if not exists public.application_documents (
  id                 uuid primary key default gen_random_uuid(),
  application_id     uuid not null references public.driver_applications(id) on delete cascade,
  applicant_clerk_id text not null,
  doc_type           document_type not null,
  file_path          text not null,
  file_name          text not null,
  mime_type          text,
  size_bytes         bigint,
  uploaded_at        timestamptz not null default now()
);
create index if not exists idx_docs_application on public.application_documents(application_id);
create index if not exists idx_docs_applicant   on public.application_documents(applicant_clerk_id);

-- ---------- Events (audit trail) ----------
create table if not exists public.application_events (
  id             uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.driver_applications(id) on delete cascade,
  actor_clerk_id text not null,
  actor_role     text not null,
  event_type     text not null,
  from_status    application_status,
  to_status      application_status,
  note           text,
  created_at     timestamptz not null default now()
);
create index if not exists idx_events_application on public.application_events(application_id);

-- ---------- Enable RLS ----------
alter table public.driver_applications  enable row level security;
alter table public.application_documents enable row level security;
alter table public.application_events    enable row level security;

-- ---------- Helper: current Clerk user id + role ----------
-- Assumes a Clerk<>Supabase JWT template exposing sub + public_metadata.role.
create or replace function public.clerk_uid() returns text
  language sql stable as $$ select auth.jwt() ->> 'sub' $$;

create or replace function public.clerk_role() returns text
  language sql stable as $$
    select coalesce(auth.jwt() -> 'public_metadata' ->> 'role', 'applicant')
  $$;

-- ---------- Applications policies ----------
-- Applicant: only their own rows.
create policy apps_applicant_select on public.driver_applications
  for select using (applicant_clerk_id = public.clerk_uid());
create policy apps_applicant_insert on public.driver_applications
  for insert with check (applicant_clerk_id = public.clerk_uid());
create policy apps_applicant_update on public.driver_applications
  for update using (
    applicant_clerk_id = public.clerk_uid() and status = 'draft'
  );

-- Recruiter: read + update applications assigned to them (never drafts).
create policy apps_recruiter_select on public.driver_applications
  for select using (
    public.clerk_role() = 'recruiter'
    and assigned_recruiter_id = public.clerk_uid()
    and status <> 'draft'
  );
create policy apps_recruiter_update on public.driver_applications
  for update using (
    public.clerk_role() = 'recruiter'
    and assigned_recruiter_id = public.clerk_uid()
    and status <> 'draft'
  );

-- HR admin: full access to all applications.
create policy apps_hr_all on public.driver_applications
  for all using (public.clerk_role() = 'hr_admin')
  with check (public.clerk_role() = 'hr_admin');

-- ---------- Documents policies ----------
create policy docs_applicant_select on public.application_documents
  for select using (applicant_clerk_id = public.clerk_uid());
create policy docs_applicant_insert on public.application_documents
  for insert with check (
    applicant_clerk_id = public.clerk_uid()
    and exists (
      select 1 from public.driver_applications a
      where a.id = application_id
        and a.applicant_clerk_id = public.clerk_uid()
        and a.status = 'draft'
    )
  );
create policy docs_applicant_delete on public.application_documents
  for delete using (
    applicant_clerk_id = public.clerk_uid()
    and exists (
      select 1 from public.driver_applications a
      where a.id = application_id and a.status = 'draft'
    )
  );
create policy docs_recruiter_select on public.application_documents
  for select using (
    public.clerk_role() = 'recruiter'
    and exists (
      select 1 from public.driver_applications a
      where a.id = application_id
        and a.assigned_recruiter_id = public.clerk_uid()
        and a.status <> 'draft'
    )
  );
create policy docs_hr_all on public.application_documents
  for all using (public.clerk_role() = 'hr_admin')
  with check (public.clerk_role() = 'hr_admin');

-- ---------- Events policies ----------
create policy events_applicant_select on public.application_events
  for select using (
    exists (
      select 1 from public.driver_applications a
      where a.id = application_id and a.applicant_clerk_id = public.clerk_uid()
    )
  );
create policy events_recruiter_select on public.application_events
  for select using (
    public.clerk_role() = 'recruiter'
    and exists (
      select 1 from public.driver_applications a
      where a.id = application_id and a.assigned_recruiter_id = public.clerk_uid()
    )
  );
create policy events_hr_all on public.application_events
  for all using (public.clerk_role() = 'hr_admin')
  with check (public.clerk_role() = 'hr_admin');

-- ---------- updated_at trigger ----------
create or replace function public.touch_updated_at() returns trigger
  language plpgsql as $$
  begin new.updated_at = now(); return new; end $$;

drop trigger if exists trg_apps_touch on public.driver_applications;
create trigger trg_apps_touch before update on public.driver_applications
  for each row execute function public.touch_updated_at();
```

---

## 4. Private Storage bucket

Documents live in a **private** bucket named `driver-documents`. Files are never
public; the app serves them only through `GET /api/documents/[id]`, which verifies
the caller's authorization and then issues a **60-second signed URL**.

Create the bucket in the SQL Editor (or Dashboard → Storage → New bucket, "Public"
**off**):

```sql
insert into storage.buckets (id, name, public)
values ('driver-documents', 'driver-documents', false)
on conflict (id) do nothing;
```

No public storage policies are needed — access flows exclusively through the
server (service-role) via signed URLs. If you later enable direct client uploads,
add object-level policies keyed on `(storage.foldername(name))[1] = public.clerk_uid()`
(the app namespaces every object path as `<clerkUserId>/<applicationId>/<docType>/<file>`).

Upload constraints enforced server-side (`app/actions.ts`): max **10 MB**, and only
`application/pdf`, `image/png`, `image/jpeg`, `image/webp`.

---

## 5. Assigning roles (operations)

- **New sign-ups** are `applicant` by default (no metadata needed).
- To make someone a **recruiter** or **hr_admin**, set `publicMetadata.role` in
  Clerk (Dashboard or Backend API). Recruiters then see only applications an
  HR admin assigned to them; HR admins see and manage everything.
- Recruiters are assigned to applications by an HR admin on the review screen
  (`/review/[id]`). The recruiter list is populated from Clerk users whose
  `publicMetadata.role` is `recruiter`.

---

## 6. Routes

| Path | Access |
| --- | --- |
| `/`, `/careers` | Public |
| `/sign-in`, `/sign-up` | Public (Clerk) |
| `/apply`, `/dashboard` | `applicant` |
| `/recruiter` | `recruiter`, `hr_admin` |
| `/hr` | `hr_admin` |
| `/review/[id]` | `recruiter` (if assigned), `hr_admin` |
| `/api/documents/[id]` | Authenticated + per-record authorization |
| `/denied` | Any signed-in user (shown on role failure) |

`middleware.ts` requires a Clerk session for all non-public routes; fine-grained
role checks run in each page/action/route via `requireRole` / `authorize`.

---

## 7. Local development

1. Ensure the env vars in section 1 are present in `.env.development.local`
   (the Supabase + Clerk integrations populate most of them).
2. Run the SQL from sections 3 and 4 against your Supabase project.
3. Set at least one Clerk user to `hr_admin` so you can exercise the full flow.
4. `pnpm dev`.
