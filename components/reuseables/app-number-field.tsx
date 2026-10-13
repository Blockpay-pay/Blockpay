"use client"

import { NumberField } from "@base-ui/react/number-field"
import { Minus, Plus } from "lucide-react"
import { cn } from "cn"

interface AppNumberFieldProps {
  label?: string
  value: number
  onValueChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  className?: string
}

function AppNumberField({ label, value, onValueChange, min = 0, max, step = 1, className }: AppNumberFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <span className="text-sm font-medium text-app-dark-purple">{label}</span>}
      <NumberField.Root value={value} onValueChange={(next) => onValueChange(next ?? 0)} min={min} max={max} step={step}>
        <NumberField.Group className={cn("flex items-center gap-2", className)}>
          <NumberField.Decrement className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-app-grey text-app-dark-purple hover:bg-app-grey/20">
            <Minus className="size-3.5" />
          </NumberField.Decrement>
          <NumberField.Input className="h-9 w-full min-w-0 rounded-lg border border-app-grey bg-white px-2 text-center text-sm text-app-dark-purple outline-none focus:border-app-primary" />
          <NumberField.Increment className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-app-grey text-app-dark-purple hover:bg-app-grey/20">
            <Plus className="size-3.5" />
          </NumberField.Increment>
        </NumberField.Group>
      </NumberField.Root>
    </div>
  )
}

export { AppNumberField }
