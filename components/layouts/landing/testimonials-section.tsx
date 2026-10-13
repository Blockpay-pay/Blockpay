import { Text } from "@/components/reuseables/text"

interface Testimonial {
  quote: string
  name: string
  role: string
  avatarClassName: string
}

const testimonials: Testimonial[] = [
  {
    quote:
      "By moving our engineering payroll to BlockPay, we saved over $4,000 monthly in conversion premiums and wire delays. Real-time USDC on Stellar is exactly what the modern studio needs.",
    name: "Ayden Peterson",
    role: "CTO, Northstar Studio",
    avatarClassName: "bg-gradient-to-br from-pink-500 via-purple-500 to-orange-400",
  },
  {
    quote:
      "Stellar's near-zero transaction fees and instant finality have made contractor payments effortless. Setting up workspace is simple, and compliance reporting is robust.",
    name: "Jin Aoki",
    role: "Operations Lead, Apex Systems",
    avatarClassName: "bg-gradient-to-br from-sky-500 via-indigo-500 to-slate-900",
  },
]

function TestimonialsSection() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-4xl px-6 py-20">
        <Text as="h2" variant="h2" className="text-center text-app-primary-dark">
          Trusted by international builders
        </Text>
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {testimonials.map((testimonial) => (
            <div key={testimonial.name} className="rounded-2xl bg-app-grey/25 p-6">
              <Text as="p" variant="small" className="italic text-app-dark-purple">
                &ldquo;{testimonial.quote}&rdquo;
              </Text>
              <div className="mt-5 flex items-center gap-3">
                <span className={`size-9 shrink-0 rounded-full ${testimonial.avatarClassName}`} />
                <div>
                  <Text as="p" variant="small" className="font-semibold text-app-dark-purple">
                    {testimonial.name}
                  </Text>
                  <Text as="p" variant="caption">
                    {testimonial.role}
                  </Text>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export { TestimonialsSection }
