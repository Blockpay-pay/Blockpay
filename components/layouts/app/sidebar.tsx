"use client"

import * as React from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeftRight, ChartNoAxesCombined, Menu, User, X } from "lucide-react"
import { AppImages } from "@/assets/app_images"
import { Text } from "@/components/reuseables/text"
import { useProfile } from "@/lib/api/hooks"
import { cn } from "cn"

interface NavItem {
  label: string
  href: string
  icon: string | typeof ChartNoAxesCombined
}

const navItems: NavItem[] = [
  { label: "Overview", href: "/app/overview", icon: AppImages.pie },
  { label: "Business dashboard", href: "/app/business-dashboard", icon: ChartNoAxesCombined },
  { label: "Team", href: "/app/team", icon: AppImages.shoppingBagOpen },
  { label: "Payroll", href: "/app/payroll", icon: AppImages.payroll },
  { label: "Invoice", href: "/app/invoices", icon: AppImages.invoice },
  { label: "Transactions", href: "/app/business-dashboard/transactions", icon: ArrowLeftRight },
  { label: "Wallet", href: "/app/wallet", icon: AppImages.wallet },
  { label: "User Profile", href: "/app/profile", icon: AppImages.profile },
]

function Sidebar() {
  const pathname = usePathname()
  const [open, setOpen] = React.useState(false)
  const { data: profile } = useProfile()

  // close the mobile drawer whenever the route changes
  const [lastPathname, setLastPathname] = React.useState(pathname)
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setOpen(false)
  }

  return (
    <>
      <div className="flex items-center justify-between border-b border-app-grey bg-white px-4 py-3 sm:hidden">
        <Link href="/app/overview" className="flex items-center">
          <Image src={AppImages.logo} alt="Blockpay" width={64} height={64} />
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="flex size-9 items-center justify-center rounded-lg text-app-dark-purple hover:bg-app-grey/30"
        >
          <Menu className="size-5" />
        </button>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 bg-black/40 sm:hidden" onClick={() => setOpen(false)} aria-hidden="true" />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-screen w-56 shrink-0 flex-col border-r border-app-grey bg-white px-4 py-6 transition-transform duration-200 ease-in-out",
          open ? "translate-x-0" : "-translate-x-full",
          "sm:translate-x-0"
        )}
      >
        <div className="flex items-center justify-between px-2">
          <Link href="/app/overview" className="flex items-center">
            <Image src={AppImages.logo} alt="Blockpay" width={80} height={80} />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close menu"
            className="flex size-8 items-center justify-center rounded-lg text-app-grey-light hover:bg-app-grey/30 sm:hidden"
          >
            <X className="size-4" />
          </button>
        </div>

        <nav className="mt-8 flex flex-col gap-1">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`)
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium",
                  isActive
                    ? "bg-app-grey/40 text-app-dark-purple"
                    : "text-app-grey-light hover:bg-app-grey/20 hover:text-app-dark-purple"
                )}
              >
                {typeof item.icon === "string" ? (
                  <Image src={item.icon} alt="" width={18} height={18} />
                ) : (
                  <item.icon className="size-[18px]" />
                )}
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="mt-auto flex items-center gap-2 px-2 pt-6">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-app-dark-purple text-white">
            <User className="size-4" />
          </span>
          <Text as="span" variant="small" className="font-medium text-app-dark-purple">
            {profile?.business_name ?? "Your business"}
          </Text>
        </div>
      </aside>
    </>
  )
}

export { Sidebar }

