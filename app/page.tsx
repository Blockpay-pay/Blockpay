import type { Metadata } from "next"
import { NavBar } from "@/components/layouts/landing/nav-bar"
import { Hero } from "@/components/layouts/landing/hero"
import { Steps } from "@/components/layouts/landing/steps"
import { ControlSection } from "@/components/layouts/landing/control-section"
import { FeaturesSection } from "@/components/layouts/landing/features-section"
import { CustodySection } from "@/components/layouts/landing/custody-section"
import { TestimonialsSection } from "@/components/layouts/landing/testimonials-section"
import { FaqSection } from "@/components/layouts/landing/faq-section"
import { CtaSection } from "@/components/layouts/landing/cta-section"
import { Footer } from "@/components/layouts/landing/footer"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "BlockPay",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  description:
    "Non-custodial USDC payroll and invoicing on the Stellar network.",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
}

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <NavBar />
      <Hero />
      <Steps />
      <ControlSection />
      <FeaturesSection />
      <CustodySection />
      <TestimonialsSection />
      <FaqSection />
      <CtaSection />
      <Footer />
    </div>
  )
}

