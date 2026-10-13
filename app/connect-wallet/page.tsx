import type { Metadata } from "next"
import { ConnectWalletForm } from "@/components/layouts/auth/connect-wallet-form"

export const metadata: Metadata = {
  title: "Connect wallet",
  robots: { index: false, follow: false },
}

export default function ConnectWalletPage() {
  return <ConnectWalletForm />
}
