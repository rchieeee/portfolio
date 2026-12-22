import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import './App.css'
import BentoGrid from './components/BentoGrid'
import ClientSideOptimizerDemo from './components/ClientSideOptimizerDemo'
import CommendFloatingPill from './components/CommendFloatingPill'
import ContactSection from './components/ContactSection'
import ExperienceTimeline from './components/ExperienceTimeline'
import GithubActivityCard from './components/GithubActivityCard'
import HeaderNav from './components/HeaderNav'
import Hero from './components/Hero'
import ProjectShowcase from './components/ProjectShowcase'
import SplashIntro from './components/SplashIntro'
import TechRadar from './components/TechRadar'
import TechStackFitChecker from './components/TechStackFitChecker'
import TestimonialsSection from './components/TestimonialsSection'
import { profile, projects } from './portfolioData'
import { sounds } from './utils/audio'
import { useCommendCounter } from './utils/commendService'
import { getStoredPlayerName } from './utils/leaderboardService'
import {
  clearChallenge,
  getOrCreateVisitorId,
  heartbeatPresence,
  removePresence,
  respondToChallenge,
  subscribeIncomingChallenge,
  subscribeOnlineVisitors,
} from './utils/multiplayerArenaService'

const CyberArcadeModal = lazy(() => import('./components/CyberArcadeModal'))
const loadProjectDetailPage = () => import('./components/ProjectDetailPage')
const ProjectDetailPage = lazy(loadProjectDetailPage)

function parseProjectSlugFromPath(pathname) {
  const match = String(pathname || '').match(/^\/projects\/([^/]+)\/?$/i)
  if (!match) return null
  const raw = decodeURIComponent(match[1])
  const found = projects.find((p) => p.slug === raw || p.id === raw)
  return found ? found.slug : raw
}

function getInitialJoinCodeFromUrl() {
  if (typeof window === 'undefined') return null
  const code = new URLSearchParams(window.location.search).get('join')
  return code ? code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '') : null
}

export default function App() {
  const [activeSection, setActiveSection] = useState('top')
  const commendState = useCommendCounter()
  const [activeProjectSlug, setActiveProjectSlug] = useState(() =>
    typeof window !== 'undefined' ? parseProjectSlugFromPath(window.location.pathname) : null
  )
  const homeScrollYRef = useRef(0)

  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('theme')
      return saved === 'dark' || saved === 'light' || saved === 'system' ? saved : 'system'
    } catch {
      return 'system'
    }
  })
  const [soundEnabled, setSoundEnabled] = useState(() => sounds.enabled)

  // Unlock floating commend pill once the visitor reaches the bottom, and keep it visible when scrolling back up
  const [hasUnlockedCommend, setHasUnlockedCommend] = useState(false)

  // Multiplayer Arcade state & presence
  const [visitorId] = useState(() => getOrCreateVisitorId())
  const [challengerName, setChallengerName] = useState(() => getStoredPlayerName())
  const [onlineVisitors, setOnlineVisitors] = useState([])
  const [incomingChallenge, setIncomingChallenge] = useState(null)
  const [arcadeStatus, setArcadeStatus] = useState('idle')
  const [autoJoinState, setAutoJoinState] = useState(() => {
    const code = getInitialJoinCodeFromUrl()
    return { code, room: null }
  })
  const [isArcadeOpen, setIsArcadeOpen] = useState(() => Boolean(getInitialJoinCodeFromUrl()))

  const [entranceKey, setEntranceKey] = useState(() => {
    if (typeof window !== 'undefined' && getInitialJoinCodeFromUrl()) return 1
    try {
      return sessionStorage.getItem('archie_intro_played') ? 1 : 0
    } catch {
      return 1
    }
  })

  // Preloader Splash Sequence: skip automatically on direct /projects/:slug or ?join=CODE deep links
  const [showIntro, setShowIntro] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      (parseProjectSlugFromPath(window.location.pathname) || getInitialJoinCodeFromUrl())
    ) {
      return false
    }
    try {
      return !sessionStorage.getItem('archie_intro_played')
    } catch {
      return true
    }
  })
  const [isIntroGliding, setIsIntroGliding] = useState(false)
  const [isIntroDone, setIsIntroDone] = useState(() => {
    if (
      typeof window !== 'undefined' &&
      (parseProjectSlugFromPath(window.location.pathname) || getInitialJoinCodeFromUrl())
    ) {
      return true
    }
    try {
      return !!sessionStorage.getItem('archie_intro_played')
    } catch {
      return false
    }
  })

  // Clean ?join=CODE query parameter cleanly after initializing deep link
  useEffect(() => {
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    if (url.searchParams.has('join')) {
      url.searchParams.delete('join')
      window.history.replaceState({}, '', url.pathname + url.hash)
    }
  }, [])

  // Presence Heartbeat, Online Visitors Stream, and Incoming Challenge Listener
  useEffect(() => {
    if (!visitorId) return undefined
    const effectiveName = challengerName?.trim() || 'Visitor'
    const currentStatus = isArcadeOpen ? arcadeStatus || 'in arcade' : 'browsing'

    heartbeatPresence(visitorId, effectiveName, currentStatus)
    const hbInterval = setInterval(() => {
      heartbeatPresence(visitorId, effectiveName, currentStatus)
    }, 10000)

    const unsubVisitors = subscribeOnlineVisitors(visitorId, setOnlineVisitors)
    const unsubChallenges = subscribeIncomingChallenge(visitorId, (challenge) => {
      setIncomingChallenge(challenge)
    })

    const handlePageHide = () => {
      removePresence(visitorId, { keepalive: true })
    }
    window.addEventListener('pagehide', handlePageHide)

    return () => {
      clearInterval(hbInterval)
      unsubVisitors()
      unsubChallenges()
      window.removeEventListener('pagehide', handlePageHide)
    }
  }, [visitorId, challengerName, isArcadeOpen, arcadeStatus])

  const handleRespondIncomingChallenge = async (accepted) => {
    const ch = incomingChallenge
    if (!ch) return
    setIncomingChallenge(null)
    if (accepted) {
      sounds.play('chime')
      const res = await respondToChallenge(
        visitorId,
        ch.roomCode,
        visitorId,
        challengerName?.trim() || 'Challenger',
        true
      )
      clearChallenge(visitorId)
      if (!res.error) {
        setAutoJoinState({ code: ch.roomCode, room: res.room })
        setIsArcadeOpen(true)
      }
    } else {
      sounds.play('tick')
      await respondToChallenge(visitorId, ch.roomCode, visitorId, challengerName?.trim() || 'Challenger', false)
    }
  }

  const handleGlideStart = () => {
    setIsIntroGliding(true)
  }

  const handleIntroComplete = () => {
    setIsIntroGliding(false)
    setIsIntroDone(true)
    setShowIntro(false)
    try {
      sessionStorage.setItem('archie_intro_played', 'true')
    } catch {}

    const onHome = typeof window === 'undefined' || !parseProjectSlugFromPath(window.location.pathname)
    if (onHome) {
      setEntranceKey((k) => k + 1)
    }
  }

  const handleReplayIntro = () => {
    setIsIntroDone(false)
    setIsIntroGliding(false)
    setShowIntro(true)
  }

  // Theme calculation
  const isDarkMode = (themeValue) => {
    if (themeValue === 'dark') return true
    if (themeValue === 'light') return false
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  }

  const applyTheme = (themeValue) => {
    const root = document.documentElement
    const dark = isDarkMode(themeValue)
    if (dark) {
      root.classList.add('dark')
      root.setAttribute('data-theme', 'dark')
    } else {
      root.classList.remove('dark')
      root.setAttribute('data-theme', 'light')
    }
  }

  const [themeCooldown, setThemeCooldown] = useState(false)

  // Warm lazy ProjectDetailPage chunk while idle so the first route View Transition has zero Suspense flash
  useEffect(() => {
    if (activeProjectSlug || typeof window === 'undefined') return undefined
    let idleId = null
    let timerId = null

    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(() => {
        loadProjectDetailPage().catch(() => {})
      }, { timeout: 2500 })
    } else {
      timerId = window.setTimeout(() => {
        loadProjectDetailPage().catch(() => {})
      }, 1500)
    }

    return () => {
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId)
      }
      if (timerId !== null) window.clearTimeout(timerId)
    }
  }, [activeProjectSlug])

  const handleSetTheme = (newTheme, triggerEvent) => {
    if (themeCooldown) return
    setThemeCooldown(true)
    window.setTimeout(() => {
      setThemeCooldown(false)
    }, 560)

    sounds.play('toggle')
    try {
      localStorage.setItem('theme', newTheme)
    } catch {}

    const root = document.documentElement
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (typeof document.startViewTransition === 'function' && !prefersReduced) {
      let x = window.innerWidth - 56
      let y = 36
      const rect = triggerEvent?.currentTarget?.getBoundingClientRect?.()
      if (rect) {
        x = rect.left + rect.width / 2
        y = rect.top + rect.height / 2
      } else if (
        typeof triggerEvent?.clientX === 'number' &&
        typeof triggerEvent?.clientY === 'number'
      ) {
        x = triggerEvent.clientX
        y = triggerEvent.clientY
      }

      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      )

      root.setAttribute('data-vt', 'theme')
      const vt = document.startViewTransition(() => {
        flushSync(() => setTheme(newTheme))
        applyTheme(newTheme)
      })

      vt.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 520,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          )
        })
        .catch(() => {})

      vt.finished
        .finally(() => {
          if (root.getAttribute('data-vt') === 'theme') {
            root.removeAttribute('data-vt')
          }
        })
        .catch(() => {})
      return
    }

    root.classList.add('theme-transitioning')
    setTheme(newTheme)
    applyTheme(newTheme)
    window.setTimeout(() => {
      root.classList.remove('theme-transitioning')
    }, 360)
  }

  const handleToggleSound = () => {
    const state = sounds.toggleSound()
    setSoundEnabled(state)
  }

  // Unlock floating commend pill when the visitor reaches the bottom, then keep it visible even if they scroll back up
  useEffect(() => {
    if (typeof window === 'undefined' || hasUnlockedCommend) return undefined

    let rafId = null
    const evaluate = () => {
      rafId = null
      const scrollBottom = window.scrollY + window.innerHeight
      const docHeight = document.documentElement.scrollHeight
      const nearEnd = docHeight > window.innerHeight + 120 && scrollBottom >= docHeight - 380
      const contactEl = document.getElementById('contact')
      const contactVisible = contactEl
        ? contactEl.getBoundingClientRect().top <= window.innerHeight * 0.85
        : false
      if (nearEnd || contactVisible) {
        setHasUnlockedCommend(true)
      }
    }

    const checkNearBottom = () => {
      if (rafId !== null) return
      rafId = window.requestAnimationFrame(evaluate)
    }

    evaluate()
    window.addEventListener('scroll', checkNearBottom, { passive: true })
    window.addEventListener('resize', checkNearBottom, { passive: true })
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', checkNearBottom)
      window.removeEventListener('resize', checkNearBottom)
    }
  }, [activeProjectSlug, hasUnlockedCommend])

  // History API route sync (/ and /projects/:slug)
  useEffect(() => {
    const handlePopState = () => {
      const nextSlug = parseProjectSlugFromPath(window.location.pathname)
      setActiveProjectSlug(nextSlug)
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    if (activeProjectSlug) {
      const match = projects.find((p) => p.slug === activeProjectSlug || p.id === activeProjectSlug)
      document.title = match ? `${match.name} — ${profile.brand}` : `Case Study — ${profile.brand}`
    } else {
      document.title = profile.brand
    }
  }, [activeProjectSlug])

  const runRouteTransition = (updateFn) => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (typeof document.startViewTransition === 'function' && !prefersReduced) {
      const root = document.documentElement
      root.setAttribute('data-vt', 'route')
      const vt = document.startViewTransition(() => {
        flushSync(updateFn)
      })
      vt.finished
        .finally(() => {
          if (root.getAttribute('data-vt') === 'route') {
            root.removeAttribute('data-vt')
          }
        })
        .catch(() => {})
      return
    }

    updateFn()
  }

  const handleNavigateToProject = async (slug) => {
    if (!activeProjectSlug) {
      homeScrollYRef.current = window.scrollY
    }
    try {
      await loadProjectDetailPage()
    } catch {}
    const targetUrl = `/projects/${slug}`
    if (window.location.pathname !== targetUrl) {
      window.history.pushState({ projectSlug: slug }, '', targetUrl)
    }
    runRouteTransition(() => {
      setActiveProjectSlug(slug)
      window.scrollTo({ top: 0, behavior: 'auto' })
    })
  }

  const handleNavigateHome = (hash = '') => {
    const targetUrl = hash ? `/${hash}` : '/'
    if (window.location.pathname !== '/' || window.location.hash !== hash) {
      window.history.pushState({}, '', targetUrl)
    }
    runRouteTransition(() => {
      setActiveProjectSlug(null)
    })
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (hash) {
          const targetEl = document.getElementById(hash.replace(/^#/, ''))
          if (targetEl) {
            targetEl.scrollIntoView({ behavior: 'smooth' })
            ScrollTrigger.refresh()
            return
          }
        }
        window.scrollTo({ top: homeScrollYRef.current || 0, behavior: 'auto' })
        ScrollTrigger.refresh()
      })
    })
  }

  useEffect(() => {
    applyTheme(theme)

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    const handleMediaChange = () => {
      if (theme === 'system') {
        applyTheme('system')
      }
    }
    mediaQuery.addEventListener('change', handleMediaChange)
    return () => mediaQuery.removeEventListener('change', handleMediaChange)
  }, [theme])

  // Scrollspy observer on home route
  useEffect(() => {
    if (activeProjectSlug) return undefined

    const sectionIds = ['top', 'projects', 'stack', 'architecture', 'experience', 'contact']
    const sections = sectionIds
      .map((id) => document.getElementById(id))
      .filter(Boolean)

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id)
          }
        })
      },
      { rootMargin: '-20% 0px -55% 0px' }
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [activeProjectSlug])

  // Top-to-bottom cascading component reveals on scroll
  useEffect(() => {
    if (activeProjectSlug) return undefined

    const targets = Array.from(document.querySelectorAll('[data-scroll-reveal]'))
    if (!targets.length) return undefined

    // Tag child headings, copy, cards, buttons & images for sequential cascading reveal
    targets.forEach((sectionEl) => {
      const kids = sectionEl.querySelectorAll(
        'h2, h3, p, button, a.apple-pill-primary, a.apple-pill-secondary, .apple-glass, .apple-glass-well, .apple-segmented, article'
      )
      let step = 0
      kids.forEach((kid) => {
        if (kid.closest('.cascade-skip')) return
        kid.classList.add('cascade-child')
        kid.style.setProperty('--cascade-delay', `${Math.min(step, 12) * 45}ms`)
        step += 1
      })
    })

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      targets.forEach((el) => el.classList.add('is-visible'))
      return undefined
    }

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect()
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add('is-visible')
      }
    })

    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            revealObserver.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.05, rootMargin: '60px 0px -30px 0px' }
    )

    targets.forEach((el) => {
      if (!el.classList.contains('is-visible')) {
        revealObserver.observe(el)
      }
    })

    return () => revealObserver.disconnect()
  }, [activeProjectSlug])

  // Security: Block right-click & DevTools shortcuts
  useEffect(() => {
    const handleContextMenu = (e) => {
      e.preventDefault()
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !document.fullscreenElement) {
        setIsArcadeOpen(false)
      }

      if (e.key === 'F12' || e.keyCode === 123) {
        e.preventDefault()
        return
      }

      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'I' || e.key === 'i' || e.key === 'J' || e.key === 'j' || e.key === 'C' || e.key === 'c')) {
        e.preventDefault()
        return
      }

      if ((e.ctrlKey || e.metaKey) && (e.key === 'U' || e.key === 'u')) {
        e.preventDefault()
        return
      }
    }

    window.addEventListener('contextmenu', handleContextMenu)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('contextmenu', handleContextMenu)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <div className="relative min-h-screen bg-white text-[#1d1d1f] transition-colors duration-300 dark:bg-black dark:text-[#f5f5f7]">
      {/* ── Whisper-Subtle Titanium Top Rim (Dark Mode Only — Light Mode Stays Pure #FFFFFF) ── */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 z-0 hidden h-[460px] bg-[radial-gradient(ellipse_75%_55%_at_50%_-12%,rgba(255,255,255,0.045),transparent)] dark:block"
      />

      {activeProjectSlug ? (
        <Suspense fallback={null}>
          <ProjectDetailPage
            key={activeProjectSlug}
            slug={activeProjectSlug}
            onBackHome={handleNavigateHome}
            onSelectProject={handleNavigateToProject}
            theme={theme}
            onSetTheme={handleSetTheme}
            themeCooldown={themeCooldown}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
          />
        </Suspense>
      ) : (
        <>
          {showIntro && (
            <SplashIntro
              onGlideStart={handleGlideStart}
              onComplete={handleIntroComplete}
            />
          )}

          <HeaderNav
            activeSection={activeSection}
            onOpenArcade={() => setIsArcadeOpen(true)}
            onReplayIntro={handleReplayIntro}
            theme={theme}
            onSetTheme={handleSetTheme}
            themeCooldown={themeCooldown}
            soundEnabled={soundEnabled}
            onToggleSound={handleToggleSound}
          />

          <main className="main-container relative z-10">
            <Hero
              isIntroGliding={isIntroGliding}
              isIntroDone={isIntroDone}
              isPortfolioReady={isIntroDone}
              entranceKey={entranceKey}
            />
            <div data-scroll-reveal className="scroll-reveal perf-section">
              <ProjectShowcase onOpenCaseStudy={handleNavigateToProject} />
            </div>
            <div data-scroll-reveal className="scroll-reveal perf-section">
              <TechRadar />
            </div>
            <div data-scroll-reveal className="scroll-reveal perf-section">
              <BentoGrid />
            </div>
            <div data-scroll-reveal className="scroll-reveal perf-section">
              <ClientSideOptimizerDemo />
            </div>
            <div data-scroll-reveal className="scroll-reveal perf-section">
              <TechStackFitChecker />
            </div>
            <div data-scroll-reveal className="scroll-reveal perf-section">
              <ExperienceTimeline />
            </div>
            <div data-scroll-reveal className="scroll-reveal perf-section">
              <TestimonialsSection />
            </div>
            <div data-scroll-reveal className="scroll-reveal perf-section">
              <GithubActivityCard />
            </div>
            <div data-scroll-reveal className="scroll-reveal perf-section">
              <ContactSection />
            </div>
          </main>
        </>
      )}

      {/* Sticky-Once-Unlocked Floating Realtime Firebase Portfolio Commendation Pill */}
      <CommendFloatingPill
        commendState={commendState}
        hidden={showIntro || isArcadeOpen}
        visible={hasUnlockedCommend}
      />

      {/* Global Incoming 1v1 Visitor Challenge Modal */}
      {incomingChallenge && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Incoming 1v1 Cyber Air Hockey Challenge"
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/40 p-4 backdrop-blur-md dark:bg-black/65"
        >
          <div className="apple-glass-bar tour-modal-enter w-full max-w-[400px] rounded-[28px] p-6 text-[#1d1d1f] shadow-2xl dark:text-[#f5f5f7]">
            <div className="inline-flex items-center gap-2 text-[11.5px] font-medium text-[#1f9d55] dark:text-[#34c759]">
              <span className="h-2 w-2 rounded-full bg-[#34c759] animate-ping" />
              <span>1v1 Live Arena Invite</span>
            </div>
            <h2 className="mt-2.5 text-[22px] font-semibold tracking-[-0.03em]">
              Incoming 1v1 Challenge!
            </h2>
            <p className="mt-2 text-[14px] leading-[1.5] text-[#6e6e73] dark:text-[#a1a1aa]">
              <strong className="text-[#1d1d1f] dark:text-[#f5f5f7]">
                {incomingChallenge.fromName || 'A visitor'}
              </strong>{' '}
              challenged you to a real-time 3D Air Hockey match (Room{' '}
              <code className="font-mono font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                #{incomingChallenge.roomCode}
              </code>
              ).
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleRespondIncomingChallenge(true)}
                className="apple-pill-primary cursor-pointer px-5 py-2.5 text-[13.5px]"
              >
                Accept &amp; Play
              </button>
              <button
                type="button"
                onClick={() => handleRespondIncomingChallenge(false)}
                className="apple-pill-secondary cursor-pointer px-4.5 py-2.5 text-[13.5px]"
              >
                Decline
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lazy-Loaded 3D WebGL Multiplayer Cyber Arcade Modal */}
      {isArcadeOpen && (
        <Suspense fallback={null}>
          <CyberArcadeModal
            isOpen={isArcadeOpen}
            onClose={() => setIsArcadeOpen(false)}
            theme={theme}
            visitorId={visitorId}
            onlineVisitors={onlineVisitors}
            autoJoinCode={autoJoinState.code}
            autoJoinedRoom={autoJoinState.room}
            onConsumeAutoJoin={() => setAutoJoinState({ code: null, room: null })}
            onPlayerNameChange={setChallengerName}
            onStatusChange={setArcadeStatus}
          />
        </Suspense>
      )}
    </div>
  )
}
