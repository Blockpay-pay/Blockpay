"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AppImages } from "@/assets/app_images"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { Text } from "@/components/reuseables/text"
import { ApiError } from "@/lib/api/client"
import { useRegister } from "@/lib/api/hooks"

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_PATTERN = /^[\w.@+-]+$/
const MIN_PASSWORD_LENGTH = 8

function RegisterForm() {
  const router = useRouter()
  const register = useRegister()

  const [username, setUsername] = React.useState("")
  const [email, setEmail] = React.useState("")
  const [businessName, setBusinessName] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [submitted, setSubmitted] = React.useState(false)

  const isUsernameValid = USERNAME_PATTERN.test(username) && username.length <= 150
  const isEmailValid = EMAIL_PATTERN.test(email)
  const isBusinessNameValid = businessName.trim().length > 0
  const isPasswordValid = password.length >= MIN_PASSWORD_LENGTH
  const hasErrors = submitted && (!isUsernameValid || !isEmailValid || !isBusinessNameValid || !isPasswordValid)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitted(true)
    if (!isUsernameValid || !isEmailValid || !isBusinessNameValid || !isPasswordValid) return

    register.mutate(
      { username, email, password, business_name: businessName },
      { onSuccess: () => router.push("/account-created") }
    )
  }

  const serverError =
    register.error instanceof ApiError ? JSON.stringify(register.error.body) : register.error?.message

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-white px-6 py-16">
      <Link href="/">
        <Image src={AppImages.logo} alt="Blockpay" width={100} height={100} />
      </Link>

      <div className="w-full max-w-sm rounded-2xl border border-app-grey p-8">
        <Text as="h1" variant="h3" className="text-center">
          Create your BlockPay account
        </Text>
        <Text as="p" variant="small" className="mt-2 text-center">
          Set up your business workspace to pay people and get paid in USDC.
        </Text>

        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
          <AppInput
            label="Username"
            name="username"
            placeholder="northstar"
            value={username}
            onValueChange={setUsername}
            errorTag={submitted && !isUsernameValid ? "Invalid" : undefined}
          />
          <AppInput
            label="Work email"
            name="email"
            type="email"
            placeholder="maya@northstar.studio"
            value={email}
            onValueChange={setEmail}
            errorTag={submitted && !isEmailValid ? "Invalid email" : undefined}
            error={submitted && !isEmailValid ? "Please enter a valid work email address." : undefined}
          />
          <AppInput
            label="Business name"
            name="business-name"
            placeholder="Northstar Studio"
            value={businessName}
            onValueChange={setBusinessName}
            errorTag={submitted && !isBusinessNameValid ? "Required" : undefined}
          />
          <AppInput
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••••••"
            value={password}
            onValueChange={setPassword}
            errorTag={submitted && !isPasswordValid ? "Too short" : undefined}
          />
          {register.isError && (
            <Text as="p" variant="small" className="text-app-red">
              {serverError ?? "Registration failed. Please try again."}
            </Text>
          )}
          <AppButton
            type="submit"
            disabled={register.isPending || hasErrors}
            className="mt-2 w-full rounded-lg bg-app-black hover:bg-app-black/90"
          >
            {register.isPending ? "Creating account..." : "Create account"}
          </AppButton>
        </form>

        <Text as="p" variant="caption" className="mt-4 text-center">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-app-primary hover:underline">
            Sign in
          </Link>
        </Text>
      </div>
    </div>
  )
}

export { RegisterForm }


