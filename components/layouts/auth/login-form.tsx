"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AppImages } from "@/assets/app_images"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { Text } from "@/components/reuseables/text"
import { useLogin, useNetworkInfo, useRequestChallenge, useWalletVerify } from "@/lib/api/hooks"
import { connectWallet, signNonceWithWallet, WalletKitError } from "@/lib/stellar/wallet-kit"

function LoginForm() {
  const router = useRouter()
  const login = useLogin()
  const requestChallenge = useRequestChallenge()
  const walletVerify = useWalletVerify()
  const { data: networkInfo } = useNetworkInfo()
  const [username, setUsername] = React.useState("")
  const [password, setPassword] = React.useState("")
  const [walletSigningIn, setWalletSigningIn] = React.useState(false)
  const [walletError, setWalletError] = React.useState<string | null>(null)

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    login.mutate({ username, password }, { onSuccess: () => router.push("/app/overview") })
  }

  async function handleWalletSignIn() {
    if (!networkInfo) return
    setWalletSigningIn(true)
    setWalletError(null)
    try {
      const publicKey = await connectWallet()
      const { nonce } = await requestChallenge.mutateAsync({ public_key: publicKey })
      const signature = await signNonceWithWallet(nonce, publicKey, networkInfo.network_passphrase)
      await walletVerify.mutateAsync({ public_key: publicKey, nonce, signature })
      router.push("/app/overview")
    } catch (error) {
      setWalletError(error instanceof WalletKitError ? error.message : "Could not sign in with your wallet.")
    } finally {
      setWalletSigningIn(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-white px-6 py-16">
      <Link href="/">
        <Image src={AppImages.logo} alt="Blockpay" width={100} height={100} />
      </Link>

      <div className="w-full max-w-sm rounded-2xl border border-app-grey p-8">
        <Text as="h1" variant="h3" className="text-center">
          Welcome back!
        </Text>
        <Text as="p" variant="small" className="mt-2 text-center">
          Sign in to your Account
        </Text>

        <form onSubmit={handleSubmit} noValidate className="mt-6 flex flex-col gap-4">
          <AppInput
            label="Username"
            name="username"
            placeholder="northstar"
            value={username}
            onValueChange={setUsername}
            required
          />
          <AppInput
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••••••"
            value={password}
            onValueChange={setPassword}
            required
          />
          {login.isError && (
            <Text as="p" variant="small" className="text-app-red">
              Incorrect username or password.
            </Text>
          )}
          <AppButton
            type="submit"
            disabled={login.isPending}
            className="mt-2 w-full rounded-lg bg-app-black hover:bg-app-black/90"
          >
            {login.isPending ? "Signing in..." : "Sign in"}
          </AppButton>
        </form>

        <div className="mt-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-app-grey" />
          <Text as="span" variant="caption">
            or
          </Text>
          <div className="h-px flex-1 bg-app-grey" />
        </div>

        {walletError && (
          <Text as="p" variant="small" className="mt-3 text-app-red">
            {walletError}
          </Text>
        )}
        <AppButton
          variant="outline"
          color="#111827"
          disabled={walletSigningIn || !networkInfo}
          onClick={handleWalletSignIn}
          className="mt-3 w-full rounded-lg"
        >
          {walletSigningIn ? "Signing in..." : "Sign in with Stellar wallet"}
        </AppButton>

        <Text as="p" variant="caption" className="mt-4 text-center">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-medium text-app-primary hover:underline">
            Create Account
          </Link>
        </Text>
      </div>
    </div>
  )
}

export { LoginForm }


