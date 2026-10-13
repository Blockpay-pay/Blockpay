import type { Metadata } from "next"
import { AccountCreatedForm } from "@/components/layouts/auth/account-created-form"

export const metadata: Metadata = {
  title: "Account created",
  robots: { index: false, follow: false },
}

export default function AccountCreatedPage() {
  return <AccountCreatedForm />
}
