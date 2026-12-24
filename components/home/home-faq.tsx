import Link from "next/link"

import { FaqSchema } from "@/components/seo/faq-schema"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { SERVICE_FAQS } from "@/lib/faq"

/**
 * Visible FAQ section on the home page. Pairs with FaqSchema (identical copy)
 * so the same answers power both the on-page accordion and FAQ rich results.
 */
export function HomeFaq() {
  return (
    <section id="faq" className="scroll-mt-24 border-b border-border bg-background">
      <div className="mx-auto max-w-4xl px-4 py-20 sm:px-6 md:py-24 lg:px-8">
        <div className="flex flex-col gap-3 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-accent">Questions, answered</p>
          <h2 className="text-balance font-serif text-4xl font-black tracking-tight sm:text-5xl">
            Frequently asked questions
          </h2>
        </div>

        <Accordion className="mt-10 w-full">
          {SERVICE_FAQS.map((faq, i) => (
            <AccordionItem key={faq.question} value={`faq-${i}`}>
              <AccordionTrigger className="text-left font-serif text-lg font-bold">
                {faq.question}
              </AccordionTrigger>
              <AccordionContent className="text-base leading-relaxed text-muted-foreground text-pretty">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <p className="mt-10 text-center text-muted-foreground">
          Still have questions?{" "}
          <Link href="/contact" className="font-semibold text-accent underline-offset-4 hover:underline">
            Get in touch
          </Link>{" "}
          or{" "}
          <Link href="/free-mockup" className="font-semibold text-accent underline-offset-4 hover:underline">
            grab a free mockup
          </Link>
          .
        </p>

        <FaqSchema />
      </div>
    </section>
  )
}
