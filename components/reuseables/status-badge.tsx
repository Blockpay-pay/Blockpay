import { cn } from "cn"

type StatusBadgeTone = "purple" | "blue" | "green" | "orange" | "red" | "grey"

interface StatusBadgeProps {
  label: string
  tone: StatusBadgeTone
  className?: string
}

const toneStyles: Record<StatusBadgeTone, string> = {
  purple: "bg-app-light-purple/30 text-app-primary",
  blue: "bg-app-light-primary text-app-primary",
  green: "bg-app-light-green text-app-green",
  orange: "bg-app-light-orange text-app-dark-orange",
  red: "bg-app-red/10 text-app-red",
  grey: "bg-app-grey text-app-grey-light",
}

function StatusBadge({ label, tone, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        toneStyles[tone],
        className
      )}
    >
      {label}
    </span>
  )
}

export { StatusBadge }
export type { StatusBadgeTone }
