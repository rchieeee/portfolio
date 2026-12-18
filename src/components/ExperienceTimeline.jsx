import { experience } from '../portfolioData'
import ScrollTypeText from './ScrollTypeText'

export default function ExperienceTimeline() {
  return (
    <section id="experience" className="py-16 sm:py-24">
      <div className="mb-10 max-w-2xl">
        <span className="apple-eyebrow block">
          experience
        </span>
        <h2 className="apple-h2 mt-1.5">
          <ScrollTypeText text="track record." />
        </h2>
        <p className="mt-2.5 text-[15px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
          Shipping reliable full-stack and AI products from architecture to deployment.
        </p>
      </div>

      {/* Open Apple Editorial Ledger on Pure Canvas */}
      <div className="divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.1] dark:border-white/[0.1]">
        {experience.map((item, idx) => (
          <div
            key={idx}
            className="grid grid-cols-1 gap-4 py-7 sm:py-9 md:grid-cols-12 md:gap-8"
          >
            <div className="md:col-span-4">
              <div className="text-[13.5px] font-medium text-[#1d1d1f] tabular-nums dark:text-[#f5f5f7]">
                {item.period}
              </div>
              <div className="mt-1 text-[13px] text-[#6e6e73] dark:text-[#a1a1a6]">
                {item.company}
              </div>
              <div className="mt-0.5 text-[12px] text-[#86868b] dark:text-[#6e6e73]">
                {item.location}
              </div>
            </div>

            <div className="md:col-span-8">
              <h3 className="text-[19px] sm:text-[20px] font-semibold tracking-[-0.022em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                {item.role}
              </h3>

              <p className="mt-2.5 text-[14.5px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
                {item.description}
              </p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {item.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-black/[0.08] px-3 py-1 text-[11.5px] font-medium text-[#6e6e73] dark:border-white/[0.1] dark:text-[#a1a1a6]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
