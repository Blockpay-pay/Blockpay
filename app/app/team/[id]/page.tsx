import { RecipientDetail } from "@/components/layouts/app/recipient-detail"

export default async function RecipientDetailPage({ params }: PageProps<"/app/team/[id]">) {
  const { id } = await params

  return <RecipientDetail id={id} />
}
