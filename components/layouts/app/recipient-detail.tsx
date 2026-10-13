"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { TriangleAlert } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { AppModal } from "@/components/reuseables/app-modal"
import { StatusBadge, type StatusBadgeTone } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import { useDeleteRecipient, useRecipient } from "@/lib/api/hooks"
import type { RoleType } from "@/lib/api/schemas"

const typeTone: Record<RoleType, StatusBadgeTone> = {
  employee: "green",
  contractor: "purple",
  freelancer: "blue",
}

interface RecipientDetailProps {
  id: string
}

function RecipientDetail({ id }: RecipientDetailProps) {
  const router = useRouter()
  const { data: recipient, isLoading, isError } = useRecipient(id)
  const deleteRecipient = useDeleteRecipient()

  if (isLoading) {
    return (
      <Text as="p" variant="small" className="text-app-grey-light">
        Loading recipient...
      </Text>
    )
  }

  if (isError || !recipient) {
    return (
      <Text as="p" variant="small" className="text-app-red">
        Could not load this recipient.
      </Text>
    )
  }

  function handleDelete() {
    deleteRecipient.mutate(id, { onSuccess: () => router.push("/app/team") })
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Text as="h1" variant="h2" className="text-app-primary-dark">
            {recipient.name}
          </Text>
          <StatusBadge label={recipient.is_active ? "ACTIVE" : "INACTIVE"} tone={recipient.is_active ? "green" : "grey"} className="mt-2 uppercase" />
          <Text as="p" variant="small" className="mt-1 text-app-grey-light">
            <StatusBadge label={recipient.role_type} tone={typeTone[recipient.role_type]} className="normal-case" />
          </Text>
        </div>
        <div className="flex items-center gap-2">
          <AppButton render={<Link href={`/app/team/${id}/edit`} />} className="rounded-lg bg-app-black hover:bg-app-black/90">
            Edit recipient
          </AppButton>
          <AppModal
            trigger={<AppButton className="rounded-lg bg-app-red hover:bg-app-red/90">Delete</AppButton>}
            title="Remove recipient"
            description={
              <>
                Are you sure you want to remove <strong className="font-semibold">{recipient.name}</strong> from your
                payment directory? This action cannot be undone.
              </>
            }
            footer={
              <>
                <Dialog.Close render={<AppButton variant="outline">Cancel</AppButton>} />
                <Dialog.Close
                  render={
                    <AppButton disabled={deleteRecipient.isPending} onClick={handleDelete} className="bg-app-red hover:bg-app-red/90">
                      {deleteRecipient.isPending ? "Deleting..." : "Delete recipient"}
                    </AppButton>
                  }
                />
              </>
            }
          >
            <div className="flex items-start gap-2 rounded-lg border border-app-red bg-app-red/5 p-3">
              <TriangleAlert className="mt-0.5 size-4 shrink-0 text-app-red" />
              <div>
                <Text as="p" variant="small" className="font-semibold text-app-red">
                  Consequences:
                </Text>
                <Text as="p" variant="caption" className="mt-0.5 text-app-red/80">
                  Any payroll runs or invoices referencing {recipient.name}&apos;s wallet address will keep their
                  historical records, but this recipient will no longer appear in your directory.
                </Text>
              </div>
            </div>
          </AppModal>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-app-grey bg-white p-4">
          <Text as="p" variant="caption">
            Default amount
          </Text>
          <Text as="p" variant="body" className="mt-1 font-semibold text-app-dark-purple">
            {Number(recipient.default_amount || 0).toFixed(2)} USDC
          </Text>
        </div>
        <div className="rounded-2xl border border-app-grey bg-white p-4">
          <Text as="p" variant="caption">
            Department
          </Text>
          <Text as="p" variant="body" className="mt-1 font-semibold text-app-dark-purple">
            {recipient.department || "\u2014"}
          </Text>
        </div>
        <div className="rounded-2xl border border-app-grey bg-white p-4">
          <Text as="p" variant="caption">
            Email
          </Text>
          <Text as="p" variant="body" className="mt-1 font-semibold text-app-dark-purple">
            {recipient.email || "\u2014"}
          </Text>
        </div>
      </div>

      <div className="rounded-2xl border border-app-grey bg-white p-5">
        <Text as="p" variant="caption" className="font-semibold uppercase tracking-wide">
          Recipient information
        </Text>

        <div className="mt-4">
          <Text as="p" variant="small" className="font-medium text-app-dark-purple">
            Stellar wallet address
          </Text>
          <div className="mt-1.5 rounded-lg border border-app-grey bg-white px-3 py-2 font-mono text-sm text-app-dark-purple">
            {recipient.stellar_address}
          </div>
        </div>
      </div>
    </div>
  )
}

export { RecipientDetail }

