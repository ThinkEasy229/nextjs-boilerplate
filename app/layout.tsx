import { ClerkProvider } from "@clerk/nextjs"
import { Analytics } from "@vercel/analytics/next"
import type { Metadata, Viewport } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { AssistantWidget } from "@/components/assistant/assistant-widget"
import { LocaleProvider } from "@/components/i18n/locale-provider"
import { LocalBusinessSchema } from "@/components/seo/local-business-schema"
import { Toaster } from "@/components/ui/sonner"
import { BUSINESS, formattedAddress } from "@/lib/business"
import { getPublishableKey } from "@/lib/clerk-keys"
import { getLocale } from "@/lib/i18n/server"
import "./globals.css"

const geistSans = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
})

const seoTitle = `${BUSINESS.name} — Vehicle Wraps & Billboard Advertising in ${BUSINESS.address.city}, ${BUSINESS.address.region}`
const seoDescription = `${BUSINESS.name} designs vehicle wraps and digital & traditional billboard advertising for local businesses in ${formattedAddress()} and brands nationwide. See a free photorealistic mockup of your idea in seconds.`

export const metadata: Metadata = {
  metadataBase: new URL(BUSINESS.url),
  title: {
    default: seoTitle,
    template: `%s — ${BUSINESS.name}`,
  },
  description: seoDescription,
  applicationName: BUSINESS.name,
  keywords: [
    "vehicle wraps",
    "car wraps",
    "mobile advertising",
    "truck wraps",
    `vehicle wraps ${BUSINESS.address.city} ${BUSINESS.address.region}`,
    "billboard advertising",
    "digital billboards",
    "out of home advertising",
    "vehicle wrap mockup",
    `advertising agency ${BUSINESS.address.city}`,
    ...BUSINESS.localAreas,
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: BUSINESS.name,
    title: seoTitle,
    description: seoDescription,
    url: BUSINESS.url,
    locale: "en_US",
    images: [
      {
        url: "/veterans/hero-flag-eagle.png",
        alt: `${BUSINESS.name} — now hiring veterans, American flag with bald eagle`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: seoTitle,
    description: seoDescription,
    images: ["/veterans/hero-flag-eagle.png"],
  },
  robots: { index: true, follow: true },
  generator: "v0.app",
  icons: {
    icon: [
      { url: "/icon-light-32x32.png", media: "(prefers-color-scheme: light)" },
      { url: "/icon-dark-32x32.png", media: "(prefers-color-scheme: dark)" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: "/apple-icon.png",
  },
}

export const viewport: Viewport = {
  colorScheme: "dark",
  themeColor: "#1a1f2b",
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const locale = await getLocale()

  return (
    <ClerkProvider publishableKey={getPublishableKey()} afterSignOutUrl="/">
      <html lang={locale} className={`dark ${geistSans.variable} ${geistMono.variable} bg-background`}>
        <body className="font-sans antialiased">
          <LocaleProvider initialLocale={locale}>
            <LocalBusinessSchema />
            {children}
            <AssistantWidget />
            <Toaster richColors position="top-center" />
            {process.env.NODE_ENV === "production" && <Analytics />}
          </LocaleProvider>
        </body>
      </html>
    </ClerkProvider>
  )
}
