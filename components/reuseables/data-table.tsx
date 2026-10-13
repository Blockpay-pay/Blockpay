import type { ReactNode } from "react"
import { cn } from "cn"

interface DataTableColumn<T> {
  key: keyof T & string
  header: string
  align?: "left" | "right"
  render?: (row: T) => ReactNode
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  rows: T[]
  rowKey: (row: T) => string
  className?: string
}

function DataTable<T,>({ columns, rows, rowKey, className }: DataTableProps<T>) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-app-grey bg-white", className)}>
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-app-grey">
            {columns.map((column) => (
              <th
                key={column.key}
                className={cn(
                  "px-6 py-3 text-xs font-medium text-app-grey-light",
                  column.align === "right" && "text-right"
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={rowKey(row)} className={cn("border-b border-app-grey last:border-b-0", index === 0 && "bg-app-grey/10")}>
              {columns.map((column) => (
                <td
                  key={column.key}
                  className={cn("px-6 py-4 align-middle text-app-dark-purple", column.align === "right" && "text-right")}
                >
                  {column.render ? column.render(row) : (row[column.key] as ReactNode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export { DataTable }
export type { DataTableColumn }
