import Link from "next/link"
import { Text } from "@/components/reuseables/text"

interface MarketplaceBountyCardProps {
  status: string
  daysLeft: string
  title: string
  tags: string[]
  reward: string
  href?: string
}

function MarketplaceBountyCard({ status, daysLeft, title, tags, reward, href = "#" }: MarketplaceBountyCardProps) {
  return (
    <Link
      href={href}
      className="flex flex-col gap-3 rounded-2xl border border-app-grey bg-white p-5 transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between text-xs font-medium">
        <span className="rounded-full bg-app-light-primary px-2.5 py-1 text-app-primary">{status}</span>
        <span className="text-app-grey-light">{daysLeft}</span>
      </div>
      <Text as="h4" variant="h4">
        {title}
      </Text>
      <div className="flex flex-wrap gap-1.5">
        {tags.map((tag) => (
          <span key={tag} className="rounded-full bg-app-grey/50 px-2 py-0.5 text-xs text-app-grey-light">
            {tag}
          </span>
        ))}
      </div>
      <span className="text-sm font-semibold text-app-dark-purple">{reward}</span>
    </Link>
  )
}

export { MarketplaceBountyCard }
