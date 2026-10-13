"use client"

import Image from "next/image"
import Link from "next/link"
import { AppImages } from "@/assets/app_images"
import { AppButton } from "@/components/reuseables/app-button"
import { Text } from "@/components/reuseables/text"
import { useProfile } from "@/lib/api/hooks"

function AccountCreatedForm() {
  const { data: profile } = useProfile()
  const workspace = profile?.business_name ?? "your workspace"

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-white px-6 py-16">
      <Link href="/">
        <Image src={AppImages.logo} alt="Blockpay" width={100} height={100} />
      </Link>

      <div className="w-full max-w-sm rounded-2xl border border-app-grey p-8">
        <Text as="h1" variant="h3" className="text-center">
          Account created successfully!
        </Text>
        <Text as="p" variant="small" className="mt-2 text-center">
          Welcome to BlockPay. Your workspace <span className="font-semibold text-app-dark-purple">{workspace}</span>{" "}
          is initialized and ready to deploy payments.
        </Text>

        <div className="mt-6 border-t border-app-grey pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold tracking-wide text-app-dark-purple uppercase">Step 1 of 2 complete</span>
            <span className="text-app-grey-light">50%</span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-app-grey">
            <div className="h-full w-1/2 rounded-full bg-app-primary" />
          </div>
          <Text as="p" variant="caption" className="mt-2 text-center tracking-wide uppercase">
            Next step
          </Text>
        </div>

        <AppButton
          render={<Link href="/connect-wallet" />}
          className="mt-4 w-full rounded-lg bg-app-black hover:bg-app-black/90"
        >
          Connect Stellar Wallet
        </AppButton>
      </div>
    </div>
  )
}

export { AccountCreatedForm }
