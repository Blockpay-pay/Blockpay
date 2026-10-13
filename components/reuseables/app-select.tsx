"use client"

import { Select } from "@base-ui/react/select"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "cn"

interface AppSelectOption {
  label: string
  value: string
}

interface AppSelectProps {
  label?: string
  name?: string
  placeholder?: string
  options: AppSelectOption[]
  value?: string
  onValueChange?: (value: string) => void
  className?: string
}

function AppSelect({ label, name, placeholder = "Select...", options, value, onValueChange, className }: AppSelectProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <span className="text-sm font-medium text-app-dark-purple">{label}</span>}
      <Select.Root name={name} value={value} onValueChange={(next) => onValueChange?.(next ?? "")}>
        <Select.Trigger
          className={cn(
            "flex h-10 w-full items-center justify-between rounded-lg border border-app-grey bg-white px-3 text-sm text-app-dark-purple outline-none focus:border-app-primary",
            className
          )}
        >
          <Select.Value placeholder={placeholder} />
          <Select.Icon>
            <ChevronDown className="size-4 text-app-grey-light" />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Positioner sideOffset={4} className="z-50">
            <Select.Popup className="rounded-lg border border-app-grey bg-white p-1 shadow-lg">
              <Select.List>
                {options.map((option) => (
                  <Select.Item
                    key={option.value}
                    value={option.value}
                    className="flex cursor-pointer items-center justify-between rounded-md px-3 py-2 text-sm text-app-dark-purple outline-none data-[highlighted]:bg-app-light-primary"
                  >
                    <Select.ItemText>{option.label}</Select.ItemText>
                    <Select.ItemIndicator>
                      <Check className="size-4 text-app-primary" />
                    </Select.ItemIndicator>
                  </Select.Item>
                ))}
              </Select.List>
            </Select.Popup>
          </Select.Positioner>
        </Select.Portal>
      </Select.Root>
    </div>
  )
}

export { AppSelect }
export type { AppSelectOption }
