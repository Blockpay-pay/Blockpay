import Image from "next/image"
import Link from "next/link"
import { AppImages } from "@/assets/app_images"
import { AppButton } from "@/components/reuseables/app-button"
import { Text } from "@/components/reuseables/text"

function Hero() {
  return (
    <section className="bg-white">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 pt-20 pb-16 text-center">
        <Text as="h1" variant="h1" className="text-4xl leading-tight text-app-primary-dark sm:text-5xl">
          Pay global teams instantly with USDC.
        </Text>
        <Text as="p" variant="body" className="max-w-2xl text-app-grey-light">
          The non-custodial business workspace on Stellar. Set up payroll, send multi-recipient runs, and collect
          invoice payments in stablecoins with next-to-zero fees.
        </Text>
        <div className="mt-2 flex flex-col items-center gap-4 sm:flex-row">
          <AppButton
            render={<Link href="/register" />}
            className="rounded-full bg-app-primary-dark px-6 hover:bg-app-primary-dark/90"
          >
            Connect to Wallet
          </AppButton>
          <AppButton
            render={<Link href="/login" />}
            variant="outline"
            color="#0F1D40"
            className="rounded-full px-6"
          >
            Connect to Wallet
          </AppButton>
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-6 pb-24">
        <div className="overflow-hidden rounded-2xl border border-app-grey shadow-2xl">
          <Image
            src={AppImages.overviewDesktop}
            alt="Blockpay dashboard overview"
            width={1200}
            height={720}
            className="h-auto w-full"
            priority
          />
        </div>
      </div>
    </section>
  )
}

export { Hero }
