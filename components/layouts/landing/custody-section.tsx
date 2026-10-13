import Image from "next/image"
import Link from "next/link"
import { AppImages } from "@/assets/app_images"
import { AppButton } from "@/components/reuseables/app-button"
import { Text } from "@/components/reuseables/text"

function CustodySection() {
  return (
    <section className="bg-app-primary-dark">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-6 py-20 md:grid-cols-2">
        <div className="flex flex-col gap-5">
          <Text as="h2" variant="h2" className="text-white">
            Guarantees full asset custody
          </Text>
          <Text as="p" variant="body" className="max-w-md text-white/70">
            BlockPay operates as a pure software layer on the Stellar blockchain. We do not maintain digital custody
            of business funds, meaning you retain complete, trustless control over your digital treasury.
          </Text>
          <AppButton render={<Link href="/register" />} className="w-fit">
            Connect to Wallet
          </AppButton>
        </div>
        <div className="relative min-h-[28rem] overflow-hidden rounded-2xl">
          <Image src={AppImages.manCall} alt="" fill className="object-cover" />
        </div>
      </div>
    </section>
  )
}

export { CustodySection }
