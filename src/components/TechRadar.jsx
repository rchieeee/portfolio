import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import { techCategories } from '../portfolioData'
import { sounds } from '../utils/audio'
import ScrollTypeText from './ScrollTypeText'
import TechBrandIcon from './TechBrandIcon'

const CORE_TECH_ITEMS = [
  { name: 'React 19', iconId: 'react' },
  { name: 'Next.js', iconId: 'nextjs' },
  { name: 'TypeScript', iconId: 'typescript' },
  { name: 'Tailwind CSS', iconId: 'tailwind' },
  { name: 'Node.js', iconId: 'node' },
  { name: 'Python', iconId: 'python' },
  { name: 'PostgreSQL', iconId: 'postgres' },
  { name: 'Supabase', iconId: 'supabase' },
  { name: 'Firebase', iconId: 'firebase' },
  { name: 'Flutter', iconId: 'flutter' },
  { name: 'Claude API', iconId: 'claude' },
  { name: 'Google Gemini', iconId: 'gemini' },
]

const DISPLAY_TAB_MAP = {
  Core: 'core',
  Frontend: 'frontend',
  Backend: 'backend',
  'Data & Cloud': 'data & cloud',
  'AI & Vision': 'AI & vision',
  'CMS & Web': 'CMS & web',
}

const TECH_ROLE_MAP = {
  react: 'UI Engine',
  nextjs: 'App Router',
  typescript: 'Type Safety',
  tailwind: 'Design System',
  javascript: 'Web Language',
  vite: 'Build Engine',
  html: 'Markup Core',
  flutter: 'Cross-Platform',
  expo: 'Mobile Gate',
  node: 'Runtime',
  express: 'REST Server',
  python: 'AI & Vision',
  fastapi: 'Async API',
  flask: 'Micro API',
  graphql: 'Query Layer',
  websocket: 'Live Events',
  auth: '3FA & RBAC',
  postgres: 'Relational DB',
  supabase: 'Realtime BaaS',
  firebase: 'Cloud Sync',
  sqlite: 'Offline DB',
  redis: 'Fast Cache',
  prisma: 'Typed ORM',
  docker: 'Containers',
  vercel: 'Edge Host',
  cloudflare: 'Global CDN',
  github: 'Git & CI',
  claude: 'Agentic AI',
  openai: 'LLM Engine',
  gemini: 'AI Concierge',
  opencv: 'Vision Prep',
  biometrics: 'Vector AI',
  rag: 'Guardrails',
  wordpress: 'CMS Engine',
  woocommerce: 'E-Commerce',
  php: 'Server CMS',
  mysql: 'SQL Storage',
  headless: 'REST Feeds',
  speed: 'Web Vitals',
}

const TECH_PROOF_MAP = {
  react: 'Powers Checkpoint AI admin & PNP-CCACGI',
  nextjs: "Runs Norberto's Pickle Kitchen & KABAN Treasury",
  typescript: "Strict end-to-end types across Norberto's, KABAN & PNP-CCACGI",
  tailwind: 'Design system styling across shipped web platforms',
  javascript: 'Interactive web apps, canvas engines & browser tooling',
  vite: 'Sub-second bundling for production SPAs & this portfolio',
  html: 'Semantic, accessible markup & responsive web foundations',
  flutter: 'Cross-platform mobile apps for Liêm Barber Shop & CloudZone POS',
  expo: 'Checkpoint AI mobile gate scanner over LAN Wi-Fi',
  node: 'APIs, real-time sync workers & server tooling',
  express: 'REST services & custom backend middleware pipelines',
  python: 'Checkpoint AI face recognition & local vision server',
  fastapi: 'Low-latency inference & microservice APIs',
  flask: 'Lightweight Python web endpoints & rapid prototypes',
  graphql: 'Typed relational query layers & unified client APIs',
  websocket: 'Live bidirectional telemetry & real-time events',
  auth: 'Custom 3-factor auth & RBAC in KABAN Treasury',
  postgres: 'Transactional schemas & zero-overlap guards in Liêm & KABAN',
  supabase: "Database, auth & RLS across Norberto's, KABAN & Liêm",
  firebase: 'Real-time Firestore sync in PNP-CCACGI & CloudZone POS',
  sqlite: 'Sub-millisecond offline checkout engine in CloudZone POS',
  redis: 'Fast ephemeral caching, queues & session state',
  prisma: 'Type-safe ORM migrations & relational modeling',
  docker: 'Reproducible deployments & containerized AI workers',
  vercel: 'Edge CDN hosting for KABAN Treasury & PNP-CCACGI',
  cloudflare: "Edge delivery & caching for Norberto's Pickle Kitchen",
  github: 'Version control, CI checks & release workflows',
  claude: 'Agentic coding workflows & structured AI features',
  openai: 'LLM automation, summarization & assistant pipelines',
  gemini: 'Dual-persona booking concierge in Liêm Barber Shop',
  opencv: 'Frame capture & liveness preprocessing in Checkpoint AI',
  biometrics: 'ArcFace + FAISS (<25ms, 98.4% accuracy) in Checkpoint AI',
  rag: 'Grounded retrieval & validation guardrails for production AI',
  wordpress: 'Custom CMS builds & maintainable client publishing',
  woocommerce: 'Checkout flows, catalog tuning & store integrations',
  php: 'Custom themes, plugins & server-side CMS logic',
  mysql: 'Relational storage for CMS & legacy web platforms',
  headless: 'Decoupled REST backends feeding fast modern frontends',
  speed: 'Core Web Vitals tuning, bundle splitting & caching',
}

export default function TechRadar() {
  const [activeTab, setActiveTab] = useState('Core')
  const [hoveredIdx, setHoveredIdx] = useState(null)
  const [selectedIdx, setSelectedIdx] = useState(null)
  const [reducedMotion, setReducedMotion] = useState(false)

  const tablistRef = useRef(null)
  const indicatorRef = useRef(null)
  const tabRefs = useRef([])
  const itemRefs = useRef([])
  const iconRefs = useRef([])
  const hasMeasuredTabRef = useRef(false)
  const lastHoveredRef = useRef(null)

  const tabs = useMemo(() => ['Core', ...techCategories.map((cat) => cat.name)], [])
  const isCore = activeTab === 'Core'
  const matchedCategory = techCategories.find((cat) => cat.name === activeTab)
  const items = isCore ? CORE_TECH_ITEMS : (matchedCategory?.items ?? CORE_TECH_ITEMS)
  const activeLabel = DISPLAY_TAB_MAP[activeTab] ?? activeTab

  const activeProofIdx = hoveredIdx ?? selectedIdx
  const activeProofItem = activeProofIdx !== null ? items[activeProofIdx] : null

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const syncMotion = () => setReducedMotion(mqMotion.matches)
    syncMotion()
    mqMotion.addEventListener?.('change', syncMotion)
    return () => {
      mqMotion.removeEventListener?.('change', syncMotion)
    }
  }, [])

  // Cleanup any active GSAP tweens on unmount
  useEffect(() => {
    const itemsArr = itemRefs.current
    const iconsArr = iconRefs.current
    return () => {
      itemsArr.forEach((el) => el && gsap.killTweensOf(el))
      iconsArr.forEach((el) => el && gsap.killTweensOf(el))
    }
  }, [])

  // Slide active monochrome segmented capsule (works cleanly on both 3x2 mobile grid & sm+ row)
  const syncTabIndicator = useCallback(
    (immediate = false) => {
      const indicatorEl = indicatorRef.current
      const activeIdx = tabs.indexOf(activeTab)
      const activeBtn = tabRefs.current[activeIdx]
      if (!indicatorEl || !activeBtn) return

      const target = {
        x: activeBtn.offsetLeft,
        y: activeBtn.offsetTop,
        width: activeBtn.offsetWidth,
        height: activeBtn.offsetHeight,
      }

      if (immediate || !hasMeasuredTabRef.current || reducedMotion) {
        gsap.set(indicatorEl, target)
        hasMeasuredTabRef.current = true
        return
      }

      gsap.to(indicatorEl, {
        ...target,
        duration: 0.42,
        ease: 'expo.out',
        force3D: true,
        overwrite: 'auto',
      })
    },
    [activeTab, tabs, reducedMotion]
  )

  useEffect(() => {
    syncTabIndicator(false)
  }, [syncTabIndicator])

  useEffect(() => {
    const el = tablistRef.current
    if (!el) return undefined

    const handleResize = () => syncTabIndicator(true)
    window.addEventListener('resize', handleResize)

    let ro
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(handleResize)
      ro.observe(el)
    }

    return () => {
      window.removeEventListener('resize', handleResize)
      ro?.disconnect()
    }
  }, [syncTabIndicator])

  // Bouncy spring stagger inside the unified glass tray whenever tab switches
  useEffect(() => {
    const targets = items.map((_, idx) => itemRefs.current[idx]).filter(Boolean)
    if (!targets.length) return

    if (reducedMotion) {
      gsap.set(targets, { clearProps: 'opacity,transform' })
      return
    }

    gsap.fromTo(
      targets,
      { y: 14, opacity: 0, scale: 0.88 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.46,
        stagger: 0.024,
        ease: 'back.out(1.55)',
        force3D: true,
        overwrite: 'auto',
      }
    )
  }, [activeTab, items, reducedMotion])

  const handleSelectTab = (tabName) => {
    if (tabName === activeTab) return
    sounds.play('tick')
    setHoveredIdx(null)
    setSelectedIdx(null)
    lastHoveredRef.current = null
    setActiveTab(tabName)
  }

  const handleToolEnter = (idx) => {
    setHoveredIdx(idx)
    if (lastHoveredRef.current !== idx) {
      lastHoveredRef.current = idx
      sounds.play('hover')
    }
    const iconEl = iconRefs.current[idx]
    if (iconEl && !reducedMotion) {
      gsap.to(iconEl, {
        scale: 1.16,
        y: -3,
        duration: 0.42,
        ease: 'elastic.out(1, 0.52)',
        force3D: true,
        overwrite: 'auto',
      })
    }
  }

  const handleToolLeave = (idx) => {
    setHoveredIdx((prev) => (prev === idx ? null : prev))
    const iconEl = iconRefs.current[idx]
    if (iconEl && !reducedMotion) {
      gsap.to(iconEl, {
        scale: 1,
        y: 0,
        duration: 0.3,
        ease: 'power3.out',
        force3D: true,
        overwrite: 'auto',
      })
    }
  }

  return (
    <section id="stack" className="py-16 sm:py-24">
      {/* ── Clean Minimal Header ── */}
      <div className="mb-8 max-w-xl sm:mb-10">
        <span className="apple-eyebrow block">tech stack</span>
        <h2 className="apple-h2 mt-1.5">
          <ScrollTypeText text="tools of the craft." />
        </h2>
        <p className="mt-2.5 text-[15px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
          Battle-tested languages, frameworks, and AI systems I ship into production daily.
        </p>
      </div>

      {/* ── GSAP Sliding Apple Segmented Control ── */}
      <div className="mb-7 flex sm:mb-8">
        <div
          ref={tablistRef}
          role="tablist"
          aria-label="Technology stack categories"
          className="apple-segmented relative grid w-full grid-cols-3 gap-1 rounded-[18px] p-1 sm:inline-flex sm:w-auto sm:flex-nowrap sm:items-center sm:rounded-full"
        >
          <span
            ref={indicatorRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 z-0 rounded-[14px] bg-[#1d1d1f] shadow-xs sm:rounded-full dark:bg-white"
          />

          {tabs.map((tabName, idx) => {
            const isActive = activeTab === tabName
            return (
              <button
                key={tabName}
                ref={(el) => {
                  tabRefs.current[idx] = el
                }}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectTab(tabName)}
                className={`relative z-10 flex w-full cursor-pointer items-center justify-center rounded-[14px] px-1.5 py-1.5 text-center text-[11.5px] font-medium whitespace-nowrap transition-colors duration-200 select-none sm:w-auto sm:shrink-0 sm:rounded-full sm:px-3.5 sm:text-[13px] ${
                  isActive
                    ? 'text-white dark:text-[#09090b]'
                    : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f7]'
                }`}
              >
                {DISPLAY_TAB_MAP[tabName] ?? tabName}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Single Unified VisionOS Liquid Glass Tray ── */}
      <div className="relative">
        {/* Soft Neutral Monochrome Ambient Frost Sheen (zero neon/purple) */}
        <div aria-hidden="true" className="pointer-events-none absolute -inset-4 -z-10">
          <div className="absolute top-2 left-10 h-44 w-56 rounded-full bg-black/[0.045] blur-3xl dark:bg-white/[0.075]" />
          <div className="absolute right-8 bottom-2 h-48 w-64 rounded-full bg-slate-900/[0.04] blur-3xl dark:bg-white/[0.05]" />
        </div>

        <div
          role="tabpanel"
          aria-label={activeLabel}
          onMouseLeave={() => {
            setHoveredIdx(null)
            lastHoveredRef.current = null
          }}
          className="apple-liquid-card relative overflow-hidden rounded-[28px] p-5 sm:p-7 lg:p-8 before:pointer-events-none before:absolute before:inset-x-8 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-white before:to-transparent dark:before:via-white/30"
        >
          {/* Subtle Curved Top-Left Glass Sheen */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[radial-gradient(110%_70%_at_10%_0%,rgba(255,255,255,0.62)_0%,rgba(255,255,255,0.08)_40%,transparent_72%)] dark:bg-[radial-gradient(110%_70%_at_10%_0%,rgba(255,255,255,0.12)_0%,rgba(255,255,255,0.02)_42%,transparent_72%)]"
          />

          {/* Borderless Inner Tool Grid (zero inner rectangular box soup) */}
          <div className="relative z-10 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
            {items.map((item, idx) => {
              const isSelected = selectedIdx === idx
              const roleLabel = TECH_ROLE_MAP[item.iconId] || 'Production Tool'

              return (
                <button
                  key={`${activeTab}-${item.name}`}
                  ref={(el) => {
                    itemRefs.current[idx] = el
                  }}
                  type="button"
                  aria-pressed={isSelected}
                  onMouseEnter={() => handleToolEnter(idx)}
                  onMouseLeave={() => handleToolLeave(idx)}
                  onFocus={() => handleToolEnter(idx)}
                  onBlur={() => handleToolLeave(idx)}
                  onClick={() => {
                    sounds.play('tick')
                    setSelectedIdx((prev) => (prev === idx ? null : idx))
                  }}
                  className={`flex cursor-pointer items-center gap-3 rounded-[18px] p-2.5 text-left transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 sm:p-3 dark:focus-visible:ring-white/25 ${
                    isSelected
                      ? 'bg-black/[0.045] dark:bg-white/[0.075]'
                      : 'hover:bg-black/[0.035] dark:hover:bg-white/[0.055]'
                  }`}
                >
                  <span
                    ref={(el) => {
                      iconRefs.current[idx] = el
                    }}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] bg-white/95 shadow-[inset_0_1px_0_#fff,0_4px_12px_-4px_rgba(0,0,0,0.12)] ring-1 ring-black/[0.06] will-change-transform sm:h-11 sm:w-11 sm:rounded-[13px] dark:bg-white/[0.1] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] dark:ring-white/[0.15]"
                  >
                    <TechBrandIcon iconId={item.iconId} className="h-5 w-5 sm:h-[22px] sm:w-[22px]" />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-semibold leading-tight tracking-[-0.015em] text-[#1d1d1f] sm:text-[14px] dark:text-[#f5f5f7]">
                      {item.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[11.5px] leading-tight text-[#6e6e73] dark:text-[#a1a1a6]">
                      {roleLabel}
                    </span>
                  </span>
                </button>
              )
            })}
          </div>

          {/* Integrated Proof Footer Strip */}
          <div className="relative z-10 mt-6 flex min-h-[24px] items-center justify-between gap-4 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
            {activeProofItem ? (
              <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] leading-[1.45]">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#34c759]" aria-hidden="true" />
                <span className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                  {activeProofItem.name}
                </span>
                <span className="text-[#86868b]" aria-hidden="true">
                  —
                </span>
                <span className="text-[#6e6e73] dark:text-[#a1a1a6]">
                  {TECH_PROOF_MAP[activeProofItem.iconId] || 'Production web, mobile & AI engineering'}
                </span>
              </p>
            ) : (
              <p className="text-[12.5px] text-[#86868b] dark:text-[#71717a]">
                <span className="hidden md:inline">Hover any tool to see where it ships in production</span>
                <span className="md:hidden">Tap any tool to see where it ships in production</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
