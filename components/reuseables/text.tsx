import * as React from "react"
import { cn } from "cn"

type TextElement = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "span" | "label"
type TextVariant = "h1" | "h2" | "h3" | "h4" | "body" | "small" | "caption"

const variantClasses: Record<TextVariant, string> = {
  h1: "text-4xl font-bold text-app-dark-purple",
  h2: "text-3xl font-semibold text-app-dark-purple",
  h3: "text-2xl font-semibold text-app-dark-purple",
  h4: "text-xl font-semibold text-app-dark-purple",
  body: "text-base text-app-dark-purple",
  small: "text-sm text-app-grey-light",
  caption: "text-xs text-app-grey-light",
}

interface TextProps extends React.HTMLAttributes<HTMLElement> {
  as?: TextElement
  variant?: TextVariant
}

function Text({ as = "p", variant = "body", className, children, ...props }: TextProps) {
  return React.createElement(
    as,
    { className: cn(variantClasses[variant], className), ...props },
    children
  )
}

export { Text }
