import * as React from "react"
import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const appButtonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors outline-none disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-app-primary text-white hover:bg-app-primary/90",
        swamp: "bg-app-swamp-green text-white hover:bg-app-swamp-green/90",
        outline: "border bg-transparent",
      },
    },
    defaultVariants: {
      variant: "primary",
    },
  }
)

interface AppButtonProps
  extends ButtonPrimitive.Props,
    VariantProps<typeof appButtonVariants> {
  /** Border/text color for the `outline` variant. Defaults to the app primary color. */
  color?: string
}

function AppButton({ className, variant = "primary", color, style, ...props }: AppButtonProps) {
  const outlineStyle =
    variant === "outline" ? { borderColor: color ?? "#4F46E5", color: color ?? "#4F46E5", ...style } : style

  return (
    <ButtonPrimitive
      data-slot="app-button"
      className={cn(appButtonVariants({ variant, className }))}
      style={outlineStyle}
      {...props}
    />
  )
}

export { AppButton, appButtonVariants }
