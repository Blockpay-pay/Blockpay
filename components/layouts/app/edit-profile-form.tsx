"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AppButton } from "@/components/reuseables/app-button"
import { AppInput } from "@/components/reuseables/app-input"
import { Text } from "@/components/reuseables/text"
import { useProfile, useUpdateProfile } from "@/lib/api/hooks"
import type { BusinessProfile } from "@/lib/api/schemas"

function EditProfileForm() {
  const { data: profile, isLoading, isError } = useProfile()

  if (isLoading) {
    return (
      <Text as="p" variant="small" className="text-app-grey-light">
        Loading profile...
      </Text>
    )
  }

  if (isError || !profile) {
    return (
      <Text as="p" variant="small" className="text-app-red">
        Could not load your profile.
      </Text>
    )
  }

  return <EditProfileFields profile={profile} />
}

function EditProfileFields({ profile }: { profile: BusinessProfile }) {
  const router = useRouter()
  const updateProfile = useUpdateProfile()

  const [businessName, setBusinessName] = React.useState(profile.business_name ?? "")
  const [contactEmail, setContactEmail] = React.useState(profile.contact_email ?? "")
  const [stellarWallet, setStellarWallet] = React.useState(profile.stellar_wallet ?? "")

  function handleSave() {
    updateProfile.mutate(
      {
        business_name: businessName,
        contact_email: contactEmail || null,
        stellar_wallet: stellarWallet || null,
      },
      { onSuccess: () => router.push("/app/profile") }
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Text as="h1" variant="h2" className="text-app-primary-dark">
          Edit your profile
        </Text>
        <Text as="p" variant="small" className="mt-1 text-app-grey-light">
          Update your business details.
        </Text>
      </div>

      <div className="rounded-2xl border border-app-grey bg-white p-5">
        <Text as="p" variant="small" className="mb-3 font-semibold text-app-dark-purple">
          Business details
        </Text>
        <AppInput label="Business name *" name="business-name" value={businessName} onValueChange={setBusinessName} />
        <div className="mt-4">
          <AppInput label="Contact email" name="contact-email" type="email" value={contactEmail} onValueChange={setContactEmail} />
        </div>
        <div className="mt-4">
          <AppInput label="Stellar wallet" name="stellar-wallet" value={stellarWallet} onValueChange={setStellarWallet} />
        </div>

        {updateProfile.isError && (
          <Text as="p" variant="small" className="mt-2 text-app-red">
            Could not save your profile. Please try again.
          </Text>
        )}

        <div className="mt-5 flex items-center gap-2">
          <AppButton render={<Link href="/app/profile" />} variant="outline" color="#111827" className="rounded-lg">
            Cancel
          </AppButton>
          <AppButton
            disabled={!businessName.trim() || updateProfile.isPending}
            onClick={handleSave}
            className="rounded-lg bg-app-black hover:bg-app-black/90"
          >
            {updateProfile.isPending ? "Saving..." : "Save changes"}
          </AppButton>
        </div>
      </div>
    </div>
  )
}

export { EditProfileForm }


