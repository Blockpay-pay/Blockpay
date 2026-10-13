import { ArrowUpRight } from "lucide-react"
import { cn } from "cn"
import { Text } from "@/components/reuseables/text"

interface StatCardProps {
  label: string
  value: string
  change?: string
  className?: string
}

function StatCard({ label, value, change, className }: StatCardProps) {
  return (
    <div className={cn("rounded-2xl bg-app-black p-5", className)}>
      <div className="flex items-center justify-between">
        <Text as="p" variant="small" className="text-white/70">
          {label}
        </Text>
        <span className="flex size-7 items-center justify-center rounded-full bg-white/10 text-white">
          <ArrowUpRight className="size-3.5" />
        </span>
      </div>
      <div className="mt-4 flex items-end justify-between">
        <Text as="p" variant="h3" className="text-white">
          {value}
        </Text>
        {change && (
          <Text as="span" variant="small" className="text-white/70">
            {change}
          </Text>
        )}
      </div>
    </div>
  )
}

export { StatCard }
