import { SignIn } from "@clerk/nextjs"
import { SiteLogo } from "@/components/brand"

export default function SignInPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-background px-4 py-12">
      <SiteLogo />
      <div className="w-full max-w-md">
        <div className="mb-6 text-center">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground text-balance">
            Sign in to your Think Easy portal
          </h1>
          <p className="mt-2 text-sm text-muted-foreground text-pretty">
            Clients, drivers, employees, and owners are routed to their secure workspace after sign-in.
          </p>
        </div>
        <div className="flex justify-center">
          <SignIn
            appearance={{
              elements: {
                cardBox: "shadow-lg border border-border",
              },
            }}
            fallbackRedirectUrl="/account"
            signUpUrl="/sign-up"
          />
        </div>
      </div>
    </main>
  )
}
