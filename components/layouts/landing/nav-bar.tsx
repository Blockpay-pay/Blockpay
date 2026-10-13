import Image from "next/image"
import Link from "next/link"
import { AppImages } from "@/assets/app_images"
import { AppButton } from "@/components/reuseables/app-button"

interface NavLink {
  label: string
  href: string
}

const navLinks: NavLink[] = [
  { label: "Payroll", href: "#" },
  { label: "Invoices", href: "#" },
  { label: "Security", href: "#" },
]

function NavBar() {
  return (
    <header className="border-b border-app-grey bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <Image src={AppImages.logo} alt="Blockpay" width={80} height={80} />
        </Link>

        <nav className="hidden items-center gap-8 sm:flex">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="text-sm font-medium text-app-dark-purple hover:text-app-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <Link href="/login" className="text-sm font-medium text-app-grey-light hover:text-app-dark-purple">
            Sign In
          </Link>
          <AppButton
            render={<Link href="/register" />}
            className="rounded-full bg-app-primary-dark px-5 hover:bg-app-primary-dark/90"
          >
            Create account
          </AppButton>
        </div>
      </div>
    </header>
  )
}

export { NavBar }
