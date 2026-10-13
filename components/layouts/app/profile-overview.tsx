"use client"

import Link from "next/link"
import { AppButton } from "@/components/reuseables/app-button"
import { StatusBadge } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { useProfile } from "@/lib/api/hooks"

function ProfileOverview() {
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

  const initials = (profile.business_name || "??").slice(0, 2).toUpperCase()

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            Your profile
          </Text>
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            Manage your business details.
          </Text>
        </div>
        <AppButton render={<Link href="/app/profile/edit" />} className="rounded-lg bg-app-black hover:bg-app-black/90">
          Edit profile
        </AppButton>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_18rem]">
        <div className="rounded-2xl border border-app-grey bg-white p-5">
          <Text as="p" variant="small" className="mb-3 font-semibold text-app-dark-purple">
            Business information
          </Text>
          <div className="flex items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-app-grey/40 text-sm font-semibold text-app-dark-purple">
              {initials}
            </span>
            <div>
              <Text as="p" variant="small" className="font-medium text-app-dark-purple">
                {profile.business_name || "Unnamed business"}
              </Text>
              <Text as="p" variant="caption" className="text-app-primary">
                @{profile.username}
              </Text>
            </div>
          </div>
          <dl className="mt-4 flex flex-col gap-1.5 text-sm">
            <div className="flex gap-2">
              <dt className="text-app-grey-light">Login email</dt>
              <dd className="text-app-dark-purple">{profile.email ?? "\u2014"}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-app-grey-light">Contact email</dt>
              <dd className="text-app-dark-purple">{profile.contact_email ?? "\u2014"}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-app-grey-light">Stellar wallet</dt>
              <dd className="font-mono text-app-dark-purple">{profile.stellar_wallet ?? "Not connected"}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="text-app-grey-light">Joined</dt>
              <dd className="text-app-dark-purple">{profile.created_at}</dd>
            </div>
          </dl>
        </div>

        <div className="rounded-2xl border border-app-grey bg-white p-4">
          <Text as="p" variant="small" className="font-semibold text-app-dark-purple">
            Business membership
          </Text>
          <StatusBadge label="Active" tone="green" className="mt-2" />
          <Text as="p" variant="caption" className="mt-2">
            Organization &middot; {profile.business_name || "Unnamed business"}
          </Text>
        </div>
      </div>
    </div>
  )
}

export { ProfileOverview }

