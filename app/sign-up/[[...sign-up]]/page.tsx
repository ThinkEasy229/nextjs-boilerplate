import { SignUp } from "@clerk/nextjs"
import { SiteLogo } from "@/components/brand"

export default function SignUpPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-4 py-12">
      <SiteLogo />
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
            Create your ambassador account
          </h1>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            New accounts start as applicants. Recruiter and HR access is granted by an administrator.
          </p>
        </div>
        <div className="flex justify-center">
          <SignUp
            appearance={{
              elements: {
                cardBox: "shadow-lg border border-border",
              },
            }}
            fallbackRedirectUrl="/dashboard"
            signInUrl="/sign-in"
          />
        </div>
      </div>
    </main>
  )
}
