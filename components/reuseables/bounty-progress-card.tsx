import type { ReactNode } from "react"
import { cn } from "cn"
import { Text } from "@/components/reuseables/text"

type BountyProgressCardVariant = "progress" | "review"

interface BountyProgressCardProps {
  variant: BountyProgressCardVariant
  status: string
  meta: string
  note: string
  title: string
  description: string
  progressLabel: string
  progressPercent: number
  rewardLabel: string
  reward: string
  action: ReactNode
}

const statusStyles: Record<BountyProgressCardVariant, string> = {
  progress: "bg-app-light-primary text-app-primary",
  review: "bg-app-light-orange text-app-dark-orange",
}

function BountyProgressCard({
  variant,
  status,
  meta,
  note,
  title,
  description,
  progressLabel,
  progressPercent,
  rewardLabel,
  reward,
  action,
}: BountyProgressCardProps) {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-app-grey bg-white p-5">
      <div className="flex items-center justify-between">
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", statusStyles[variant])}>{status}</span>
        <span className="text-xs text-app-grey-light">{meta}</span>
      </div>
      <div>
        <Text as="h4" variant="h4">
          {title}
        </Text>
        <Text as="p" variant="small" className="mt-1 text-app-grey-light">
          {description}
        </Text>
      </div>
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs text-app-grey-light">
          <span>{progressLabel}</span>
          <span>{note}</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-app-grey">
          <div className="h-full rounded-full bg-app-primary" style={{ width: `${progressPercent}%` }} />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-app-grey-light">{rewardLabel}</p>
          <p className="text-sm font-semibold text-app-dark-purple">{reward}</p>
        </div>
        {action}
      </div>
    </div>
  )
}

export { BountyProgressCard }
