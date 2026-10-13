"use client"

import type { ReactNode } from "react"
import { Checkbox } from "@base-ui/react/checkbox"
import { Check } from "lucide-react"
import { cn } from "cn"

interface AppCheckboxProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  label: ReactNode
  name?: string
  className?: string
}

function AppCheckbox({ checked, onCheckedChange, label, name, className }: AppCheckboxProps) {
  return (
    <label className={cn("flex cursor-pointer items-start gap-2.5 text-sm text-app-dark-purple", className)}>
      <Checkbox.Root
        name={name}
        checked={checked}
        onCheckedChange={onCheckedChange}
        className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border border-app-grey bg-white data-[checked]:border-app-black data-[checked]:bg-app-black"
      >
        <Checkbox.Indicator className="flex text-white">
          <Check className="size-3" />
        </Checkbox.Indicator>
      </Checkbox.Root>
      <span>{label}</span>
    </label>
  )
}

export { AppCheckbox }
