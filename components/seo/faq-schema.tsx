import { SERVICE_FAQS } from "@/lib/faq"

/**
 * FAQPage structured data (JSON-LD). The questions/answers here MUST match the
 * FAQ copy rendered visibly on the page (see HomeFaq) — Google requires parity
 * between marked-up and on-screen content for FAQ rich results.
 */
export function FaqSchema() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: SERVICE_FAQS.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: f.answer,
      },
    })),
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  )
}
