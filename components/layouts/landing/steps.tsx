import Image from "next/image"
import { AppImages } from "@/assets/app_images"
import { Text } from "@/components/reuseables/text"

interface Step {
  number: string
  title: string
  description: string
}

const steps: Step[] = [
  {
    number: "01",
    title: "Create workspace",
    description: "Register your business workspace and set up secure, non-custodial payroll directories.",
  },
  {
    number: "02",
    title: "Connect Stellar wallet",
    description: "Link any compliant Stellar wallet securely. You maintain full ownership of your organization's funds.",
  },
  {
    number: "03",
    title: "Run payroll & pay",
    description: "Distribute USDC globally in bulk. Settlement happens instantly with complete transparency.",
  },
]

function Steps() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <Text as="h2" variant="h2" className="text-app-primary-dark">
          Three steps to automated global payments
        </Text>
        <div className="mt-10 grid grid-cols-1 items-stretch gap-8 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className={
                  index === 0
                    ? "rounded-2xl bg-app-primary-dark p-6"
                    : "rounded-2xl bg-app-grey/25 p-6"
                }
              >
                <Text as="span" variant="small" className={index === 0 ? "font-semibold text-white/70" : "font-semibold text-app-grey-light"}>
                  {step.number}
                </Text>
                <Text as="h3" variant="h4" className={index === 0 ? "mt-1 text-white" : "mt-1 text-app-primary-dark"}>
                  {step.title}
                </Text>
                <Text as="p" variant="small" className={index === 0 ? "mt-2 text-white/80" : "mt-2 text-app-grey-light"}>
                  {step.description}
                </Text>
              </div>
            ))}
          </div>
          <div className="relative min-h-[28rem] overflow-hidden rounded-2xl">
            <Image src={AppImages.girlCard} alt="" fill className="object-cover" />
          </div>
        </div>
      </div>
    </section>
  )
}

export { Steps }
