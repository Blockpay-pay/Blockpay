"use client"

import { RecurringPayrollWorkflow } from "@/components/layouts/business-dashboard/recurring-payroll-workflow"
import { RealPayrollSchedules } from "@/components/layouts/business-dashboard/real-payroll-schedules"
import { Text } from "@/components/reuseables/text"
import { usePayrollSchedules } from "@/lib/api/hooks"

export default function RecurringPayrollPage() {
  const { data, isLoading, isError } = usePayrollSchedules()

  if (isLoading) {
    return <Text as="p" variant="small" className="text-app-grey-light">Loading recurring payroll schedules...</Text>
  }

  if (isError) {
    return <RecurringPayrollWorkflow initialView="empty" />
  }

  if (data?.results && data.results.length > 0) {
    return <RealPayrollSchedules />
  }

  return <RecurringPayrollWorkflow initialView="empty" />
}
