import { Text } from "@/components/reuseables/text"

interface Faq {
  question: string
  answer: string
}

const faqs: Faq[] = [
  {
    question: "Is BlockPay a custodial platform?",
    answer:
      "No. BlockPay is a non-custodial software system. We never access, manage, or hold your USDC. Your business controls are signed securely via your non-custodial cryptographic wallet.",
  },
  {
    question: "How much does it cost to pay team members?",
    answer:
      "BlockPay doesn't layer hidden percentages. You pay standard Stellar network transaction costs, which typically settle for less than a thousandth of a cent per transfer.",
  },
  {
    question: "Can my contractors receive funds in local currencies?",
    answer:
      "BlockPay specializes in instant settlement of USDC. However, through Stellar's global anchor ecosystem, contractors can easily bridge their stablecoins into physical bank payouts worldwide.",
  },
]

function FaqSection() {
  return (
    <section className="bg-app-grey/15">
      <div className="mx-auto max-w-3xl px-6 py-20">
        <Text as="h2" variant="h2" className="text-center text-app-primary-dark">
          Answers to common queries
        </Text>
        <div className="mt-10 flex flex-col gap-4">
          {faqs.map((faq) => (
            <div key={faq.question} className="rounded-2xl border border-app-grey bg-white p-6">
              <Text as="h3" variant="body" className="font-semibold text-app-dark-purple">
                {faq.question}
              </Text>
              <Text as="p" variant="small" className="mt-2 text-app-grey-light">
                {faq.answer}
              </Text>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export { FaqSection }
