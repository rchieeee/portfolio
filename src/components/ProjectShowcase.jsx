import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { projects } from '../portfolioData'
import { sounds } from '../utils/audio'
import { preloadImage, scheduleIdlePreload } from '../utils/imageCache'
import Magnetic from './Magnetic'
import ScrollTypeText from './ScrollTypeText'
import TechBrandIcon from './TechBrandIcon'

gsap.registerPlugin(ScrollTrigger)

const ICON_LABELS = {
  nextjs: 'Next.js',
  typescript: 'TypeScript',
  supabase: 'Supabase',
  tailwind: 'Tailwind CSS',
  cloudflare: 'Cloudflare',
  react: 'React 19',
  expo: 'React Native & Expo',
  python: 'Python',
  biometrics: 'ArcFace & FAISS',
  firebase: 'Firebase',
  auth: 'Custom 3FA Auth',
  flutter: 'Flutter',
  postgres: 'PostgreSQL 17',
  gemini: 'Google Gemini',
  sqlite: 'SQLite',
}

const FLAGSHIP_ORDER = [
  'norbertos',
  'checkpoint',
  'kaban',
  'liem-barbershop',
  'pnp-ccacgi',
  'cloudzone-pos',
]

const MORE_PROJECT_IDS = new Set(['pnp-ccacgi', 'cloudzone-pos'])

const CURATED_FRAMES = {
  norbertos: [
    { id: 'nb-landing-hero', label: 'Landing' },
    { id: 'nb-booking-schedule', label: 'Booking' },
    { id: 'nb-admin-dashboard', label: 'Admin OS' },
  ],
  checkpoint: [
    { id: 'cp-web-dash', label: 'Analytics' },
    { id: 'cp-mobile-scanner', label: 'Scanner' },
    { id: 'cp-web-enrollment', label: '5-Angle AI' },
  ],
  kaban: [
    { id: 'dashboard-dark', label: 'Treasury' },
    { id: 'payment-cashier', label: 'Cashier' },
    { id: 'transparency-portal', label: 'Public Ledger' },
  ],
  'liem-barbershop': [
    { id: 'liem-customer-home', label: 'Client App' },
    { id: 'liem-ai-style-cards', label: 'Gemini UI' },
    { id: 'liem-admin-dashboard', label: 'Admin KPI' },
  ],
  'pnp-ccacgi': [
    { id: 'pnp-admin-dashboard', label: 'Roll Call' },
    { id: 'pnp-credential-card', label: 'ID Verify' },
    { id: 'pnp-memorandum', label: 'Auto Memo' },
  ],
  'cloudzone-pos': [
    { id: 'cz-admin-dash', label: 'Dashboard' },
    { id: 'cz-pos-checkout', label: 'POS Cart' },
    { id: 'cz-receipt-print', label: 'Receipt' },
  ],
}

const PROJECT_WINDOW_META = {
  norbertos: {
    shortTitle: "Norberto's Pickle Kitchen",
    runtimeBadge: 'norbertospicklekitchen.com',
    hook: 'Commercial pickleball platform uniting a 1-tap booking PWA, 7 AM–1 AM court scheduler, Academy & Pro Shop POS.',
    proof: '6 live revenue streams · 5-Role RBAC',
    icons: ['nextjs', 'typescript', 'supabase', 'cloudflare'],
  },
  checkpoint: {
    shortTitle: 'Checkpoint AI',
    runtimeBadge: 'arcface · faiss · <25ms',
    hook: 'Expo mobile gate scanner streaming frames over LAN Wi-Fi to an ArcFace + FAISS engine with anti-spoofing.',
    proof: '98.4% accuracy · 512-D vectors · <25ms',
    icons: ['react', 'expo', 'python', 'biometrics'],
  },
  kaban: {
    shortTitle: 'KABAN Treasury',
    runtimeBadge: 'treasurer-system.vercel.app',
    hook: 'University council treasury OS pairing offline-first cashier collection with custom 3FA security and public ledger.',
    proof: 'Custom 3-Factor Auth · 9 RLS Tables',
    icons: ['nextjs', 'typescript', 'supabase', 'auth'],
  },
  'liem-barbershop': {
    shortTitle: 'Liêm Barber Shop',
    runtimeBadge: 'flutter · gemini · gist',
    hook: 'Cross-platform Flutter barbershop OS with a dual-persona Gemini concierge and Postgres zero-overlap guards.',
    proof: 'Customer + Executive Copilot · Zero overlap',
    icons: ['flutter', 'supabase', 'postgres', 'gemini'],
  },
  'pnp-ccacgi': {
    shortTitle: 'PNP-CCACGI',
    runtimeBadge: 'pnp-ccacgi.vercel.app',
    hook: 'Cloud-synced civic personnel registry, 1-tap roll call, 99.6% canvas compression & offline queue.',
    proof: '99.6% photo reduction · IndexedDB offline',
    icons: ['react', 'typescript', 'firebase', 'tailwind'],
  },
  'cloudzone-pos': {
    shortTitle: 'CloudZone POS',
    runtimeBadge: 'flutter · sqlite · firestore',
    hook: 'Multi-cashier retail POS pairing sub-millisecond offline SQLite checkouts with bidirectional Firestore streams.',
    proof: 'Zero-latency SQLite · Realtime DAG sync',
    icons: ['flutter', 'sqlite', 'firebase'],
  },
}

const isRealLiveUrl = (project) =>
  Boolean(
    project?.liveUrl &&
      project.liveUrl !== project.githubUrl &&
      !project.liveUrl.includes('github.com')
  )

function getWindowMeta(project) {
  const meta = PROJECT_WINDOW_META[project.id]
  if (meta) return meta
  return {
    shortTitle: project.name,
    runtimeBadge: project.slug,
    hook: project.summary,
    proof: project.stats?.[0] ? `${project.stats[0].label}: ${project.stats[0].value}` : project.category,
    icons: ['react', 'typescript'],
  }
}

function buildProjectFrames(project) {
  const meta = getWindowMeta(project)
  const coverSrc = project.displayImage || project.heroImage
  const coverFrame = {
    id: `${project.id}-cover`,
    label: 'Overview',
    title: `${meta.shortTitle} Overview`,
    src: coverSrc,
  }

  const allImages = Array.isArray(project.images) ? project.images : []
  const byId = new Map(allImages.map((img) => [img.id, img]))
  const curatedDefs = CURATED_FRAMES[project.id] || []

  const picked = []
  const seenSrc = new Set([coverSrc])

  for (const def of curatedDefs) {
    const match = byId.get(def.id)
    if (match?.src && !seenSrc.has(match.src)) {
      seenSrc.add(match.src)
      picked.push({
        id: match.id,
        label: def.label,
        title: match.title,
        src: match.src,
      })
    }
  }

  for (const img of allImages) {
    if (picked.length >= 3) break
    if (img?.src && !seenSrc.has(img.src)) {
      seenSrc.add(img.src)
      picked.push({
        id: img.id,
        label: img.category || `Screen ${picked.length + 1}`,
        title: img.title,
        src: img.src,
      })
    }
  }

  return [coverFrame, ...picked]
}

const prefetchProjectFrames = (project) => {
  if (!project) return
  buildProjectFrames(project).forEach((frame) => {
    if (frame?.src) preloadImage(frame.src)
  })
}

function ProjectIconStrip({ iconIds = [] }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {iconIds.slice(0, 4).map((iconId) => {
        const label = ICON_LABELS[iconId] || iconId
        return (
          <span
            key={iconId}
            title={label}
            aria-label={label}
            className="flex h-7 w-7 items-center justify-center rounded-[9px] bg-white shadow-xs ring-1 ring-black/[0.06] dark:bg-white/[0.1] dark:ring-white/[0.14]"
          >
            <TechBrandIcon iconId={iconId} className="h-3.5 w-3.5" />
          </span>
        )
      })}
    </div>
  )
}

function getCarouselSlotClasses(frameIdx, activeIdx, total, isHovered) {
  const offset = (frameIdx - activeIdx + total) % total

  // Front Main Screen
  if (offset === 0) {
    return isHovered
      ? 'z-30 w-[84%] -translate-x-1/2 -translate-y-[53%] scale-[1.03] rotate-0 opacity-100 shadow-[0_28px_60px_-16px_rgba(0,0,0,0.5)]'
      : 'z-20 w-[84%] -translate-x-1/2 -translate-y-1/2 scale-100 rotate-0 opacity-100 shadow-[0_24px_50px_-16px_rgba(0,0,0,0.42)]'
  }

  // Back-Right Slot
  if (offset === 1) {
    return isHovered
      ? 'z-10 w-[74%] -translate-x-[26%] -translate-y-[52%] scale-[0.91] rotate-[8deg] opacity-95 shadow-xl'
      : 'z-10 w-[74%] -translate-x-[42%] -translate-y-[49%] scale-[0.86] rotate-[5deg] opacity-80 shadow-lg'
  }

  // Back-Left Slot (when 3+ frames exist)
  if (total >= 3 && offset === total - 1) {
    return isHovered
      ? 'z-10 w-[74%] -translate-x-[74%] -translate-y-[52%] scale-[0.91] -rotate-[8deg] opacity-95 shadow-xl'
      : 'z-10 w-[74%] -translate-x-[58%] -translate-y-[49%] scale-[0.86] -rotate-[5deg] opacity-80 shadow-lg'
  }

  // Additional hidden frames tucked behind center so carousel cycles seamlessly
  return 'z-0 w-[68%] -translate-x-1/2 -translate-y-[48%] scale-[0.78] rotate-0 opacity-0 pointer-events-none'
}

function EditorialProjectRow({
  project,
  indexNum,
  reversed,
  onOpenCaseStudy,
  onPreviewScreens,
}) {
  const meta = getWindowMeta(project)
  const frames = useMemo(() => buildProjectFrames(project), [project])
  const total = frames.length
  const href = `/projects/${project.slug}`
  const hasLive = isRealLiveUrl(project)

  const [isDeckHovered, setIsDeckHovered] = useState(false)
  const [activeIdx, setActiveIdx] = useState(0)
  const [hoveredSide, setHoveredSide] = useState(null) // null | 'left' | 'right'
  const loopTimerRef = useRef(null)
  const hasPlayedRowHoverRef = useRef(false)
  const rowRef = useRef(null)
  const deckParallaxRef = useRef(null)
  const copyParallaxRef = useRef(null)

  useEffect(() => {
    const rowEl = rowRef.current
    const deckEl = deckParallaxRef.current
    const copyEl = copyParallaxRef.current
    if (!rowEl || !deckEl || !copyEl || typeof window === 'undefined') return undefined

    const mm = gsap.matchMedia()
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      gsap.fromTo(
        deckEl,
        { y: 26, scale: 0.96, rotateY: reversed ? -3 : 3 },
        {
          y: -22,
          scale: 1.015,
          rotateY: reversed ? 2.5 : -2.5,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: rowEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.65,
          },
        }
      )

      gsap.fromTo(
        copyEl,
        { y: -8 },
        {
          y: 12,
          ease: 'none',
          force3D: true,
          scrollTrigger: {
            trigger: rowEl,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.65,
          },
        }
      )
    })

    return () => mm.revert()
  }, [reversed])

  const clearLoop = () => {
    if (loopTimerRef.current) {
      window.clearInterval(loopTimerRef.current)
      loopTimerRef.current = null
    }
  }

  useEffect(() => clearLoop, [])

  const cycleBy = (step) => {
    if (total <= 1) return
    setActiveIdx((prev) => (prev + step + total) % total)
    sounds.play('cardFlip')
  }

  const startSideLoop = (side) => {
    if (total <= 1) return
    prefetchProjectFrames(project)
    setIsDeckHovered(true)
    setHoveredSide(side)
    clearLoop()

    const step = side === 'right' ? 1 : -1
    cycleBy(step)

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!prefersReduced) {
      loopTimerRef.current = window.setInterval(() => {
        setActiveIdx((prev) => (prev + step + total) % total)
        sounds.play('cardFlip')
      }, 820)
    }
  }

  const stopSideLoop = () => {
    clearLoop()
    setHoveredSide(null)
  }

  const handleDeckEnter = () => {
    prefetchProjectFrames(project)
    setIsDeckHovered(true)
    if (!hasPlayedRowHoverRef.current) {
      hasPlayedRowHoverRef.current = true
      sounds.play('hover')
    }
  }

  const handleDeckLeave = () => {
    clearLoop()
    setHoveredSide(null)
    setIsDeckHovered(false)
    setActiveIdx(0)
    hasPlayedRowHoverRef.current = false
  }

  const handleOpen = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return
    e.preventDefault()
    sounds.play('tick')
    onOpenCaseStudy(project.slug)
  }

  const handlePreview = (e, initialIdx = 0) => {
    e.preventDefault()
    e.stopPropagation()
    prefetchProjectFrames(project)
    sounds.play('toggle')
    onPreviewScreens(project, initialIdx)
  }

  return (
    <article
      ref={rowRef}
      onMouseEnter={() => {
        if (!hasPlayedRowHoverRef.current) {
          hasPlayedRowHoverRef.current = true
          sounds.play('hover')
        }
      }}
      onMouseLeave={() => {
        hasPlayedRowHoverRef.current = false
      }}
      className="grid grid-cols-1 items-center gap-8 md:grid-cols-12 md:gap-10 lg:gap-14"
    >
      {/* Interactive Looping 3-Slot Screen Carousel (First in DOM for mobile; alternates on desktop) */}
      <div
        className={`md:col-span-6 ${reversed ? 'md:order-2' : 'md:order-1'}`}
        style={{ perspective: '1100px' }}
      >
        <div ref={deckParallaxRef} style={{ willChange: 'transform' }}>
          <div
            role="group"
            aria-label={`${meta.shortTitle} product screens`}
          onMouseEnter={handleDeckEnter}
          onMouseLeave={handleDeckLeave}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) {
              handleDeckLeave()
            }
          }}
          className="relative mx-auto flex aspect-[16/10] w-full max-w-[460px] items-center justify-center overflow-visible py-3 sm:py-5"
        >
          {/* Soft Neutral Ground Shadow */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-1 left-1/2 h-9 w-[66%] -translate-x-1/2 rounded-full bg-black/[0.08] blur-2xl dark:bg-white/[0.045]"
          />

          {/* All Project Screens (circularly mapped to Front / Back-Right / Back-Left / Hidden) */}
          {frames.map((frame, idx) => {
            const isFront = idx === activeIdx
            return (
              <button
                key={frame.id}
                type="button"
                tabIndex={isFront ? 0 : -1}
                aria-hidden={!isFront}
                onMouseEnter={stopSideLoop}
                onFocus={() => {
                  prefetchProjectFrames(project)
                  setIsDeckHovered(true)
                  stopSideLoop()
                }}
                onClick={(e) => handlePreview(e, idx)}
                aria-label={`Preview ${frame.label} screen for ${meta.shortTitle}`}
                className={`macos-fan-layer absolute top-1/2 left-1/2 flex aspect-video cursor-pointer items-center justify-center overflow-hidden rounded-[18px] bg-[#0b0b0e] p-1.5 ring-1 ring-black/[0.12] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/25 dark:ring-white/[0.18] dark:focus-visible:ring-white/30 ${getCarouselSlotClasses(
                  idx,
                  activeIdx,
                  total,
                  isDeckHovered
                )}`}
              >
                <img
                  src={frame.src}
                  alt={idx === 0 ? `${meta.shortTitle} display cover` : `${meta.shortTitle} ${frame.label}`}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className="max-h-full max-w-full rounded-[12px] object-contain"
                />

                {/* Active Screen Glass Pill Hint (Desktop Hover) */}
                {isFront && (
                  <span
                    aria-hidden="true"
                    className={`apple-glass-bar pointer-events-none absolute bottom-2.5 left-1/2 hidden -translate-x-1/2 items-center rounded-full bg-black/68 px-3 py-1 text-[11px] font-medium whitespace-nowrap text-white ring-1 ring-white/20 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:inline-flex ${
                      isDeckHovered
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-1.5 opacity-0'
                    }`}
                  >
                    {frame.label} · {activeIdx + 1}/{total}
                  </span>
                )}
              </button>
            )
          })}

          {/* Stationary Back-Left & Back-Right Hover/Click Cycle Flanks */}
          {total > 1 && (
            <>
              <button
                type="button"
                aria-label={`Cycle ${meta.shortTitle} screens backward`}
                onMouseEnter={() => startSideLoop('left')}
                onMouseLeave={stopSideLoop}
                onClick={(e) => {
                  e.stopPropagation()
                  cycleBy(-1)
                }}
                className={`absolute inset-y-2 left-0 z-40 w-[22%] cursor-pointer bg-transparent focus-visible:outline-none ${
                  hoveredSide === 'left' ? 'pointer-events-auto' : ''
                }`}
              />
              <button
                type="button"
                aria-label={`Cycle ${meta.shortTitle} screens forward`}
                onMouseEnter={() => startSideLoop('right')}
                onMouseLeave={stopSideLoop}
                onClick={(e) => {
                  e.stopPropagation()
                  cycleBy(1)
                }}
                className={`absolute inset-y-2 right-0 z-40 w-[22%] cursor-pointer bg-transparent focus-visible:outline-none ${
                  hoveredSide === 'right' ? 'pointer-events-auto' : ''
                }`}
              />
            </>
          )}
        </div>
        </div>
      </div>

      {/* Unboxed Editorial Copy Column */}
      <div className={`md:col-span-6 ${reversed ? 'md:order-1' : 'md:order-2'}`}>
        <div ref={copyParallaxRef} style={{ willChange: 'transform' }}>
        <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
          <span className="text-[#86868b] tabular-nums dark:text-[#71717a]">
            {indexNum} · {project.year}
          </span>
          <span aria-hidden="true" className="text-[#86868b]/60">
            ·
          </span>
          <span>{project.category}</span>
        </div>

        <h3 className="mt-2 text-[24px] font-semibold leading-[1.14] tracking-[-0.028em] text-[#1d1d1f] sm:text-[28px] dark:text-[#f5f5f7]">
          <a
            href={href}
            onClick={handleOpen}
            className="transition-opacity hover:opacity-75 focus-visible:outline-none focus-visible:underline"
          >
            {meta.shortTitle}
          </a>
        </h3>

        <p className="mt-3 max-w-[44ch] text-[15px] leading-[1.6] text-[#6e6e73] dark:text-[#a1a1a6]">
          {meta.hook}
        </p>

        <div className="mt-4 inline-flex items-center gap-2 text-[12.5px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#34c759]" aria-hidden="true" />
          <span>{meta.proof}</span>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
          <ProjectIconStrip iconIds={meta.icons} />

          <div className="flex flex-wrap items-center gap-2.5 text-[12.5px] font-medium">
            <Magnetic strength={0.22} maxOffset={5}>
              <a
                href={href}
                onClick={handleOpen}
                className="apple-pill-primary group inline-flex items-center gap-1.5 px-4 py-1.5 text-[12.5px] whitespace-nowrap"
              >
                <span>case study</span>
                <span className="arrow-shear" aria-hidden="true">↗</span>
              </a>
            </Magnetic>

            <Magnetic strength={0.22} maxOffset={5}>
              <button
                type="button"
                onClick={handlePreview}
                className="apple-pill-secondary cursor-pointer rounded-full px-3.5 py-1.5 text-[12.5px] whitespace-nowrap"
              >
                screens
              </button>
            </Magnetic>

            {hasLive && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => {
                  e.stopPropagation()
                  sounds.play('tick')
                }}
                className="group inline-flex items-center gap-0.5 whitespace-nowrap px-1 text-[#1d1d1f] transition-opacity hover:opacity-70 dark:text-[#f5f5f7]"
              >
                <span>Live</span>
                <span className="arrow-shear" aria-hidden="true">↗</span>
              </a>
            )}

            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => {
                  e.stopPropagation()
                  sounds.play('tick')
                }}
                className="group inline-flex items-center gap-0.5 whitespace-nowrap px-1 text-[#6e6e73] transition-colors hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]"
              >
                <span>GitHub</span>
                <span className="arrow-shear" aria-hidden="true">↗</span>
              </a>
            ) : !hasLive ? (
              <span className="whitespace-nowrap px-1 text-[#86868b] dark:text-[#6e6e73]">
                Private
              </span>
            ) : null}
          </div>
        </div>
        </div>
      </div>
    </article>
  )
}

function ProjectPreviewSheet({ project, initialFrameIdx = 0, onClose, onOpenCaseStudy }) {
  const [frameIdx, setFrameIdx] = useState(initialFrameIdx)
  const frames = useMemo(() => (project ? buildProjectFrames(project) : []), [project])

  useEffect(() => {
    setFrameIdx(initialFrameIdx)
    if (project) {
      prefetchProjectFrames(project)
    }
  }, [project, initialFrameIdx])

  useEffect(() => {
    if (!project) return undefined

    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        sounds.play('tick')
        onClose()
      } else if (e.key === 'ArrowRight') {
        setFrameIdx((prev) => (prev + 1) % Math.max(1, frames.length))
      } else if (e.key === 'ArrowLeft') {
        setFrameIdx((prev) => (prev - 1 + Math.max(1, frames.length)) % Math.max(1, frames.length))
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [project, frames.length, onClose])

  if (!project || typeof document === 'undefined') return null

  const activeFrame = frames[frameIdx] || frames[0]
  const meta = getWindowMeta(project)
  const hasLive = isRealLiveUrl(project)

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="window-preview-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          sounds.play('tick')
          onClose()
        }
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-md sm:p-6"
    >
      <div className="apple-glass relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-[30px] p-5 shadow-2xl sm:p-7">
        {/* Sheet Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="apple-eyebrow block">
              {project.category} · {project.year}
            </span>
            <h3
              id="window-preview-title"
              className="mt-1 text-[22px] font-semibold tracking-[-0.026em] text-[#1d1d1f] sm:text-[26px] dark:text-[#f5f5f7]"
            >
              {project.name}
            </h3>
          </div>

          <button
            type="button"
            onClick={() => {
              sounds.play('tick')
              onClose()
            }}
            aria-label="Close screen preview"
            className="apple-glass-chip flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-[15px] text-[#1d1d1f] transition-transform hover:scale-105 active:scale-95 dark:text-[#f5f5f7]"
          >
            ✕
          </button>
        </div>

        {/* 4-Screen Dark Studio Viewer */}
        <div className="mt-5 flex h-[220px] w-full items-center justify-center overflow-hidden rounded-[20px] bg-[#0b0b0e] p-3 ring-1 ring-black/[0.08] sm:h-[340px] dark:ring-white/[0.12]">
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
            <img
              src={activeFrame.src}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full scale-125 object-cover opacity-28 blur-2xl"
            />
            <img
              key={activeFrame.src}
              src={activeFrame.src}
              alt={activeFrame.title || meta.shortTitle}
              className="cinema-frame-fade relative z-10 max-h-full max-w-full rounded-[12px] object-contain shadow-[0_18px_40px_-12px_rgba(0,0,0,0.75)] ring-1 ring-white/[0.14]"
            />
          </div>
        </div>

        {/* Screen Selector Pills + Caption */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {frames.map((frame, idx) => {
              const active = idx === frameIdx
              return (
                <button
                  key={frame.id}
                  type="button"
                  onClick={() => {
                    sounds.play('tick')
                    setFrameIdx(idx)
                  }}
                  aria-pressed={active}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium transition-all ${
                    active
                      ? 'bg-[#1d1d1f] text-white dark:bg-white dark:text-[#09090b]'
                      : 'apple-glass-well text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]'
                  }`}
                >
                  {frame.label}
                </button>
              )
            })}
          </div>
          <span className="text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]">
            {activeFrame.title}
          </span>
        </div>

        {/* Summary & Proof */}
        <p className="mt-5 text-[14.5px] leading-[1.6] text-[#1d1d1f] sm:text-[15px] dark:text-[#e5e5ea]">
          {project.summary}
        </p>

        {project.stats?.length > 0 && (
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {project.stats.slice(0, 3).map((stat) => (
              <div key={stat.label} className="apple-glass-well rounded-[16px] px-3.5 py-2.5">
                <div className="text-[11px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
                  {stat.label}
                </div>
                <div className="mt-0.5 text-[13.5px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        )}

        {project.highlights?.length > 0 && (
          <ul className="mt-4 space-y-1.5 text-[13px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
            {project.highlights.slice(0, 3).map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#34c759]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        {/* Footer */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
          <ProjectIconStrip iconIds={meta.icons} />

          <div className="flex flex-wrap items-center gap-2.5">
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => sounds.play('tick')}
                className="apple-pill-secondary inline-flex items-center gap-1.5 px-4 py-2 text-[12.5px]"
              >
                <span>GitHub ↗</span>
              </a>
            )}
            {hasLive && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => sounds.play('tick')}
                className="apple-pill-secondary inline-flex items-center gap-1.5 px-4 py-2 text-[12.5px]"
              >
                <span>visit live ↗</span>
              </a>
            )}
            <button
              type="button"
              onClick={() => {
                sounds.play('press')
                onClose()
                onOpenCaseStudy(project.slug)
              }}
              className="apple-pill-primary inline-flex cursor-pointer items-center gap-1.5 px-5 py-2 text-[13px]"
            >
              <span>open full case study</span>
              <span aria-hidden="true">↗</span>
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default function ProjectShowcase({ onOpenCaseStudy }) {
  const [previewState, setPreviewState] = useState(null)
  const [showMore, setShowMore] = useState(false)
  const [hasExpanded, setHasExpanded] = useState(false)

  const orderedProjects = useMemo(() => {
    const byId = new Map(projects.map((p) => [p.id, p]))
    const primary = FLAGSHIP_ORDER.map((id) => byId.get(id)).filter(Boolean)
    const seen = new Set(primary.map((p) => p.id))
    return [...primary, ...projects.filter((p) => !seen.has(p.id))]
  }, [])

  const featuredList = useMemo(
    () => orderedProjects.filter((p) => !MORE_PROJECT_IDS.has(p.id)),
    [orderedProjects]
  )
  const moreList = useMemo(
    () => orderedProjects.filter((p) => MORE_PROJECT_IDS.has(p.id)),
    [orderedProjects]
  )

  useEffect(() => {
    const urls = featuredList.flatMap((p) =>
      buildProjectFrames(p).map((frame) => frame.src)
    )
    return scheduleIdlePreload(urls)
  }, [featuredList])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      ScrollTrigger.refresh()
    }, 520)
    return () => window.clearTimeout(timer)
  }, [showMore])

  const handleOpenPreview = (project, initialFrameIdx = 0) => {
    setPreviewState({ project, initialFrameIdx })
  }

  const handleToggleMore = () => {
    sounds.play('toggle')
    if (!hasExpanded) {
      setHasExpanded(true)
    }
    setShowMore((prev) => !prev)
  }

  return (
    <section id="projects" className="py-16 sm:py-24">
      {/* Clean Editorial Section Header */}
      <div className="mb-12 max-w-xl sm:mb-16">
        <span className="apple-eyebrow block">selected work</span>
        <h2 className="apple-h2 mt-1.5">
          <ScrollTypeText text="built to ship." />
        </h2>
        <p className="mt-2.5 text-[15px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
          Shipped web, mobile, and AI applications — hover any stack to fan out real product screens.
        </p>
      </div>

      {/* Borderless Alternating Editorial Rows */}
      <div className="mx-auto flex max-w-[63rem] flex-col gap-16 sm:gap-24 lg:gap-28">
        {featuredList.map((project, idx) => (
          <EditorialProjectRow
            key={project.id}
            project={project}
            indexNum={`0${idx + 1}`}
            reversed={idx % 2 === 1}
            onOpenCaseStudy={onOpenCaseStudy}
            onPreviewScreens={handleOpenPreview}
          />
        ))}
      </div>

      {/* Expandable "see more" Accordion (PNP-CCACGI & CloudZone POS) */}
      {moreList.length > 0 && (
        <div className="mt-16 sm:mt-20">
          <div className="flex justify-center">
            <Magnetic strength={0.2} maxOffset={5}>
              <button
                type="button"
                onClick={handleToggleMore}
                onMouseEnter={() => moreList.forEach(prefetchProjectFrames)}
                onFocus={() => moreList.forEach(prefetchProjectFrames)}
                aria-expanded={showMore}
                aria-controls="more-projects-panel"
                className="apple-pill-secondary group inline-flex cursor-pointer items-center gap-2.5 px-5 py-2.5 text-[13.5px]"
              >
                <span>{showMore ? 'show fewer' : 'see more'}</span>
                <span className="apple-glass-well rounded-full px-2 py-0.5 text-[11px] font-medium text-[#515158] tabular-nums dark:text-[#a1a1aa]">
                  +{moreList.length}
                </span>
                <svg
                  className={`h-3.5 w-3.5 text-[#76767e] transition-transform duration-300 group-hover:text-[#111114] dark:text-[#71717a] dark:group-hover:text-[#f5f5f7] ${
                    showMore ? 'rotate-180' : ''
                  }`}
                  viewBox="0 0 16 16"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M4 6l4 4 4-4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </Magnetic>
          </div>

          <div
            id="more-projects-panel"
            aria-hidden={!showMore}
            className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
              showMore
                ? 'mt-12 grid-rows-[1fr] opacity-100 sm:mt-16'
                : 'pointer-events-none mt-0 grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              {hasExpanded && (
                <div className="mx-auto flex max-w-[63rem] flex-col gap-16 pt-10 sm:gap-24 sm:pt-14 lg:gap-28">
                  {moreList.map((project, idx) => (
                    <EditorialProjectRow
                      key={project.id}
                      project={project}
                      indexNum={`0${featuredList.length + idx + 1}`}
                      reversed={(featuredList.length + idx) % 2 === 1}
                      onOpenCaseStudy={onOpenCaseStudy}
                      onPreviewScreens={handleOpenPreview}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 4-Screen Quick-Look Modal Sheet */}
      <ProjectPreviewSheet
        project={previewState?.project || null}
        initialFrameIdx={previewState?.initialFrameIdx || 0}
        onClose={() => setPreviewState(null)}
        onOpenCaseStudy={onOpenCaseStudy}
      />
    </section>
  )
}
