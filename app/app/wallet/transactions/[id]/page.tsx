import { TransactionDetail } from "@/components/layouts/app/transaction-detail"

export default async function TransactionDetailPage({ params }: PageProps<"/app/wallet/transactions/[id]">) {
  const { id } = await params

  return <TransactionDetail id={id} />
}
