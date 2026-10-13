"use client"

import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "cn"

interface PaginationProps {
  currentPage: number
  totalPages: number
  onPageChange: (page: number) => void
  className?: string
}

function Pagination({ currentPage, totalPages, onPageChange, className }: PaginationProps) {
  const pages = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <nav className={cn("flex items-center gap-1", className)} aria-label="Pagination">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="Previous page"
        className="flex size-8 items-center justify-center rounded-md text-app-grey-light hover:bg-app-light-primary"
      >
        <ChevronLeft className="size-4" />
      </button>
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPageChange(page)}
          aria-current={page === currentPage ? "page" : undefined}
          className={cn(
            "flex size-8 items-center justify-center rounded-md text-sm font-medium",
            page === currentPage ? "bg-app-primary text-white" : "text-app-grey-light hover:bg-app-light-primary"
          )}
        >
          {page}
        </button>
      ))}
      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="Next page"
        className="flex size-8 items-center justify-center rounded-md text-app-grey-light hover:bg-app-light-primary"
      >
        <ChevronRight className="size-4" />
      </button>
    </nav>
  )
}

export { Pagination }
