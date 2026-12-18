import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { projects } from '../portfolioData'
import { sounds } from '../utils/audio'
import { preloadImage } from '../utils/imageCache'
import ScrollTypeText from './ScrollTypeText'
import SpotlightCard from './SpotlightCard'
import TechBrandIcon from './TechBrandIcon'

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

function MacWindowProjectCard({ project, indexNum, onOpenCaseStudy, onPreviewScreens }) {
  const meta = getWindowMeta(project)
  const frames = useMemo(() => buildProjectFrames(project), [project])
  const coverFrame = frames[0]
  const leftFanFrame = frames[1]
  const rightFanFrame = frames[2]
  const href = `/projects/${project.slug}`
  const hasLive = isRealLiveUrl(project)

  const handleOpen = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return
    e.preventDefault()
    sounds.play('tick')
    onOpenCaseStudy(project.slug)
  }

  const handlePreview = (e) => {
    e.preventDefault()
    e.stopPropagation()
    prefetchProjectFrames(project)
    sounds.play('toggle')
    onPreviewScreens(project)
  }

  return (
    <SpotlightCard
      interactive
      onMouseEnter={() => prefetchProjectFrames(project)}
      onFocus={() => prefetchProjectFrames(project)}
      className="group relative flex h-full flex-col overflow-hidden rounded-[24px] p-0"
    >
      {/* Layer 1: Minimalist macOS Frosted Window Chrome Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] bg-black/[0.018] px-3.5 py-2 dark:border-white/[0.08] dark:bg-white/[0.02]">
        <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-black/[0.14] transition-colors duration-300 group-hover:bg-[#ff5f57] dark:bg-white/[0.18]" />
          <span className="h-2.5 w-2.5 rounded-full bg-black/[0.14] transition-colors duration-300 group-hover:bg-[#febc2e] dark:bg-white/[0.18]" />
          <span className="h-2.5 w-2.5 rounded-full bg-black/[0.14] transition-colors duration-300 group-hover:bg-[#28c840] dark:bg-white/[0.18]" />
        </div>

        <span className="apple-glass-well inline-flex min-w-0 max-w-[205px] items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
          {hasLive && (
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#34c759]" aria-hidden="true" />
          )}
          <span className="truncate">{meta.runtimeBadge}</span>
        </span>

        <span className="shrink-0 text-[11px] font-medium text-[#86868b] tabular-nums dark:text-[#71717a]">
          {indexNum} · {project.year}
        </span>
      </div>

      {/* Layer 2: Interactive Stacked Photo Fan Stage (~10% tighter vertical & horizontal proportion) */}
      <div className="relative overflow-hidden border-b border-black/[0.06] bg-[#f4f4f7] px-3.5 pt-4 pb-5 sm:px-5 sm:pt-5 sm:pb-6 dark:border-white/[0.08] dark:bg-[#0b0b0e]">
        <div className="relative mx-auto flex aspect-[16/9] w-full max-w-[385px] items-center justify-center">
          {/* Back-Left Stacked UI Screen */}
          {leftFanFrame && (
            <div
              aria-hidden="true"
              className="macos-fan-layer pointer-events-none absolute top-1/2 left-1/2 z-0 aspect-video w-[72%] -translate-x-1/2 -translate-y-1/2 scale-[0.88] overflow-hidden rounded-[14px] bg-[#0b0b0e] p-1 opacity-70 shadow-lg ring-1 ring-black/[0.1] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-[69%] group-hover:-translate-y-[55%] group-hover:-rotate-[7deg] group-hover:scale-[0.93] group-hover:opacity-95 dark:ring-white/[0.14]"
            >
              <img
                src={leftFanFrame.src}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full rounded-[10px] object-contain"
              />
            </div>
          )}

          {/* Back-Right Stacked UI Screen */}
          {rightFanFrame && (
            <div
              aria-hidden="true"
              className="macos-fan-layer pointer-events-none absolute top-1/2 left-1/2 z-0 aspect-video w-[72%] -translate-x-1/2 -translate-y-1/2 scale-[0.88] overflow-hidden rounded-[14px] bg-[#0b0b0e] p-1 opacity-70 shadow-lg ring-1 ring-black/[0.1] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-x-[31%] group-hover:-translate-y-[55%] group-hover:rotate-[7deg] group-hover:scale-[0.93] group-hover:opacity-95 dark:ring-white/[0.14]"
            >
              <img
                src={rightFanFrame.src}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full rounded-[10px] object-contain"
              />
            </div>
          )}

          {/* Front Center Studio Frame */}
          {coverFrame && (
            <div className="macos-fan-layer relative z-10 flex aspect-video w-[84%] items-center justify-center overflow-hidden rounded-[16px] bg-[#0b0b0e] p-1.5 shadow-[0_20px_44px_-14px_rgba(0,0,0,0.45)] ring-1 ring-black/[0.1] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-1.5 group-hover:scale-[1.02] dark:ring-white/[0.16]">
              <img
                src={coverFrame.src}
                alt={`${meta.shortTitle} display cover`}
                loading="eager"
                decoding="async"
                className="max-h-full max-w-full rounded-[11px] object-contain"
              />
            </div>
          )}
        </div>

        {/* Floating Liquid Glass Action Capsule (Desktop Hover) */}
        <div className="apple-glass-bar pointer-events-none absolute bottom-3 left-1/2 z-30 hidden -translate-x-1/2 translate-y-2 items-center gap-1 rounded-full px-1.5 py-1 opacity-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 sm:flex">
          <button
            type="button"
            onClick={handlePreview}
            className="cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap text-[#1d1d1f] transition-colors hover:bg-black/[0.06] dark:text-[#f5f5f7] dark:hover:bg-white/[0.1]"
          >
            preview screens
          </button>

          <a
            href={href}
            onClick={handleOpen}
            className="rounded-full bg-[#1d1d1f] px-3 py-1 text-[11.5px] font-medium whitespace-nowrap text-white transition-transform hover:scale-[1.02] dark:bg-white dark:text-[#09090b]"
          >
            case study ↗
          </a>

          {hasLive && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => {
                e.stopPropagation()
                sounds.play('tick')
              }}
              className="rounded-full px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap text-[#1d1d1f] transition-colors hover:bg-black/[0.06] dark:text-[#f5f5f7] dark:hover:bg-white/[0.1]"
            >
              live ↗
            </a>
          )}
        </div>
      </div>

      {/* Layer 3: Crisp Editorial Copy & Real Tech Footer */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <span className="block text-[11.5px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
            {project.category}
          </span>

          <h3 className="mt-1 text-[19px] font-semibold leading-[1.18] tracking-[-0.025em] text-[#1d1d1f] sm:text-[21px] dark:text-[#f5f5f7]">
            <a
              href={href}
              onClick={handleOpen}
              className="after:absolute after:inset-0 after:z-20 focus-visible:outline-none"
            >
              {meta.shortTitle}
            </a>
          </h3>

          <p className="mt-1.5 text-[13.5px] leading-[1.52] text-[#6e6e73] sm:text-[14px] dark:text-[#a1a1a6]">
            {meta.hook}
          </p>

          <div className="mt-3 flex items-center gap-2 text-[11.5px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#34c759]" aria-hidden="true" />
            <span className="truncate">{meta.proof}</span>
          </div>
        </div>

        <div className="relative z-30 mt-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-t border-black/[0.06] pt-3 dark:border-white/[0.08]">
          <ProjectIconStrip iconIds={meta.icons} />

          <div className="flex shrink-0 items-center gap-2.5 text-[12.5px] font-medium">
            <button
              type="button"
              onClick={handlePreview}
              className="apple-glass-well cursor-pointer rounded-full px-2.5 py-1 text-[11.5px] font-medium whitespace-nowrap text-[#1d1d1f] transition-colors hover:bg-black/[0.08] dark:text-[#f5f5f7] dark:hover:bg-white/[0.12]"
            >
              screens
            </button>

            {hasLive && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => {
                  e.stopPropagation()
                  sounds.play('tick')
                }}
                className="whitespace-nowrap text-[#1d1d1f] transition-opacity hover:opacity-70 dark:text-[#f5f5f7]"
              >
                Live ↗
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
                className="whitespace-nowrap text-[#6e6e73] transition-colors hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]"
              >
                GitHub ↗
              </a>
            ) : !hasLive ? (
              <span className="whitespace-nowrap text-[#86868b] dark:text-[#6e6e73]">Private</span>
            ) : null}
          </div>
        </div>
      </div>
    </SpotlightCard>
  )
}

function ProjectPreviewSheet({ project, onClose, onOpenCaseStudy }) {
  const [frameIdx, setFrameIdx] = useState(0)
  const frames = useMemo(() => (project ? buildProjectFrames(project) : []), [project])

  useEffect(() => {
    setFrameIdx(0)
    if (project) {
      prefetchProjectFrames(project)
    }
  }, [project])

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
  const [previewProject, setPreviewProject] = useState(null)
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
      <div className="mb-8 max-w-xl sm:mb-10">
        <span className="apple-eyebrow block">selected work</span>
        <h2 className="apple-h2 mt-1.5">
          <ScrollTypeText text="built to ship." />
        </h2>
        <p className="mt-2.5 text-[15px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
          Shipped web, mobile, and AI applications — hover any macOS window to fan out real product screens.
        </p>
      </div>

      {/* macOS Frosted Window Bento Grid (~10% sleeker max-width) */}
      <div className="mx-auto grid max-w-[59.5rem] grid-cols-1 gap-5 md:grid-cols-2">
        {featuredList.map((project, idx) => (
          <MacWindowProjectCard
            key={project.id}
            project={project}
            indexNum={`0${idx + 1}`}
            onOpenCaseStudy={onOpenCaseStudy}
            onPreviewScreens={setPreviewProject}
          />
        ))}
      </div>

      {/* Expandable "see more projects" Accordion (PNP-CCACGI & CloudZone POS) */}
      {moreList.length > 0 && (
        <div className="mt-9">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleToggleMore}
              onMouseEnter={() => moreList.forEach(prefetchProjectFrames)}
              onFocus={() => moreList.forEach(prefetchProjectFrames)}
              aria-expanded={showMore}
              aria-controls="more-projects-panel"
              className="apple-pill-secondary group inline-flex cursor-pointer items-center gap-2.5 px-5 py-2.5 text-[13.5px]"
            >
              <span>{showMore ? 'show fewer projects' : 'see more projects'}</span>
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
          </div>

          <div
            id="more-projects-panel"
            aria-hidden={!showMore}
            className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${
              showMore
                ? 'mt-7 grid-rows-[1fr] opacity-100'
                : 'pointer-events-none mt-0 grid-rows-[0fr] opacity-0'
            }`}
          >
            <div className="overflow-hidden">
              {hasExpanded && (
                <div className="mx-auto grid max-w-[59.5rem] grid-cols-1 gap-5 pt-1 md:grid-cols-2">
                  {moreList.map((project, idx) => (
                    <MacWindowProjectCard
                      key={project.id}
                      project={project}
                      indexNum={`0${featuredList.length + idx + 1}`}
                      onOpenCaseStudy={onOpenCaseStudy}
                      onPreviewScreens={setPreviewProject}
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
        project={previewProject}
        onClose={() => setPreviewProject(null)}
        onOpenCaseStudy={onOpenCaseStudy}
      />
    </section>
  )
}
