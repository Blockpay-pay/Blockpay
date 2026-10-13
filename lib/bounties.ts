export type BountyStatus = "Open" | "In Progress" | "Completed" | "Live"

export interface Bounty {
  id: string
  title: string
  category: string
  description: string
  reward: string
  deadline: string
  location: string
  status: BountyStatus
  posterName: string
  posterAddress: string
}
