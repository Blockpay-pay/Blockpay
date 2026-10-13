import { Text } from "@/components/reuseables/text"

interface Feature {
  title: string
  description: string
}

const features: Feature[] = [
  {
    title: "Non-custodial infrastructure",
    description: "We never touch your funds. Your connected Stellar wallet keeps you in complete charge of your digital assets.",
  },
  {
    title: "Settlement in seconds",
    description: "Say goodbye to 3-day bank clearances. Stellar's robust settlement engine handles payments instantly.",
  },
  {
    title: "Transparent stablecoin pricing",
    description: "USDC keeps transaction values predictable. Avoid heavy volatility and expensive local currency markup.",
  },
  {
    title: "No hidden fee models",
    description: "Run bulk transfers for fractions of a penny. Pay exactly what the network costs—absolutely nothing more.",
  },
]

function FeaturesSection() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-4xl px-6 py-20">
        <Text as="h2" variant="h2" className="text-center text-app-primary-dark">
          The global payout network designed for businesses
        </Text>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {features.map((feature) => (
            <div key={feature.title} className="rounded-2xl bg-app-grey/25 p-8">
              <Text as="h3" variant="h4" className="text-app-primary-dark">
                {feature.title}
              </Text>
              <Text as="p" variant="small" className="mt-2 text-app-grey-light">
                {feature.description}
              </Text>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export { FeaturesSection }
