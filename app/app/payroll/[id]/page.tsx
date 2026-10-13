import { PayrollRunDetail } from "@/components/layouts/app/payroll-run-detail"

export default async function PayrollRunPage({ params }: PageProps<"/app/payroll/[id]">) {
  const { id } = await params

  return <PayrollRunDetail id={id} />
}
