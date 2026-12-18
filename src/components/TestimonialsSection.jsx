import { testimonials } from '../portfolioData'
import ScrollTypeText from './ScrollTypeText'

export default function TestimonialsSection() {
  return (
    <section className="py-16 sm:py-24">
      <div className="mb-10 max-w-2xl">
        <span className="apple-eyebrow block">
          endorsements
        </span>
        <h2 className="apple-h2 mt-1.5">
          <ScrollTypeText text="trusted by teams." />
        </h2>
        <p className="mt-2.5 text-[15px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
          Feedback from architects, engineering leads, and designers I have shipped with.
        </p>
      </div>

      {/* Minimalist Typographic Endorsements Strip */}
      <div className="grid grid-cols-1 gap-8 border-t border-black/[0.08] pt-8 sm:grid-cols-3 dark:border-white/[0.1]">
        {testimonials.map((item, idx) => (
          <blockquote
            key={idx}
            className="flex flex-col justify-between gap-6 border-b border-black/[0.06] pb-6 sm:border-b-0 sm:pb-0 dark:border-white/[0.08]"
          >
            <p className="text-[15px] leading-[1.65] text-[#1d1d1f] dark:text-[#f5f5f7]">
              &ldquo;{item.quote}&rdquo;
            </p>

            <footer>
              <div className="text-[13.5px] font-semibold tracking-[-0.015em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                {item.author}
              </div>
              <div className="mt-0.5 text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]">
                {item.role}
              </div>
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  )
}
