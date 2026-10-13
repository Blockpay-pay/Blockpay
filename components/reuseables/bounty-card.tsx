import Link from "next/link"
import { Text } from "@/components/reuseables/text"

interface BountyCardProps {
  category: string
  title: string
  reward: string
  deadline: string
  location: string
  href?: string
}

function BountyCard({ category, title, reward, deadline, location, href = "#" }: BountyCardProps) {
  return (
    <Link
      href={href}
      className="flex flex-col gap-3 rounded-2xl border border-app-grey bg-white p-5 transition-shadow hover:shadow-md"
    >
      <div className="flex items-center justify-between">
        <span className="rounded-full bg-app-light-primary px-2.5 py-1 text-xs font-medium text-app-primary">
          {category}
        </span>
        <span className="rounded-full bg-app-light-green px-2.5 py-1 text-xs font-medium text-app-green">
          Live
        </span>
      </div>
      <Text as="h4" variant="h4">
        {title}
      </Text>
      <div className="flex items-center justify-between text-sm text-app-grey-light">
        <span>{reward}</span>
        <span>{deadline}</span>
      </div>
      <span className="text-xs text-app-grey-light">{location}</span>
    </Link>
  )
}

export { BountyCard }
