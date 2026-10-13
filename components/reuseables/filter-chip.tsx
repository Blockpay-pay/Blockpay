"use client"

import { X } from "lucide-react"
import { cn } from "cn"

interface FilterChipProps {
  label: string
  selected?: boolean
  onRemove?: () => void
  className?: string
}

function FilterChip({ label, selected = false, onRemove, className }: FilterChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
        selected
          ? "border-app-primary bg-app-light-primary text-app-primary"
          : "border-app-grey bg-white text-app-grey-light",
        className
      )}
    >
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label} filter`}
        className="rounded-full p-0.5 hover:bg-black/5"
      >
        <X className="size-3" />
      </button>
    </span>
  )
}

export { FilterChip }
