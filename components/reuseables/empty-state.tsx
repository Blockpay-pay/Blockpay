import type { ReactNode } from "react"
import { cn } from "cn"
import { Text } from "@/components/reuseables/text"

interface EmptyStateProps {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
  className?: string
}

function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-app-grey bg-white px-6 py-12 text-center",
        className
      )}
    >
      <div className="flex size-12 items-center justify-center rounded-full bg-app-light-primary text-app-primary">
        {icon}
      </div>
      <Text as="h3" variant="h4">
        {title}
      </Text>
      <Text as="p" variant="small" className="max-w-sm text-app-grey-light">
        {description}
      </Text>
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

export default EmptyState
