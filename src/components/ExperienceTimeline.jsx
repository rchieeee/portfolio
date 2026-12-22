import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { experience } from '../portfolioData'
import { sounds } from '../utils/audio'
import ScrollTypeText from './ScrollTypeText'

gsap.registerPlugin(ScrollTrigger)

export default function ExperienceTimeline() {
  const listRef = useRef(null)
  const spineFillRef = useRef(null)
  const rowRefs = useRef([])
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const [reachedIdx, setReachedIdx] = useState(0)

  useEffect(() => {
    const listEl = listRef.current
    const spineEl = spineFillRef.current
    if (!listEl || !spineEl || typeof window === 'undefined') return undefined

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      gsap.set(spineEl, { scaleY: 1 })
      setReachedIdx(Math.max(0, experience.length - 1))
      return undefined
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        spineEl,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: listEl,
            start: 'top 74%',
            end: 'bottom 58%',
            scrub: 0.45,
          },
        }
      )

      rowRefs.current.forEach((el, idx) => {
        if (!el) return
        ScrollTrigger.create({
          trigger: el,
          start: 'top 68%',
          onEnter: () => setReachedIdx((prev) => Math.max(prev, idx)),
          onLeaveBack: () => setReachedIdx((prev) => Math.min(prev, Math.max(0, idx - 1))),
        })
      })
    }, listRef)

    return () => ctx.revert()
  }, [])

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

      {/* Open Apple Editorial Ledger with Scroll-Drawn Progress Spine */}
      <div ref={listRef} className="relative pl-6 sm:pl-9">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-3 bottom-3 left-[5px] w-px bg-black/[0.08] sm:left-[7px] dark:bg-white/[0.1]"
        >
          <span
            ref={spineFillRef}
            className="block h-full w-full origin-top rounded-full bg-[#1d1d1f] dark:bg-[#f5f5f7]"
            style={{ transform: 'scaleY(0)', willChange: 'transform' }}
          />
        </span>

        <div className="divide-y divide-black/[0.08] border-y border-black/[0.08] dark:divide-white/[0.1] dark:border-white/[0.1]">
          {experience.map((item, idx) => {
            const isHovered = hoveredIdx === idx
            const isActiveNode = isHovered || idx <= reachedIdx

            return (
              <div
                key={idx}
                ref={(el) => {
                  rowRefs.current[idx] = el
                }}
                onMouseEnter={() => {
                  if (hoveredIdx !== idx) {
                    sounds.play('hover')
                    setHoveredIdx(idx)
                  }
                }}
                onMouseLeave={() => setHoveredIdx(null)}
                className={`relative grid grid-cols-1 gap-4 py-7 transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:py-9 md:grid-cols-12 md:gap-8 ${
                  isHovered
                    ? 'opacity-100 md:translate-x-1.5'
                    : hoveredIdx !== null
                    ? 'opacity-100 md:opacity-45'
                    : 'opacity-100'
                }`}
              >
                {/* Milestone Node Aligned on Spine */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-8.5 -left-[22.5px] h-[9px] w-[9px] rounded-full border transition-all duration-300 sm:top-10.5 sm:-left-[32.5px] ${
                    isActiveNode
                      ? 'scale-125 border-[#1d1d1f] bg-[#1d1d1f] ring-4 ring-black/[0.07] dark:border-[#f5f5f7] dark:bg-[#f5f5f7] dark:ring-white/[0.12]'
                      : 'border-black/[0.22] bg-white dark:border-white/[0.28] dark:bg-black'
                  }`}
                />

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
                    {item.skills.map((skill, skillIdx) => (
                      <span
                        key={skill}
                        style={{ transitionDelay: isHovered ? `${skillIdx * 24}ms` : '0ms' }}
                        className={`rounded-full border px-3 py-1 text-[11.5px] font-medium transition-[transform,border-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          isHovered
                            ? '-translate-y-0.5 border-black/[0.18] text-[#1d1d1f] dark:border-white/[0.22] dark:text-[#f5f5f7]'
                            : 'border-black/[0.08] text-[#6e6e73] dark:border-white/[0.1] dark:text-[#a1a1a6]'
                        }`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
