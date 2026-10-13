import Link from "next/link"
import { AppButton } from "@/components/reuseables/app-button"
import { Text } from "@/components/reuseables/text"

function CtaSection() {
  return (
    <section className="border-b border-app-primary bg-app-primary-dark">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 px-6 py-16 text-center">
        <Text as="h2" variant="h2" className="text-white">
          Ready to streamline global payroll?
        </Text>
        <Text as="p" variant="small" className="max-w-xl text-white/70">
          Register your BlockPay workspace today and run your first instant Stellar transaction in less than five
          minutes.
        </Text>
        <AppButton render={<Link href="/register" />} className="mt-2">
          Connect to Wallet
        </AppButton>
      </div>
    </section>
  )
}

export { CtaSection }
