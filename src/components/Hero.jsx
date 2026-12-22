import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { keyMetrics, profile, socials } from '../portfolioData'
import { sounds } from '../utils/audio'
import AppleDepthPortrait from './AppleDepthPortrait'
import KineticTypeText from './KineticTypeText'
import Magnetic from './Magnetic'
import ScrambleHeadlineText from './ScrambleHeadlineText'

gsap.registerPlugin(ScrollTrigger)

const HERO_BIO =
  'zupp... archie here — a full-stack developer and generative AI builder from the Philippines. I love turning wild ideas into fast, responsive web apps and building smart AI tools that actually get things done.'

function AnimatedMetricValue({ value, active, delayMs = 0, runKey = 0 }) {
  const numRef = useRef(null)

  useEffect(() => {
    const el = numRef.current
    if (!el) return undefined

    const match = String(value).match(/^([^\d]*)(\d+(?:\.\d+)?)(.*)$/)
    if (!match) {
      el.textContent = value
      return undefined
    }

    const [, prefix, numStr, suffix] = match
    const target = parseFloat(numStr)
    const decimals = numStr.includes('.') ? numStr.split('.')[1].length : 0
    const startVal = target >= 50 ? 10 : target >= 5 ? 1 : 0
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (prefersReduced || !active) {
      el.textContent = value
      return undefined
    }

    const counter = { current: startVal }
    const render = () => {
      el.textContent = `${prefix}${counter.current.toFixed(decimals)}${suffix}`
    }
    render()

    const tween = gsap.to(counter, {
      current: target,
      duration: target >= 50 ? 1.15 : 0.9,
      delay: delayMs / 1000,
      ease: 'power3.out',
      onUpdate: render,
      onComplete: () => {
        el.textContent = value
      },
    })

    return () => {
      tween.kill()
    }
  }, [value, active, delayMs, runKey])

  return (
    <span className="relative inline-block tabular-nums">
      <span className="invisible select-none" aria-hidden="true">
        {value}
      </span>
      <span ref={numRef} className="absolute inset-0">
        {value}
      </span>
    </span>
  )
}

export default function Hero({
  isIntroGliding = false,
  isIntroDone = true,
  isPortfolioReady = true,
  entranceKey = 0,
}) {
  const minimalSocials = socials.filter((s) => s.label !== 'Facebook')
  const isRevealed = isIntroGliding || isIntroDone || isPortfolioReady
  const kinetic = isRevealed && entranceKey > 0
  const sectionRef = useRef(null)
  const heroStageRef = useRef(null)

  useEffect(() => {
    const sectionEl = sectionRef.current
    const stageEl = heroStageRef.current
    if (!sectionEl || !stageEl || typeof window === 'undefined') return undefined

    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.to(stageEl, {
        y: -26,
        opacity: 0.42,
        scale: 0.986,
        ease: 'none',
        force3D: true,
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5,
        },
      })
    })

    return () => mm.revert()
  }, [])

  return (
    <section ref={sectionRef} id="top" className="relative pt-8 pb-14 sm:pt-16 sm:pb-24">
      <div ref={heroStageRef} className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12 lg:items-end lg:gap-10">
        {/* ── Portrait Column (Mobile-First Centered on top, Desktop Right Column) ── */}
        <div
          key={kinetic ? `portrait-${entranceKey}` : 'portrait-static'}
          className={`order-1 relative z-10 lg:order-2 lg:col-span-4 ${
            kinetic ? 'kinetic-enter kinetic-d1' : isRevealed ? 'reveal d1' : 'opacity-0'
          }`}
        >
          <AppleDepthPortrait alt={profile.name} />
        </div>

        {/* ── Text & Pitch Column (Mobile Below Portrait & Centered, Desktop Left Column) ── */}
        <div className="order-2 text-center lg:order-1 lg:col-span-8 lg:text-left">
          {/* Tier 1: Primary Apple Display Identity */}
          <div
            key={kinetic ? `lockup-${entranceKey}` : 'lockup-static'}
            className={`relative z-10 ${
              kinetic ? 'kinetic-enter kinetic-d1' : isRevealed ? 'reveal d1' : 'opacity-0'
            }`}
          >
            <h1 className="font-sans text-[clamp(2.25rem,4.5vw,3.65rem)] font-semibold leading-[1.06] tracking-[-0.028em] text-[#1d1d1f] dark:text-[#f5f5f7]">
              {profile.name}
            </h1>
          </div>

          {/* Tier 2: Subordinate Two-Tone Keynote Statement */}
          <div className="relative z-10 mt-3">
            <p className="font-sans text-[clamp(1.2rem,2.1vw,1.72rem)] font-medium leading-[1.32] tracking-[-0.018em] text-[#6e6e73] dark:text-[#86868b]">
              <span
                className={`inline transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isIntroGliding || isIntroDone ? 'opacity-100' : 'opacity-0'
                }`}
              >
                building cool web apps &amp;{' '}
              </span>
              <ScrambleHeadlineText isIntroGliding={isIntroGliding} isIntroDone={isIntroDone} />
            </p>
          </div>

          {/* Tier 3: Airy Apple HIG Editorial Bio */}
          <p className="relative z-10 mx-auto mt-6 max-w-[34.5rem] font-sans text-[15.5px] font-normal leading-[1.68] tracking-[-0.004em] text-[#6e6e73] sm:text-[17px] lg:mx-0 dark:text-[#a1a1a6]">
            <KineticTypeText
              key={kinetic ? `bio-${entranceKey}` : 'bio-idle'}
              text={HERO_BIO}
              active={kinetic}
              delayMs={220}
              speedMs={18}
              charsPerTick={2}
            />
          </p>

          {/* Responsive Obsidian Primary + Liquid Glass Secondary CTAs */}
          <div
            key={kinetic ? `cta-${entranceKey}` : 'cta-static'}
            className={`relative z-10 mt-8 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 lg:justify-start ${
              kinetic ? 'kinetic-enter kinetic-d3' : isRevealed ? 'reveal d4' : 'opacity-0'
            }`}
          >
            <Magnetic>
              <a
                href="#projects"
                onClick={() => sounds.play('press')}
                className="apple-pill-primary group inline-flex items-center gap-2 px-5 py-3 text-[13.5px] sm:px-6 sm:text-[14px]"
              >
                <span>explore work</span>
                <svg className="arrow-down-shear h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
                  <path d="M8 3v10M3 8l5 5 5-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </a>
            </Magnetic>

            <Magnetic>
              <a
                href="#contact"
                onClick={() => sounds.play('tick')}
                className="apple-pill-secondary group inline-flex items-center gap-1.5 px-4.5 py-3 text-[13.5px] sm:px-5 sm:text-[14px]"
              >
                <span>start a project</span>
                <span className="arrow-shear" aria-hidden="true">↗</span>
              </a>
            </Magnetic>
          </div>

          {/* Minimal Monochrome Social Strip */}
          <div
            key={kinetic ? `socials-${entranceKey}` : 'socials-static'}
            className={`relative z-10 mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[13px] font-medium lg:justify-start ${
              kinetic ? 'kinetic-enter kinetic-d4' : isRevealed ? 'reveal d5' : 'opacity-0'
            }`}
          >
            {minimalSocials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                onClick={() => sounds.play('tick')}
                className="inline-flex items-center gap-1 text-[#6e6e73] transition-colors hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]"
              >
                <span>{s.label === 'CV' ? 'Resume/CV' : s.label}</span>
                <span className="text-[11px] opacity-65">↗</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* ── Clean Inline Editorial Proof Strip ── */}
      <div className="relative z-10 mt-12 border-t border-black/[0.08] pt-8 sm:mt-14 dark:border-white/[0.1]">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4 sm:gap-8">
          {keyMetrics.map((metric, idx) => (
            <div
              key={kinetic ? `${metric.label}-${entranceKey}` : metric.label}
              className={`space-y-1 text-center sm:text-left ${
                kinetic
                  ? idx === 0
                    ? 'kinetic-enter kinetic-d4'
                    : idx < 3
                    ? 'kinetic-enter kinetic-d5'
                    : 'kinetic-enter kinetic-d6'
                  : isRevealed
                  ? 'reveal d5'
                  : 'opacity-0'
              }`}
            >
              <div className="text-[clamp(1.65rem,3vw,2.15rem)] font-semibold tracking-[-0.035em] text-[#1d1d1f] tabular-nums dark:text-[#f5f5f7]">
                <AnimatedMetricValue
                  value={metric.value}
                  active={isIntroGliding || isIntroDone}
                  delayMs={120 + idx * 75}
                  runKey={entranceKey}
                />
              </div>
              <div className="text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                {metric.label}
              </div>
              <div className="text-[12px] text-[#86868b] dark:text-[#6e6e73]">
                {metric.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
