import type { Metadata } from "next"
import { Sidebar } from "@/components/layouts/app/sidebar"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
}

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return (
    <div className="flex flex-1 flex-col sm:flex-row">
      <Sidebar />
      <main className="flex-1 overflow-y-auto bg-app-grey/10 p-8 sm:pl-[calc(14rem+2rem)]">{children}</main>
    </div>
  )
}
