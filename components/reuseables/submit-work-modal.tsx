"use client"

import * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { X } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { Text } from "@/components/reuseables/text"

interface SubmitWorkModalProps {
  trigger: React.ReactElement
  files: string[]
  posterName: string
  onConfirm: () => Promise<void> | void
}

function SubmitWorkModal({ trigger, files, posterName, onConfirm }: SubmitWorkModalProps) {
  const [open, setOpen] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handleConfirm() {
    setSubmitting(true)
    setError(null)
    try {
      await onConfirm()
      setOpen(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Try again.")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger render={trigger} />
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-app-grey bg-white p-6 shadow-xl">
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-lg font-semibold text-app-dark-purple">Submit work</Dialog.Title>
            <Dialog.Close className="rounded-full p-1 text-app-grey-light hover:bg-app-light-primary">
              <X className="size-4" />
            </Dialog.Close>
          </div>
          <div className="mt-4 flex flex-col gap-3">
            <Text as="p" variant="small" className="text-app-grey-light">
              Submitting to {posterName}. The following files will be sent:
            </Text>
            <ul className="flex flex-col gap-1 rounded-lg border border-app-grey bg-app-light-primary/40 p-3 text-sm text-app-dark-purple">
              {files.map((file) => (
                <li key={file} className="truncate">
                  {file}
                </li>
              ))}
            </ul>
            {error && (
              <Text as="p" variant="small" className="text-app-red">
                {error}
              </Text>
            )}
            <AppButton onClick={handleConfirm} disabled={submitting}>
              {submitting ? "Submitting..." : "Confirm submission"}
            </AppButton>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export { SubmitWorkModal }
