import { useEffect, useRef, useState } from 'react'
import { profile, projects } from '../portfolioData'
import { SOUND_PROFILES, sounds } from '../utils/audio'
import { isImageLoaded, markImageLoaded, preloadBatch, preloadImage } from '../utils/imageCache'
import SpotlightCard from './SpotlightCard'
import TechBrandIcon from './TechBrandIcon'

const EMPTY_IMAGES = []

function matchToolIconId(toolName) {
  const lower = String(toolName || '').toLowerCase()
  if (lower.includes('next.js')) return 'nextjs'
  if (lower.includes('react native') || lower.includes('expo')) return 'expo'
  if (lower.includes('react')) return 'react'
  if (lower.includes('typescript')) return 'typescript'
  if (lower.includes('tailwind')) return 'tailwind'
  if (lower.includes('supabase')) return 'supabase'
  if (lower.includes('postgresql') || lower.includes('postgres') || lower.includes('gist')) return 'postgres'
  if (lower.includes('cloudflare')) return 'cloudflare'
  if (lower.includes('vercel')) return 'vercel'
  if (lower.includes('firestore') || lower.includes('firebase')) return 'firebase'
  if (lower.includes('flutter')) return 'flutter'
  if (lower.includes('sqlite')) return 'sqlite'
  if (lower.includes('python')) return 'python'
  if (lower.includes('flask')) return 'flask'
  if (lower.includes('opencv')) return 'opencv'
  if (lower.includes('gemini')) return 'gemini'
  if (lower.includes('arcface') || lower.includes('faiss') || lower.includes('anti-spoofing')) return 'biometrics'
  if (lower.includes('3-factor') || lower.includes('hmac') || lower.includes('rbac') || lower.includes('oauth') || lower.includes('cryptography') || lower.includes('auth')) return 'auth'
  if (lower.includes('rls') || lower.includes('advisory-lock') || lower.includes('security')) return 'rag'
  if (lower.includes('vite')) return 'vite'
  if (lower.includes('deno')) return 'headless'
  return null
}

function getHostname(url) {
  try {
    return new URL(url).hostname
  } catch {
    return 'Live app'
  }
}

export default function ProjectDetailPage({
  slug,
  onBackHome,
  onSelectProject,
  theme,
  onSetTheme,
  themeCooldown = false,
  soundEnabled,
  onToggleSound,
}) {
  const [selectedScreenIdx, setSelectedScreenIdx] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [loadedUrls, setLoadedUrls] = useState(() => ({}))
  const [linkCopied, setLinkCopied] = useState(false)
  const [activeProfile, setActiveProfile] = useState(() => sounds.profile)
  const thumbRefs = useRef([])

  const projectIndex = projects.findIndex((p) => p.slug === slug || p.id === slug)
  const project = projectIndex >= 0 ? projects[projectIndex] : null

  const isKaban = project?.id === 'kaban'
  const isNorbertos = project?.id === 'norbertos'
  const isPnp = project?.id === 'pnp-ccacgi'
  const isCloudzone = project?.id === 'cloudzone-pos'
  const isCheckpoint = project?.id === 'checkpoint'
  const isLiem = project?.id === 'liem-barbershop'

  const screenshots = project?.images || EMPTY_IMAGES
  const activeScreenshot = screenshots[selectedScreenIdx] || screenshots[0]

  const isActiveLoaded = Boolean(
    activeScreenshot?.src && (isImageLoaded(activeScreenshot.src) || loadedUrls[activeScreenshot.src])
  )

  const prevProject =
    projectIndex >= 0 ? projects[(projectIndex - 1 + projects.length) % projects.length] : null
  const nextProject =
    projectIndex >= 0 ? projects[(projectIndex + 1) % projects.length] : null

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches)

  const toggleThemeMode = (e) => {
    if (themeCooldown) return
    onSetTheme?.(isDark ? 'light' : 'dark', e)
  }

  const handleCycleSoundProfile = () => {
    if (!soundEnabled) {
      onToggleSound?.()
      return
    }
    const currentIdx = SOUND_PROFILES.findIndex((p) => p.id === activeProfile)
    if (currentIdx === SOUND_PROFILES.length - 1) {
      onToggleSound?.()
    } else {
      const nextProfile = SOUND_PROFILES[currentIdx + 1].id
      sounds.setProfile(nextProfile)
      setActiveProfile(nextProfile)
    }
  }

  const currentSoundProfile =
    SOUND_PROFILES.find((p) => p.id === activeProfile) || SOUND_PROFILES[0]

  const handleImageLoad = (src) => {
    if (!src) return
    markImageLoaded(src)
    setLoadedUrls((prev) => (prev[src] ? prev : { ...prev, [src]: true }))
  }

  const handlePrevImg = () => {
    sounds.play('tick')
    setSelectedScreenIdx((prev) => (prev > 0 ? prev - 1 : screenshots.length - 1))
  }

  const handleNextImg = () => {
    sounds.play('tick')
    setSelectedScreenIdx((prev) => (prev < screenshots.length - 1 ? prev + 1 : 0))
  }

  const handleCopyShareLink = () => {
    try {
      if (navigator.clipboard && typeof window !== 'undefined') {
        navigator.clipboard.writeText(window.location.href)
      }
    } catch {}
    sounds.play('success')
    setLinkCopied(true)
    setTimeout(() => setLinkCopied(false), 2000)
  }

  // Sliding-window prefetch across neighbors
  useEffect(() => {
    const len = screenshots.length
    if (!len) return
    const prevIdx = (selectedScreenIdx - 1 + len) % len
    const nextIdx = (selectedScreenIdx + 1) % len
    const next2Idx = (selectedScreenIdx + 2) % len
    preloadBatch([
      screenshots[selectedScreenIdx]?.src,
      screenshots[nextIdx]?.src,
      screenshots[prevIdx]?.src,
      screenshots[next2Idx]?.src,
    ])
  }, [selectedScreenIdx, screenshots])

  // Keep active thumbnail centered
  useEffect(() => {
    const el = thumbRefs.current[selectedScreenIdx]
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    }
  }, [selectedScreenIdx])

  // Keyboard gallery & lightbox navigation
  useEffect(() => {
    if (!project) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (lightboxOpen) setLightboxOpen(false)
      } else if (e.key === 'ArrowLeft' && screenshots.length > 0) {
        sounds.play('tick')
        setSelectedScreenIdx((prev) => (prev > 0 ? prev - 1 : screenshots.length - 1))
      } else if (e.key === 'ArrowRight' && screenshots.length > 0) {
        sounds.play('tick')
        setSelectedScreenIdx((prev) => (prev < screenshots.length - 1 ? prev + 1 : 0))
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [project, screenshots.length, lightboxOpen])

  const len = screenshots.length
  const prevIdx = len > 1 ? (selectedScreenIdx - 1 + len) % len : -1
  const nextIdx = len > 1 ? (selectedScreenIdx + 1) % len : -1
  const visibleIndices = Array.from(
    new Set([prevIdx, selectedScreenIdx, nextIdx].filter((i) => i >= 0 && i < len))
  )

  return (
    <div className="min-h-screen">
      {/* ── Sticky Liquid Glass Top Bar (Synced with Main Portfolio Navigation) ── */}
      <header className="sticky top-3.5 z-40 px-4 sm:px-6">
        <div className="apple-glass-bar mx-auto flex h-13 max-w-[66rem] items-center justify-between gap-3 rounded-full px-4 sm:px-5">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="/#projects"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return
                e.preventDefault()
                sounds.play('tick')
                onBackHome('#projects')
              }}
              className="apple-glass-well inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-[12px] font-medium text-[#1d1d1f] transition-colors hover:bg-black/[0.06] dark:text-[#f5f5f7] dark:hover:bg-white/[0.12]"
            >
              <span aria-hidden="true">←</span>
              <span>back to work</span>
            </a>

            <a
              href="/"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return
                e.preventDefault()
                sounds.play('tick')
                onBackHome('')
              }}
              className="hidden sm:inline-flex text-[15px] font-semibold tracking-[-0.025em] text-[#1d1d1f] transition-opacity hover:opacity-75 dark:text-[#f5f5f7]"
            >
              {profile.brand}
            </a>
          </div>

          {project && (
            <div className="hidden md:flex items-center gap-1.5 text-[12px] font-medium text-[#6e6e73] truncate dark:text-[#a1a1aa]">
              <span>projects</span>
              <span className="opacity-50">/</span>
              <span className="truncate font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                {project.slug}
              </span>
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {project?.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => sounds.play('tick')}
                className="apple-glass-well hidden sm:inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-medium text-[#1d1d1f] transition-colors hover:bg-black/[0.06] dark:text-[#f5f5f7] dark:hover:bg-white/[0.12]"
              >
                <span>Live ↗</span>
              </a>
            )}

            {/* Tactile Light/Dark Switch */}
            <button
              type="button"
              onClick={toggleThemeMode}
              disabled={themeCooldown}
              className="relative flex h-6.5 w-11.5 cursor-pointer items-center rounded-full border border-black/[0.1] bg-black/[0.06] p-0.5 transition-colors hover:border-black/[0.18] active:scale-95 dark:border-white/[0.15] dark:bg-white/[0.12] dark:hover:border-white/[0.25]"
              title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
              aria-label="Toggle Theme Mode"
            >
              <span
                className={`flex h-5 w-5 transform items-center justify-center rounded-full shadow-xs transition-transform duration-200 ease-out ${
                  isDark
                    ? 'translate-x-5 bg-[#f5f5f7] text-[#1d1d1f]'
                    : 'translate-x-0 bg-white text-[#1d1d1f]'
                }`}
              >
                {isDark ? (
                  <svg viewBox="0 0 24 24" fill="none" className="h-2.5 w-2.5">
                    <path d="M20 13.6A8 8 0 1 1 10.4 4a6.2 6.2 0 0 0 9.6 9.6z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" className="h-2.5 w-2.5">
                    <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="2" />
                    <path d="M12 2v1.5M12 20.5V22M2 12h1.5M20.5 12H22M4.9 4.9l1 1M18.1 18.1l1 1M19.1 4.9l-1 1M5.9 18.1l-1 1" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                )}
              </span>
            </button>

            {/* Clean Icon-Only Audio Toggle */}
            <button
              type="button"
              onClick={handleCycleSoundProfile}
              className={`apple-glass-well hidden h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-all hover:bg-black/[0.06] active:scale-95 md:inline-flex dark:hover:bg-white/[0.12] ${
                soundEnabled ? 'text-[#1d1d1f] dark:text-[#f5f5f7]' : 'text-[#86868b] dark:text-[#6e6e73]'
              }`}
              title={`Audio: ${soundEnabled ? currentSoundProfile.name : 'Muted'} (Click to cycle)`}
              aria-label={`Audio: ${soundEnabled ? currentSoundProfile.name : 'Muted'}`}
            >
              {soundEnabled ? (
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                  <path d="M5 10v4h3l4 3V7L8 10H5zM16 9a4 4 0 010 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                  <path d="M5 10v4h3l4 3V7L8 10H5zM16 10l5 5M21 10l-5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* ── Page Container ── */}
      <main className="main-container relative z-10 py-10 sm:py-16">
        {!project ? (
          <SpotlightCard className="mx-auto max-w-xl p-8 text-center">
            <span className="apple-eyebrow block">404 · project not found</span>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#1d1d1f] dark:text-[#f5f5f7]">
              case study unavailable
            </h1>
            <p className="mt-2 text-[14.5px] text-[#6e6e73] dark:text-[#a1a1aa]">
              No project matched &ldquo;{slug}&rdquo;. Return to selected work to browse active systems.
            </p>
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={() => {
                  sounds.play('tick')
                  onBackHome('#projects')
                }}
                className="apple-pill-primary cursor-pointer px-5 py-2.5 text-[13.5px]"
              >
                ← back to portfolio
              </button>
            </div>
          </SpotlightCard>
        ) : (
          <article className="space-y-8 sm:space-y-10">
            {/* ── Hero & Key Proof Metrics ── */}
            <section className="space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="apple-eyebrow">
                  Case Study · <span className="tabular-nums">{project.year}</span> · {project.category}
                </span>
                {project.badge && (
                  <span className="apple-glass-well inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#34c759]" aria-hidden="true" />
                    <span>{project.badge}</span>
                  </span>
                )}
              </div>

              <h1 className="max-w-4xl text-[clamp(2rem,4.6vw,3.4rem)] font-semibold leading-[1.06] tracking-[-0.038em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                {project.name}
              </h1>

              <p className="max-w-3xl text-[clamp(1.02rem,1.4vw,1.18rem)] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1aa]">
                {project.tagline}
              </p>

              {/* CTA Strip */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => sounds.play('press')}
                    className="apple-pill-primary inline-flex items-center gap-2 px-5 py-2.5 text-[13.5px]"
                  >
                    <span>Live App ({getHostname(project.liveUrl)}) ↗</span>
                  </a>
                )}

                {project.githubUrl ? (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => sounds.play('tick')}
                    className="apple-pill-secondary inline-flex items-center gap-1.5 px-4.5 py-2.5 text-[13.5px]"
                  >
                    <span>GitHub ↗</span>
                  </a>
                ) : (
                  <span className="apple-glass-well inline-flex items-center rounded-full px-4 py-2.5 text-[13px] font-medium text-[#6e6e73] dark:text-[#a1a1aa]">
                    Private Client Codebase
                  </span>
                )}

                <button
                  type="button"
                  onClick={handleCopyShareLink}
                  className="apple-pill-secondary inline-flex cursor-pointer items-center gap-1.5 px-4.5 py-2.5 text-[13.5px]"
                >
                  <span>{linkCopied ? 'copied link ✓' : 'copy link'}</span>
                </button>
              </div>

              {/* 4-Column Bento Metrics Strip */}
              {project.stats?.length > 0 && (
                <div className="grid grid-cols-2 gap-3.5 pt-2 sm:grid-cols-4">
                  {project.stats.map((stat) => (
                    <div key={stat.label} className="apple-glass-well rounded-[20px] p-4 sm:p-5">
                      <div className="text-[11.5px] font-medium text-[#6e6e73] dark:text-[#a1a1aa]">
                        {stat.label}
                      </div>
                      <div className="mt-1.5 text-[15px] sm:text-[16px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {stat.value}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* ── Cinema Screenshot Gallery ── */}
            {screenshots.length > 0 && activeScreenshot && (
              <SpotlightCard className="p-5 sm:p-7">
                <div className="space-y-4">
                  <div className="relative group overflow-hidden rounded-[22px] border border-black/[0.06] bg-[#0a0a0c] h-[320px] sm:h-[480px] md:h-[540px] flex items-center justify-center dark:border-white/[0.08]">
                    <img
                      src={activeScreenshot.src}
                      alt=""
                      aria-hidden="true"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover blur-2xl opacity-15 scale-110 pointer-events-none transition-opacity duration-500"
                    />

                    {!isActiveLoaded && (
                      <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
                        <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/20 border-t-white/80" />
                      </div>
                    )}

                    {visibleIndices.map((idx) => {
                      const scr = screenshots[idx]
                      const isActive = selectedScreenIdx === idx
                      return (
                        <div
                          key={scr.id}
                          className={`absolute inset-0 flex items-center justify-center p-2.5 sm:p-4 transition-opacity duration-300 ease-in-out ${
                            isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                          }`}
                        >
                          <img
                            src={scr.src}
                            alt={scr.title}
                            decoding="async"
                            fetchPriority={isActive ? 'high' : 'low'}
                            onLoad={() => handleImageLoad(scr.src)}
                            className="relative z-10 max-h-full max-w-full h-auto w-auto object-contain cursor-zoom-in rounded-xl shadow-lg"
                            onClick={() => setLightboxOpen(true)}
                          />
                        </div>
                      )
                    })}

                    <button
                      type="button"
                      onClick={handlePrevImg}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 rounded-full bg-black/65 backdrop-blur-md hover:bg-black/85 p-2.5 text-white border border-white/15 shadow-lg cursor-pointer transition-all hover:scale-105 active:scale-95 z-20 flex items-center justify-center"
                      title="Previous screenshot (←)"
                      aria-label="Previous screenshot"
                    >
                      <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none">
                        <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>

                    <button
                      type="button"
                      onClick={handleNextImg}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-full bg-black/65 backdrop-blur-md hover:bg-black/85 p-2.5 text-white border border-white/15 shadow-lg cursor-pointer transition-all hover:scale-105 active:scale-95 z-20 flex items-center justify-center"
                      title="Next screenshot (→)"
                      aria-label="Next screenshot"
                    >
                      <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none">
                        <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </button>
                  </div>

                  {/* Caption + Controls */}
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="apple-glass-well rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold text-[#111114] tabular-nums dark:text-[#f5f5f7]">
                          {String(selectedScreenIdx + 1).padStart(2, '0')} / {screenshots.length}
                        </span>
                        {activeScreenshot.category && (
                          <span className="apple-glass-chip rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[#515158] dark:text-[#a1a1aa]">
                            {activeScreenshot.category}
                          </span>
                        )}
                        <span className="text-[13.5px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                          {activeScreenshot.title}
                        </span>
                      </div>
                      {activeScreenshot.desc && (
                        <p className="text-[13px] leading-[1.5] text-[#6e6e73] dark:text-[#a1a1aa]">
                          {activeScreenshot.desc}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handlePrevImg}
                        className="apple-pill-secondary px-3 py-1.5 text-[12px] cursor-pointer"
                        title="Previous screenshot"
                      >
                        ← Prev
                      </button>
                      <button
                        type="button"
                        onClick={handleNextImg}
                        className="apple-pill-primary px-3.5 py-1.5 text-[12px] cursor-pointer"
                        title="Next screenshot"
                      >
                        Next →
                      </button>
                      <button
                        type="button"
                        onClick={() => setLightboxOpen(true)}
                        className="apple-glass-well rounded-full px-3 py-1.5 text-[12px] font-medium text-[#515158] hover:text-[#111114] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f7] cursor-pointer"
                        title="Zoom full screen"
                      >
                        Zoom ⤢
                      </button>
                    </div>
                  </div>

                  {/* Thumbnail Strip */}
                  <div className="flex gap-2 overflow-x-auto py-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                    {screenshots.map((scr, idx) => (
                      <button
                        key={scr.id}
                        ref={(el) => {
                          thumbRefs.current[idx] = el
                        }}
                        type="button"
                        onMouseEnter={() => preloadImage(scr.src)}
                        onClick={() => {
                          sounds.play('tick')
                          setSelectedScreenIdx(idx)
                        }}
                        className={`relative h-12 w-20 shrink-0 overflow-hidden rounded-xl border transition-all cursor-pointer ${
                          selectedScreenIdx === idx
                            ? 'border-[#1d1d1f] ring-1 ring-[#1d1d1f] opacity-100 dark:border-white dark:ring-white'
                            : 'border-black/[0.08] opacity-45 hover:opacity-85 dark:border-white/[0.1]'
                        }`}
                        title={scr.title}
                      >
                        <img
                          src={scr.thumb || scr.src}
                          alt={scr.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover object-top"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            )}

            {/* ── Complete Editorial & Architecture Deep Dive (100% Verbatim Copy) ── */}
            <div className="space-y-6 text-[15px] leading-[1.65] text-[#515158] dark:text-[#a1a1aa]">
              <SpotlightCard className="p-6 sm:p-8">
                <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-[#111114] dark:text-[#f5f5f7]">
                  Overview
                </h2>
                <p className="mt-2">{project.overview}</p>
              </SpotlightCard>

              <SpotlightCard className="p-6 sm:p-8">
                <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-[#111114] dark:text-[#f5f5f7]">
                  Problem &amp; Solution
                </h2>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="apple-glass-well rounded-[20px] p-5">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#ff9f0a]" />
                      <span className="text-[13px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                        Pain Point
                      </span>
                    </div>
                    <p className="text-[13.5px] leading-[1.6] text-[#515158] dark:text-[#a1a1aa]">
                      {project.challenge}
                    </p>
                  </div>

                  <div className="apple-glass-well rounded-[20px] p-5">
                    <div className="mb-2 flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#34c759]" />
                      <span className="text-[13px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                        Engineered Solution
                      </span>
                    </div>
                    <p className="text-[13.5px] leading-[1.6] text-[#515158] dark:text-[#a1a1aa]">
                      {project.solution}
                    </p>
                  </div>
                </div>
              </SpotlightCard>

              {/* System Architecture Layers (when supplied) */}
              {project.architecture?.length > 0 && (
                <SpotlightCard className="p-6 sm:p-8">
                  <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                    System Architecture Layers
                  </h2>
                  <ul className="mt-3 space-y-2 text-[14px] list-disc pl-5">
                    {project.architecture.map((layer, idx) => (
                      <li key={idx}>{layer}</li>
                    ))}
                  </ul>
                </SpotlightCard>
              )}

              {/* KABAN Specific */}
              {isKaban && (
                <SpotlightCard className="space-y-6 p-6 sm:p-8">
                  <div>
                    <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      3-Factor Authentication Security
                    </h2>
                    <p className="mt-1.5 text-[14px]">
                      Custom-built without paid third-party auth services to eliminate SaaS costs for the student body:
                    </p>
                    <ul className="mt-3 space-y-2 text-[14px] list-disc pl-5">
                      <li>
                        <strong className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">Factor 1:</strong> Salted SHA-256 Web Crypto hashing (<code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">$kaban$v1$</code>) with Cloudflare Turnstile bot shielding.
                      </li>
                      <li>
                        <strong className="font-semibold text-[#111114] dark:text-[#f5f5f7]">Factor 2:</strong> 6-digit Gmail OTP via Supabase SMTP with a 120-second timer and 3-attempt lockout.
                      </li>
                      <li>
                        <strong className="font-semibold text-[#111114] dark:text-[#f5f5f7]">Factor 3:</strong> Master numeric Security PIN with a 24-hour automatic account freeze upon 3 consecutive failed attempts.
                      </li>
                    </ul>
                  </div>

                  <div className="border-t border-black/[0.06] pt-6 dark:border-white/[0.08]">
                    <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      Architecture &amp; Offline-First Sync
                    </h2>
                    <p className="mt-2 text-[14.5px]">
                      To prevent lost collections during campus Wi-Fi blackouts, KABAN employs a dual-layer sync model: Supabase PostgreSQL acts as cloud source of truth, backed by a LocalStorage offline queue and SWR cache layer. Realtime WebSocket channels instantly sync transactions across multiple concurrent treasurers.
                    </p>
                  </div>
                </SpotlightCard>
              )}

              {/* Norberto's Specific */}
              {isNorbertos && (
                <SpotlightCard className="space-y-6 p-6 sm:p-8">
                  <div>
                    <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      Dual-Portal Booking Engine &amp; Unified POS
                    </h2>
                    <p className="mt-2 text-[14.5px]">
                      Unifies a 1-tap installable customer PWA with an enterprise venue Admin OS across all 3 indoor and covered courts (7 AM–1 AM). Hourly booking slots dynamically compute daytime (₱150/hr) and peak (₱250/hr) pricing, promo code rules, Open Play queues, Academy coaching lessons, and Pro Shop equipment rentals/sales—reconciling online GCash and bank transfer proof screenshots alongside front-desk Walk-In POS transactions.
                    </p>
                  </div>

                  <div className="border-t border-black/[0.06] pt-6 dark:border-white/[0.08]">
                    <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      5-Role RBAC, Turnstile &amp; Security Telemetry
                    </h2>
                    <p className="mt-2 text-[14.5px]">
                      Customer logins pair Cloudflare Turnstile verification with instant Google OAuth, while staff back-office terminals enforce encrypted 12-hour sessions and strict 5-role permission boundaries (Owner, Manager, Staff, Cashier, Coach). Owners can remotely trigger staff PIN resets, monitor real-time visitor presence, receive high-priority security notifications on new-device IP sign-ins, and export consolidated Excel/PDF audit trails.
                    </p>
                  </div>
                </SpotlightCard>
              )}

              {/* PNP-CCACGI Specific */}
              {isPnp && (
                <SpotlightCard className="space-y-6 p-6 sm:p-8">
                  <div>
                    <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      Client-Side Optimization &amp; Field Resiliency
                    </h2>
                    <p className="mt-2 text-[14.5px]">
                      Volunteer member photos captured on mobile cameras (5MB–10MB) are automatically downsampled and compressed via HTML5 Canvas into ultra-compact ~30KB WebP files directly in-browser. This achieves a <strong className="font-semibold text-[#111114] dark:text-[#f5f5f7]">99.6% reduction in storage and bandwidth</strong>, allowing over 25,000 active member profiles to operate within free-tier cloud limits.
                    </p>
                    <p className="mt-2.5 text-[14px]">
                      During remote provincial radio nets, IndexedDB persistent offline caching buffers all roll call attendance writes locally, auto-synchronizing to Google Cloud Firestore the moment cellular data is restored.
                    </p>
                  </div>

                  <div className="border-t border-black/[0.06] pt-6 dark:border-white/[0.08]">
                    <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      3-Stage Escalation &amp; Checkpoint Verification
                    </h2>
                    <p className="mt-2 text-[14.5px]">
                      To ensure only authorized volunteers display organizational vehicle decals at PNP checkpoints, the system enforces a strict 3-stage warning workflow (1st Warning Inactivity → 2nd Impending Removal → 3rd Revocation &amp; Flagging). The system generates official dispatch memorandums formatted with dual organizational crests and dual command signatories (Secretariat &amp; Commander) ready for official print archiving.
                    </p>
                  </div>
                </SpotlightCard>
              )}

              {/* CloudZone POS Specific */}
              {isCloudzone && (
                <SpotlightCard className="space-y-6 p-6 sm:p-8">
                  <div>
                    <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      Bidirectional Stream Sync &amp; SQLite Queue
                    </h2>
                    <p className="mt-2 text-[14.5px]">
                      Instead of polling or relying on a single cloud dependency, CloudZone uses persistent <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">snapshots()</code> listeners on every cashier device. When a cashier rings up a sale, local SQLite writes occur in <strong className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">&lt;1ms (zero-latency)</strong>. Mutations queue into an SQLite <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">sync_queue</code> table and drain to Firestore asynchronously. All other connected terminals receive the stream event and update their local databases in seconds.
                    </p>
                  </div>

                  <div className="border-t border-black/[0.06] pt-6 dark:border-white/[0.08]">
                    <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      FK-Safe Merging &amp; Remote Wipe Signal
                    </h2>
                    <p className="mt-2 text-[14.5px]">
                      To prevent silent SQLite foreign key constraint failures during cross-device document merges, the SyncEngine dynamically toggles <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">PRAGMA foreign_keys = OFF</code> during listener-driven upserts. Furthermore, the master admin console features an instant <strong className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">Remote Factory Reset Signal</strong>: writing a timestamp to Firestore triggers active cashier listeners to atomically wipe all local SQLite tables and fire an <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">onForceLogout</code> stream, instantly kicking unauthorized terminals back to login.
                    </p>
                  </div>
                </SpotlightCard>
              )}

              {/* Liêm Barber Shop Specific */}
              {isLiem && (
                <SpotlightCard className="space-y-6 p-6 sm:p-8">
                  <div>
                    <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      Dual-Persona Gemini AI &amp; Generative UI Booking
                    </h2>
                    <p className="mt-2 text-[14.5px]">
                      The server-only <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">ai-chat</code> Deno Edge Function dynamically adapts between two personas based on JWT role: <strong className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">Liem AI Concierge</strong> for customers (deterministic database quick answers, interactive Style &amp; Barber recommendation cards, and the Direct In-Chat Booking sheet calling <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">create_appointment</code>) and the <strong className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">Executive AI Assistant</strong> for Admin, Manager, and Cashier roles (Gemini function calling across live financial/booking <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">READ_TOOLS</code> plus gated inline <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">WRITE_TOOLS</code> confirmation cards). Server quotas are enforced atomically in Postgres via <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">pg_advisory_xact_lock</code> (10 req/min, 200 req/day), while <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">barber</code>/<code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">staff</code> accounts remain isolated with HTTP 403.
                    </p>
                  </div>

                  <div className="border-t border-black/[0.06] pt-6 dark:border-white/[0.08]">
                    <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      PostgreSQL GiST Zero Double-Booking &amp; 6-Role RBAC
                    </h2>
                    <p className="mt-2 text-[14.5px]">
                      Concurrency safety is enforced at the database layer via the <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">appointments_staff_no_overlap</code> GiST exclusion constraint (<code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">tstzrange</code>) alongside 10 tables, 5 security-definer RLS views, and 14+ RPCs mirroring 8 AM–6 PM 30-minute slot, 3-booking, and 90-day horizon caps. <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">AuthGate</code> routes 6 roles (<code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">customer</code>, <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">barber</code>, <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">staff</code>, <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">admin</code>, <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">manager</code>, <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">cashier</code>) across 3 portals, paired with <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">create-staff</code> and anonymized <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">delete-account</code> Edge Functions plus magic-byte Storage upload verification.
                    </p>
                  </div>
                </SpotlightCard>
              )}

              {/* Checkpoint Specific */}
              {isCheckpoint && (
                <SpotlightCard className="space-y-6 p-6 sm:p-8">
                  <div>
                    <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      5-Angle Biometric Enrollment &amp; FAISS Vector Search
                    </h2>
                    <p className="mt-2 text-[14.5px]">
                      To eliminate false negatives caused by head orientation and campus lighting, Checkpoint guides students through a <strong className="font-semibold text-[#111114] dark:text-[#f5f5f7]">5-Angle Biometric Capture sequence</strong> (Frontal, Left, Right, Up, Down). InsightFace (ArcFace buffalo_l) extracts 512-dimensional L2-normalized vector embeddings indexed directly into an in-memory FAISS database. Over direct local Wi-Fi, vector similarity matching executes in <strong className="font-semibold text-[#111114] dark:text-[#f5f5f7]">sub-millisecond latency</strong> with a verified 98.4% system accuracy rating.
                    </p>
                  </div>

                  <div className="border-t border-black/[0.06] pt-6 dark:border-white/[0.08]">
                    <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      CameraX Magnetic Spring Tracking &amp; Anti-Spoofing
                    </h2>
                    <p className="mt-2 text-[14.5px]">
                      The mobile terminal (React Native + Expo Go) runs a chained <code className="rounded-md bg-black/[0.05] px-1.5 py-0.5 font-mono text-[12px] text-[#1d1d1f] dark:bg-white/[0.09] dark:text-[#f5f5f7]">loopScan</code> with CameraX yielding ~7 FPS responsive throughput. Bounding boxes cling to moving students using <strong className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">critically damped spring physics (tension: 170, friction: 18)</strong> and deadband low-pass jitter filtering to prevent camera jitter. Silent-Face Anti-Spoofing blocks photo and video screen replays, while strict event windows lock the scanner when attendance cutoffs expire.
                    </p>
                  </div>
                </SpotlightCard>
              )}

              {/* Highlights + Stack Grid */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <SpotlightCard className="p-6 sm:p-8 lg:col-span-7">
                  <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                    Highlights
                  </h2>
                  <ul className="mt-3 space-y-2 text-[14px] list-disc pl-5">
                    {project.highlights.map((h, idx) => (
                      <li key={idx}>{h}</li>
                    ))}
                  </ul>
                </SpotlightCard>

                <SpotlightCard className="p-6 sm:p-8 lg:col-span-5">
                  <h2 className="text-[14px] font-semibold text-[#111114] dark:text-[#f5f5f7]">
                    Stack ({project.tools.length})
                  </h2>
                  <div className="mt-3.5 flex flex-wrap gap-2">
                    {project.tools.map((tool) => {
                      const iconId = matchToolIconId(tool)
                      return (
                        <span
                          key={tool}
                          className="apple-glass-well inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-medium text-[#111114] dark:text-[#f5f5f7]"
                        >
                          {iconId && <TechBrandIcon iconId={iconId} className="h-3.5 w-3.5 shrink-0" />}
                          <span>{tool}</span>
                        </span>
                      )
                    })}
                  </div>
                </SpotlightCard>
              </div>

              {/* Developer Credits */}
              <SpotlightCard className="p-6 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-4 text-[13.5px]">
                  <div>
                    <div className="font-semibold text-[#111114] dark:text-[#f5f5f7]">
                      {isKaban
                        ? 'Developers: Archie S. Boiser & Rico Alentijo'
                        : `Developer: ${project.developer || 'Archie S. Boiser'}`}
                    </div>
                    {project.organization && (
                      <span className="mt-1 block text-[12.5px] text-[#76767e] dark:text-[#a1a1aa]">
                        {project.organization}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-4 text-[13px] font-medium">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => sounds.play('tick')}
                        className="text-[#1d1d1f] underline decoration-black/25 underline-offset-4 hover:opacity-70 dark:text-[#f5f5f7] dark:decoration-white/30"
                      >
                        {getHostname(project.liveUrl)} ↗
                      </a>
                    )}
                    {project.githubUrl ? (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => sounds.play('tick')}
                        className="text-[#515158] hover:text-[#111114] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f7]"
                      >
                        GitHub ↗
                      </a>
                    ) : (
                      <span className="text-[#76767e] dark:text-[#71717a]">
                        Private Client Codebase
                      </span>
                    )}
                  </div>
                </div>
              </SpotlightCard>
            </div>

            {/* ── Previous / Next Project Switcher ── */}
            {prevProject && nextProject && (
              <section className="border-t border-black/[0.08] pt-8 dark:border-white/[0.1]">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <a
                    href={`/projects/${prevProject.slug}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return
                      e.preventDefault()
                      sounds.play('tick')
                      onSelectProject?.(prevProject.slug)
                    }}
                    className="block"
                  >
                    <SpotlightCard interactive className="p-5 sm:p-6">
                      <span className="apple-eyebrow block">← previous project</span>
                      <div className="mt-1.5 text-[16px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {prevProject.name}
                      </div>
                    </SpotlightCard>
                  </a>

                  <a
                    href={`/projects/${nextProject.slug}`}
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return
                      e.preventDefault()
                      sounds.play('tick')
                      onSelectProject?.(nextProject.slug)
                    }}
                    className="block text-left sm:text-right"
                  >
                    <SpotlightCard interactive className="p-5 sm:p-6">
                      <span className="apple-eyebrow block">next project →</span>
                      <div className="mt-1.5 text-[16px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                        {nextProject.name}
                      </div>
                    </SpotlightCard>
                  </a>
                </div>

                <div className="mt-6 flex justify-center">
                  <a
                    href="/#projects"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button === 1) return
                      e.preventDefault()
                      sounds.play('tick')
                      onBackHome('#projects')
                    }}
                    className="apple-pill-secondary inline-flex items-center gap-2 px-5 py-2.5 text-[13px]"
                  >
                    <span>← all projects</span>
                  </a>
                </div>
              </section>
            )}
          </article>
        )}
      </main>

      {/* Fullscreen Lightbox Zoom Modal */}
      {lightboxOpen && activeScreenshot && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 sm:p-8"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative max-h-full max-w-5xl w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-10 right-0 rounded-full bg-white/15 p-2 text-white hover:bg-white/30 cursor-pointer"
              title="Close fullscreen"
            >
              <svg className="h-5 w-5" viewBox="0 0 16 16" fill="none">
                <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handlePrevImg}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-3 text-white hover:bg-black border border-white/15 shadow-xl cursor-pointer"
              title="Previous image (←)"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
                <path d="M15 19l-7-7 7-7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <button
              type="button"
              onClick={handleNextImg}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-3 text-white hover:bg-black border border-white/15 shadow-xl cursor-pointer"
              title="Next image (→)"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
                <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            <img
              src={activeScreenshot.src}
              alt={activeScreenshot.title}
              decoding="async"
              className="max-h-[82vh] w-auto rounded-2xl object-contain shadow-2xl border border-white/10"
            />
            <div className="mt-3 text-center text-white text-[13px]">
              <span className="font-semibold">{activeScreenshot.title}</span> — <span className="text-white/70">{activeScreenshot.desc}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
