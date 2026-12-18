import { useEffect, useRef, useState } from 'react'
import { profile } from '../portfolioData'
import { sounds } from '../utils/audio'

// Preserved Bisdak Easter egg quotes triggered strictly on click (never on hover)
const GREETINGS = [
  'hapit na gyud mahurot akong bosit nga token',
  'pistot, 429 na sad ang rate limit',
  'gamay nlang token nabilin sa context ataya',
  'mahalag credits sa OpenAI oy, boshit boshit',
  'dalia ra mahurot sa token oy, nayati najud ni',
  'wapa gani nahuman kahuman sa isa ka feature, hurot nang token',
  'Nag-hallucinate na sad ning yawa nga model',
  'ataya oy, na-zero na pud akong API key',
  'sige pa mog generate diha, nayati nani pa-max out na ta',
  'amigas nalang jud sa kape tawon ang nabilin kesa token',
  'paspasa mahurot sa giatay nga credits oy',
  'isa ka adlaw nagpaabot, isa ka prompt-an rasad',
]

export default function InteractiveAvatar() {
  const [quoteIndex, setQuoteIndex] = useState(0)
  const [showToast, setShowToast] = useState(false)
  const [isPressed, setIsPressed] = useState(false)
  const hideTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    }
  }, [])

  const handlePortraitClick = () => {
    sounds.play('chime')
    setIsPressed(true)
    setTimeout(() => setIsPressed(false), 260)

    setQuoteIndex((prev) => (prev + 1) % GREETINGS.length)
    setShowToast(true)
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current)
    hideTimerRef.current = setTimeout(() => {
      setShowToast(false)
    }, 2600)
  }

  return (
    <div className="relative mx-auto w-full max-w-[340px] lg:ml-auto lg:mr-0">
      {/* ── iOS 26 Liquid Glass Executive Founder Portrait Card ── */}
      <div className="apple-glass relative aspect-[4/5] w-full overflow-hidden rounded-[32px] p-2 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.22)] dark:shadow-[0_28px_70px_-20px_rgba(0,0,0,0.85)]">
        <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#1a1a1d]">
          {/* Discreet Click-Only Easter Egg Toast */}
          <div
            aria-live="polite"
            className={`pointer-events-none absolute inset-x-3.5 top-3.5 z-20 rounded-2xl border border-white/20 bg-black/55 px-3.5 py-2 text-center text-[11.5px] font-medium text-white backdrop-blur-2xl shadow-lg transition-all duration-300 ${
              showToast ? 'translate-y-0 scale-100 opacity-100' : '-translate-y-2 scale-95 opacity-0'
            }`}
          >
            {GREETINGS[quoteIndex]}
          </div>

          {/* Clickable Executive Portrait Image */}
          <button
            type="button"
            onClick={handlePortraitClick}
            className={`group relative block h-full w-full cursor-pointer overflow-hidden focus:outline-none ${
              isPressed ? 'scale-[0.99]' : ''
            }`}
            aria-label={`${profile.name} executive studio portrait`}
          >
            <img
              src={profile.avatar}
              alt={profile.name}
              width={800}
              height={1000}
              decoding="async"
              fetchPriority="high"
              className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.025]"
            />

            {/* Soft dark scrim strictly behind floating glass caption pill */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/75 via-black/25 to-transparent"
            />
          </button>

          {/* Floating Liquid Glass Identity & Direct Hire Overlay */}
          <div className="absolute inset-x-3 bottom-3 z-10 flex items-center justify-between gap-2.5 rounded-[18px] border border-white/22 bg-black/38 px-3.5 py-2.5 text-white backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_28px_-8px_rgba(0,0,0,0.45)]">
            <div className="min-w-0">
              <div className="truncate text-[13.5px] font-semibold tracking-[-0.015em] leading-tight text-white">
                {profile.name}
              </div>
              <div className="mt-0.5 truncate text-[11.5px] text-white/75">
                Full-Stack &amp; AI Engineer
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white/90">
                <span className="h-1.5 w-1.5 rounded-full bg-[#34c759] shadow-[0_0_8px_rgba(52,199,89,0.8)]" />
                Open
              </span>
              <a
                href={`https://mail.google.com/mail/?view=cm&fs=1&to=${profile.email}`}
                target="_blank"
                rel="noreferrer"
                onClick={() => sounds.play('press')}
                className="rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[11.5px] font-medium text-white transition-colors hover:bg-white hover:text-[#111113]"
              >
                Email ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
