import Image from "next/image"
import Link from "next/link"
import { AppImages } from "@/assets/app_images"
import { Text } from "@/components/reuseables/text"

interface FooterLink {
  label: string
  href: string
}

interface FooterColumnProps {
  title: string
  links: FooterLink[]
}

const workspaceLinks: FooterLink[] = [
  { label: "Overview", href: "#" },
  { label: "Recipients", href: "#" },
  { label: "Pricing", href: "#" },
]

const integrationLinks: FooterLink[] = [
  { label: "Stellar Wallet", href: "#" },
  { label: "Circle API", href: "#" },
  { label: "Anchor Offramps", href: "#" },
]

function FooterColumn({ title, links }: FooterColumnProps) {
  return (
    <div className="flex flex-col gap-3">
      <Text as="span" variant="caption" className="font-semibold tracking-wide text-app-dark-purple uppercase">
        {title}
      </Text>
      <ul className="flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.label}>
            <Link href={link.href} className="text-sm text-app-grey-light hover:text-app-dark-purple">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Footer() {
  return (
    <footer className="border-t border-app-grey bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-12 sm:flex-row sm:justify-between">
        <div className="flex max-w-sm flex-col gap-4">
          <Link href="/" className="flex items-center gap-2">
            <Image src={AppImages.logo} alt="Blockpay" width={80} height={80} />
           
          </Link>
          <Text as="p" variant="small">
            The leading non-custodial decentralized payroll alternative built directly on Stellar. Powered by USDC
            stablecoins.
          </Text>
        </div>
        <div className="flex gap-16">
          <FooterColumn title="Workspace" links={workspaceLinks} />
          <FooterColumn title="Integrations" links={integrationLinks} />
        </div>
      </div>
      <div className="border-t border-app-grey">
        <div className="mx-auto flex max-w-6xl flex-col-reverse items-center gap-3 px-6 py-6 text-xs text-app-grey-light sm:flex-row sm:justify-between">
          <span>© 2026 BlockPay Inc. All rights reserved.</span>
          <div className="flex items-center gap-2">
            <Link href="#" className="hover:text-app-dark-purple">
              Developer Resources
            </Link>
            <span>·</span>
            <Link href="#" className="hover:text-app-dark-purple">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export { Footer }
