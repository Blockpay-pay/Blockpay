"use client"

import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { TriangleAlert } from "lucide-react"
import { cn } from "cn"

interface AppInputProps extends Omit<InputPrimitive.Props, "className"> {
  label?: string
  /** Full-sentence message shown below the input, with a warning icon. */
  error?: string
  /** Short status shown to the right of the label, e.g. "Required" or "Invalid email". */
  errorTag?: string
  icon?: React.ReactNode
  rightSlot?: React.ReactNode
  className?: string
}

function AppInput({ label, error, errorTag, icon, rightSlot, className, id, name, ...props }: AppInputProps) {
  const inputId = id ?? name
  const hasError = Boolean(error || errorTag)

  return (
    <div className="flex flex-col gap-1.5">
      {(label || errorTag) && (
        <div className="flex items-center justify-between gap-2">
          {label && (
            <label htmlFor={inputId} className="text-sm font-medium text-app-dark-purple">
              {label}
            </label>
          )}
          {errorTag && <span className="text-xs font-medium text-app-red">{errorTag}</span>}
        </div>
      )}
      <div className="relative flex items-center">
        {icon && (
          <span className="pointer-events-none absolute left-3 flex items-center text-app-grey-light">
            {icon}
          </span>
        )}
        <InputPrimitive
          id={inputId}
          name={name}
          className={cn(
            "h-10 w-full rounded-lg border border-app-grey bg-white px-3 text-sm text-app-dark-purple outline-none placeholder:text-app-grey-light focus:border-app-primary",
            icon && "pl-9",
            rightSlot && "pr-9",
            hasError && "border-app-red bg-app-red/5 text-app-red focus:border-app-red",
            className
          )}
          {...props}
        />
        {rightSlot && <span className="absolute right-3 flex items-center">{rightSlot}</span>}
      </div>
      {error && (
        <span className="flex items-center gap-1.5 text-xs text-app-red">
          <TriangleAlert className="size-3.5 shrink-0" />
          {error}
        </span>
      )}
    </div>
  )
}

export { AppInput }

