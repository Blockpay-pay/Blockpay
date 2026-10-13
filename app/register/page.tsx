import type { Metadata } from "next"
import { RegisterForm } from "@/components/layouts/auth/register-form"

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false, follow: false },
}

export default function RegisterPage() {
  return <RegisterForm />
}
