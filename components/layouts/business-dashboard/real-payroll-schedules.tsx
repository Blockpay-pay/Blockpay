"use client"

import * as React from "react"
import Link from "next/link"
import { CalendarClock, Pause, Play, RefreshCw } from "lucide-react"
import { AppButton } from "@/components/reuseables/app-button"
import { StatusBadge } from "@/components/reuseables/status-badge"
import { Text } from "@/components/reuseables/text"
import type { PayrollSchedule } from "@/lib/api/schemas"
import {
  useGeneratePayrollScheduleBatch,
  usePausePayrollSchedule,
  usePayrollSchedules,
  useResumePayrollSchedule,
  useUpcomingPayrollCycles,
} from "@/lib/api/hooks"

function RealPayrollSchedules() {
  const { data, isLoading, isError } = usePayrollSchedules()
  const schedules = data?.results ?? []
  const [selectedId, setSelectedId] = React.useState<number | null>(null)

  if (isLoading) {
    return <Text as="p" variant="small" className="text-app-grey-light">Loading recurring payroll schedules...</Text>
  }

  if (isError) {
    return <Text as="p" variant="small" className="text-app-red">Could not load recurring payroll schedules.</Text>
  }

  if (schedules.length === 0) return null

  const selected = schedules.find((schedule) => schedule.id === selectedId) ?? schedules[0]

  return <RealSchedule selected={selected} />
}

function RealSchedule({ selected }: { selected: PayrollSchedule }) {
  const generateBatch = useGeneratePayrollScheduleBatch(selected.id)
  const pauseSchedule = usePausePayrollSchedule(selected.id)
  const resumeSchedule = useResumePayrollSchedule(selected.id)
  const { data: cycles } = useUpcomingPayrollCycles(selected.id)

  return (
    <section className="rounded-xl border border-app-grey bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <StatusBadge label={selected.is_active ? "Active schedule" : "Paused schedule"} tone={selected.is_active ? "green" : "orange"} />
          <Text as="h2" variant="h3" className="mt-3 text-app-dark-purple">{selected.title}</Text>
          <Text as="p" variant="small" className="mt-1">{selected.recipient_count} recipients · {Number(selected.total_amount).toFixed(2)} {selected.token_symbol}</Text>
        </div>
        <CalendarClock className="size-7 text-app-primary" />
      </div>

      <dl className="mt-5 grid gap-3 border-t border-app-grey pt-4 sm:grid-cols-2">
        <InfoRow label="Frequency" value={selected.frequency} />
        <InfoRow label="Start date" value={selected.start_date} />
        <InfoRow label="Next run" value={selected.next_run_date} />
        <InfoRow label="End date" value={selected.end_date ?? "No end date"} />
      </dl>

      {(generateBatch.isError || pauseSchedule.isError || resumeSchedule.isError) && (
        <Text as="p" variant="small" className="mt-3 text-app-red">The schedule could not be updated. Please try again.</Text>
      )}

      {cycles?.upcoming_cycles && cycles.upcoming_cycles.length > 0 && (
        <div className="mt-4 rounded-lg bg-app-grey/15 p-3">
          <Text as="p" variant="small" className="font-medium text-app-dark-purple">Upcoming cycles</Text>
          {cycles.upcoming_cycles.map((cycle) => (
            <Text key={String(cycle)} as="p" variant="caption" className="mt-1">{typeof cycle === "string" ? cycle : cycle.run_date}</Text>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        <AppButton
          disabled={generateBatch.isPending}
          onClick={() => generateBatch.mutate({})}
          className="rounded-lg bg-app-black hover:bg-app-black/90"
        >
          <RefreshCw className="size-4" />
          {generateBatch.isPending ? "Generating..." : "Generate batch"}
        </AppButton>
        {selected.is_active ? (
          <AppButton disabled={pauseSchedule.isPending} onClick={() => pauseSchedule.mutate()} variant="outline" color="#111827" className="rounded-lg">
            <Pause className="size-4" />Pause
          </AppButton>
        ) : (
          <AppButton disabled={resumeSchedule.isPending} onClick={() => resumeSchedule.mutate()} variant="outline" color="#111827" className="rounded-lg">
            <Play className="size-4" />Resume
          </AppButton>
        )}
        <AppButton render={<Link href="/app/payroll" />} variant="outline" color="#111827" className="rounded-lg">View payroll runs</AppButton>
      </div>
    </section>
  )
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <Text as="span" variant="caption">{label}</Text>
      <Text as="span" variant="small" className="text-app-dark-purple">{value}</Text>
    </div>
  )
}

export { RealPayrollSchedules }
