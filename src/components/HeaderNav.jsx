import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { profile } from '../portfolioData'
import { SOUND_PROFILES, sounds } from '../utils/audio'
import Magnetic from './Magnetic'

const NAV_LINKS = [
  { id: 'projects', label: 'work' },
  { id: 'stack', label: 'stack' },
  { id: 'architecture', label: 'systems' },
  { id: 'experience', label: 'experience' },
  { id: 'contact', label: 'contact' },
]

export default function HeaderNav({
  activeSection,
  onOpenArcade,
  onReplayIntro,
  theme,
  onSetTheme,
  themeCooldown = false,
  soundEnabled,
  onToggleSound,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeProfile, setActiveProfile] = useState(() => sounds.profile)
  const [isScrolled, setIsScrolled] = useState(false)

  const navRef = useRef(null)
  const indicatorRef = useRef(null)
  const linkRefs = useRef([])
  const hasVisiblePillRef = useRef(false)
  const progressBarRef = useRef(null)

  const navLinks = NAV_LINKS

  const syncIndicator = useCallback(
    (immediate = false) => {
      const indicator = indicatorRef.current
      if (!indicator) return

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const activeIdx = navLinks.findIndex((l) => l.id === activeSection)

      if (activeIdx === -1) {
        gsap.to(indicator, {
          opacity: 0,
          scale: 0.92,
          duration: immediate || reduced ? 0 : 0.22,
          ease: 'power2.out',
          overwrite: 'auto',
        })
        hasVisiblePillRef.current = false
        return
      }

      const btn = linkRefs.current[activeIdx]
      if (!btn) return

      const target = {
        x: btn.offsetLeft,
        y: btn.offsetTop,
        width: btn.offsetWidth,
        height: btn.offsetHeight,
      }

      if (immediate || reduced || !hasVisiblePillRef.current) {
        gsap.set(indicator, target)
        if (immediate || reduced) {
          gsap.set(indicator, { opacity: 1, scale: 1 })
        } else {
          gsap.fromTo(
            indicator,
            { opacity: 0, scale: 0.92 },
            {
              opacity: 1,
              scale: 1,
              duration: 0.26,
              ease: 'back.out(1.4)',
              force3D: true,
              overwrite: 'auto',
            }
          )
        }
        hasVisiblePillRef.current = true
        return
      }

      gsap.to(indicator, {
        ...target,
        opacity: 1,
        scale: 1,
        duration: 0.42,
        ease: 'expo.out',
        force3D: true,
        overwrite: 'auto',
      })
    },
    [activeSection, navLinks]
  )

  useEffect(() => {
    syncIndicator(false)
  }, [syncIndicator])

  useEffect(() => {
    const navEl = navRef.current
    const indicator = indicatorRef.current
    const handleResize = () => syncIndicator(true)
    window.addEventListener('resize', handleResize)

    let ro
    if (navEl && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(handleResize)
      ro.observe(navEl)
    }

    return () => {
      window.removeEventListener('resize', handleResize)
      ro?.disconnect()
      if (indicator) gsap.killTweensOf(indicator)
    }
  }, [syncIndicator])

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    let rafId = null

    const updateScroll = () => {
      rafId = null
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`
      }
      setIsScrolled(window.scrollY > 48)
    }

    const onScroll = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(updateScroll)
    }

    updateScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  const handleNavClick = (id) => {
    sounds.play('press')
    setMobileMenuOpen(false)
    const el = document.getElementById(id)
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches)

  const toggleThemeMode = (e) => {
    if (themeCooldown) return
    onSetTheme(isDark ? 'light' : 'dark', e)
  }

  const handleCycleSoundProfile = () => {
    if (!soundEnabled) {
      onToggleSound()
      return
    }
    const currentIdx = SOUND_PROFILES.findIndex((p) => p.id === activeProfile)
    if (currentIdx === SOUND_PROFILES.length - 1) {
      onToggleSound()
    } else {
      const nextIdx = currentIdx + 1
      const nextProfile = SOUND_PROFILES[nextIdx].id
      sounds.setProfile(nextProfile)
      setActiveProfile(nextProfile)
    }
  }

  const currentSoundProfile = SOUND_PROFILES.find((p) => p.id === activeProfile) || SOUND_PROFILES[0]

  return (
    <>
      {/* ── iOS 26 Floating Dynamic-Island Liquid Glass Navigation ── */}
      <header className="sticky top-3.5 z-40 px-4 sm:px-6">
        <div
          className={`apple-glass-bar relative mx-auto flex w-fit max-w-full items-center justify-center gap-3.5 overflow-hidden rounded-full px-4 transition-[height,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:gap-5 sm:px-5 md:gap-6 md:px-6 ${
            isScrolled
              ? 'h-11 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.16)] dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.88)]'
              : 'h-12.5'
          }`}
        >
          {/* Left: Clean Apple Wordmark (Scroll to top & replay intro) */}
          <button
            type="button"
            onClick={() => {
              sounds.play('tick')
              window.scrollTo({ top: 0, behavior: 'smooth' })
              onReplayIntro?.()
            }}
            className="flex cursor-pointer items-center text-[15.5px] font-semibold tracking-[-0.025em] text-[#1d1d1f] transition-opacity hover:opacity-75 dark:text-[#f5f5f7]"
            title="Replay intro sequence"
          >
            {profile.brand}
          </button>

          <span aria-hidden="true" className="h-4 w-px bg-black/[0.08] dark:bg-white/[0.12]" />

          {/* Center: Desktop Navigation Links with GSAP Sliding Active Capsule */}
          <nav
            ref={navRef}
            className="relative hidden items-center gap-1 md:flex"
            aria-label="Primary Navigation"
          >
            <span
              ref={indicatorRef}
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 rounded-full bg-[#1d1d1f] shadow-xs dark:bg-white"
              style={{ opacity: 0 }}
            />
            {navLinks.map((link, idx) => {
              const isActive = activeSection === link.id
              return (
                <a
                  key={link.id}
                  ref={(el) => {
                    linkRefs.current[idx] = el
                  }}
                  href={`#${link.id}`}
                  onClick={() => sounds.play('tick')}
                  className={`relative z-10 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'text-white dark:text-[#09090b]'
                      : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f7]'
                  }`}
                >
                  {link.label}
                </a>
              )
            })}
          </nav>

          {/* Right: Compact Liquid Glass Controls */}
          <span aria-hidden="true" className="hidden h-4 w-px bg-black/[0.08] md:block dark:bg-white/[0.12]" />

          <div className="flex items-center gap-2">
            {/* Play Arcade Trigger */}
            <Magnetic strength={0.26} maxOffset={4.5}>
              <button
                type="button"
                onClick={() => {
                  sounds.play('chime')
                  onOpenArcade?.()
                }}
                className="apple-glass-well inline-flex cursor-pointer items-center rounded-full px-3 py-1 text-[12px] font-medium text-[#1d1d1f] transition-colors hover:bg-black/[0.06] active:scale-95 dark:text-[#f5f5f7] dark:hover:bg-white/[0.12]"
                title="Play Cyber Air Hockey"
              >
                play
              </button>
            </Magnetic>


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

            {/* Clean Icon-Only Audio Toggle / Cycler (Desktop) */}
            <button
              type="button"
              onClick={handleCycleSoundProfile}
              className={`apple-glass-well hidden h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-all hover:bg-black/[0.06] active:scale-95 md:inline-flex dark:hover:bg-white/[0.12] ${
                soundEnabled
                  ? 'text-[#1d1d1f] dark:text-[#f5f5f7]'
                  : 'text-[#86868b] dark:text-[#6e6e73]'
              }`}
              title={`Audio: ${soundEnabled ? currentSoundProfile.name : 'Muted'} (Click to cycle profile or mute)`}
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

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              onClick={() => {
                sounds.play('toggle')
                setMobileMenuOpen(!mobileMenuOpen)
              }}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#1d1d1f] hover:bg-black/[0.05] md:hidden dark:text-[#f5f5f7] dark:hover:bg-white/[0.08]"
              aria-label="Toggle menu"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none">
                <path d="M4 8h16M4 16h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {/* Integrated Reading Progress Hairline */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 bottom-0 h-[1.5px] overflow-hidden rounded-full bg-black/[0.05] dark:bg-white/[0.08]"
          >
            <span
              ref={progressBarRef}
              className="block h-full w-full origin-left scale-x-0 rounded-full bg-[#1d1d1f]/45 dark:bg-white/55"
              style={{ willChange: 'transform' }}
            />
          </span>
        </div>
      </header>

      {/* ── Sleek Frosted Glass Sheet Mobile Navigation Drawer ── */}
      {mobileMenuOpen && (
        <div className="apple-glass-bar fixed inset-0 z-50 flex flex-col justify-between bg-white/94 p-6 md:hidden dark:bg-black/94">
          <div>
            <div className="flex items-center justify-between border-b border-black/[0.08] pb-4 dark:border-white/[0.11]">
              <span className="text-[17px] font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                {profile.brand}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="apple-glass-well cursor-pointer rounded-full p-2 text-[#1d1d1f] dark:text-[#f5f5f7]"
                aria-label="Close navigation menu"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <nav className="apple-glass mt-6 rounded-[24px] p-2" aria-label="Mobile Navigation">
              {navLinks.map((link, idx) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => handleNavClick(link.id)}
                  className={`flex w-full cursor-pointer items-center justify-between rounded-[16px] px-4 py-3.5 text-left text-[15px] font-medium text-[#1d1d1f] hover:bg-black/[0.04] dark:text-[#f5f5f7] dark:hover:bg-white/[0.08] ${
                    idx > 0 ? 'border-t border-black/[0.06] dark:border-white/[0.06]' : ''
                  }`}
                >
                  <span>{link.label}</span>
                  <span className="text-xs text-[#86868b] dark:text-[#6e6e73]">↗</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="space-y-3">
            <div>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false)
                  sounds.play('chime')
                  onOpenArcade?.()
                }}
                className="apple-pill-secondary flex w-full cursor-pointer items-center justify-center py-3 text-[14px]"
              >
                play arcade
              </button>
            </div>

            <div className="apple-glass-well flex items-center justify-between rounded-[20px] px-4 py-3">
              <span className="text-[13px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]">appearance</span>
              <button
                type="button"
                onClick={toggleThemeMode}
                disabled={themeCooldown}
                className="apple-pill-secondary cursor-pointer px-3.5 py-1.5 text-[12px]"
              >
                {isDark ? 'Dark' : 'Light'} Mode
              </button>
            </div>

            <div className="apple-glass-well flex items-center justify-between rounded-[20px] px-4 py-3">
              <span className="text-[13px] font-medium text-[#6e6e73] dark:text-[#a1a1aa]">sound feedback</span>
              <button
                type="button"
                onClick={handleCycleSoundProfile}
                className="apple-pill-secondary cursor-pointer px-3.5 py-1.5 text-[12px]"
              >
                {soundEnabled ? currentSoundProfile.name : 'Muted'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
