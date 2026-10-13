import { Wallet } from "lucide-react"
import { cn } from "cn"

interface WalletAddressBadgeProps {
  address: string
  className?: string
}

function WalletAddressBadge({ address, className }: WalletAddressBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-app-grey bg-app-light-primary px-3 py-1.5 text-xs font-medium text-app-dark-purple",
        className
      )}
    >
      <Wallet className="size-3.5 text-app-primary" />
      {address}
    </span>
  )
}

export default WalletAddressBadge
