import { useCallback, useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { codeSnippets, harnessStages, profile } from '../portfolioData'
import { sounds } from '../utils/audio'
import Magnetic from './Magnetic'
import ScrollTypeText from './ScrollTypeText'
import SpotlightCard from './SpotlightCard'

const CODE_TABS = [
  { id: 'frontend', label: 'Frontend' },
  { id: 'backend', label: 'Backend' },
  { id: 'aiHarness', label: 'AI' },
]

export default function BentoGrid() {
  const [activeTab, setActiveTab] = useState('frontend')
  const [copied, setCopied] = useState(false)
  const [pipelineStatus, setPipelineStatus] = useState('idle') // 'idle' | 'running' | 'complete'
  const [runningStage, setRunningStage] = useState(null)
  const [runCount, setRunCount] = useState(0)
  const [showDiff, setShowDiff] = useState(true)
  const [traceCopied, setTraceCopied] = useState(false)
  const [manilaTime, setManilaTime] = useState('')
  const timersRef = useRef([])
  const tabBarRef = useRef(null)
  const tabIndicatorRef = useRef(null)
  const tabBtnRefs = useRef([])
  const hasMeasuredTabRef = useRef(false)
  const hasSwitchedCodeRef = useRef(false)
  const codeRef = useRef(null)

  const syncTabIndicator = useCallback(
    (immediate = false) => {
      const indicator = tabIndicatorRef.current
      const activeIdx = CODE_TABS.findIndex((t) => t.id === activeTab)
      const activeBtn = tabBtnRefs.current[activeIdx]
      if (!indicator || !activeBtn) return

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches

      const target = {
        x: activeBtn.offsetLeft,
        y: activeBtn.offsetTop,
        width: activeBtn.offsetWidth,
        height: activeBtn.offsetHeight,
      }

      if (immediate || !hasMeasuredTabRef.current || reduced) {
        gsap.set(indicator, target)
        hasMeasuredTabRef.current = true
        return
      }

      gsap.to(indicator, {
        ...target,
        duration: 0.38,
        ease: 'expo.out',
        force3D: true,
        overwrite: 'auto',
      })
    },
    [activeTab]
  )

  useEffect(() => {
    syncTabIndicator(false)
  }, [syncTabIndicator])

  useEffect(() => {
    const barEl = tabBarRef.current
    const indicator = tabIndicatorRef.current
    const codeEl = codeRef.current
    const handleResize = () => syncTabIndicator(true)
    window.addEventListener('resize', handleResize)

    let ro
    if (barEl && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(handleResize)
      ro.observe(barEl)
    }

    return () => {
      window.removeEventListener('resize', handleResize)
      ro?.disconnect()
      if (indicator) gsap.killTweensOf(indicator)
      if (codeEl) gsap.killTweensOf(codeEl)
    }
  }, [syncTabIndicator])

  useEffect(() => {
    if (!hasSwitchedCodeRef.current) {
      hasSwitchedCodeRef.current = true
      return
    }
    const codeEl = codeRef.current
    if (!codeEl) return
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) return

    gsap.fromTo(
      codeEl,
      { opacity: 0.45, y: 6 },
      { opacity: 1, y: 0, duration: 0.28, ease: 'power2.out', force3D: true, overwrite: 'auto' }
    )
  }, [activeTab])

  const clearTimers = () => {
    timersRef.current.forEach((id) => clearTimeout(id))
    timersRef.current = []
  }

  // Live Manila clock
  useEffect(() => {
    const update = () => {
      setManilaTime(
        new Intl.DateTimeFormat('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
          timeZone: profile.timezone,
        }).format(new Date())
      )
    }
    update()
    const timer = setInterval(update, 1000)
    return () => {
      clearInterval(timer)
      clearTimers()
    }
  }, [])

  const handleCopyCode = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(codeSnippets[activeTab])
    }
    sounds.play('success')
    setCopied(true)
    const id = setTimeout(() => setCopied(false), 2000)
    timersRef.current.push(id)
  }

  // Interactive 4-Stage AI Harness Simulator
  const handleSimulateHarness = () => {
    clearTimers()
    sounds.play('toggle')
    setPipelineStatus('running')
    setRunningStage(1)

    const runStep = (stage) => {
      if (stage <= 4) {
        setRunningStage(stage)
        sounds.play('tick')
        const delay = stage === 4 ? 620 : 520
        const id = setTimeout(() => runStep(stage + 1), delay)
        timersRef.current.push(id)
      } else {
        sounds.play('chime')
        setPipelineStatus('complete')
        setRunningStage(null)
        setRunCount((prev) => prev + 1)
        setShowDiff(true)
      }
    }

    const startId = setTimeout(() => runStep(2), 520)
    timersRef.current.push(startId)
  }

  const handleResetHarness = () => {
    clearTimers()
    sounds.play('tick')
    setPipelineStatus('idle')
    setRunningStage(null)
  }

  const runHash = (0x7a4f2c + Math.max(1, runCount) * 0x137).toString(16).slice(0, 6)
  const runLatencyMs = 138 + ((runCount * 7) % 19)
  const progressPct =
    pipelineStatus === 'complete'
      ? 100
      : pipelineStatus === 'running' && runningStage
      ? runningStage * 25
      : 0

  const verifiedTraceText = [
    `# harness run #${runHash} (${runLatencyMs}ms) — 4/4 stages verified`,
    '- // raw unverified model output',
    '+ const patch = await harness.verifyAndCommit(ast, schema)',
    "+ return { status: 'deployed', deterministic: true }",
  ].join('\n')

  const handleCopyTrace = () => {
    try {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(verifiedTraceText)
      }
    } catch {}
    sounds.play('success')
    setTraceCopied(true)
    const id = setTimeout(() => setTraceCopied(false), 2000)
    timersRef.current.push(id)
  }

  return (
    <section id="architecture" className="py-16 sm:py-24">
      <div className="mb-10 max-w-2xl">
        <span className="apple-eyebrow block">
          systems
        </span>
        <h2 className="apple-h2 mt-1.5">
          <ScrollTypeText text="clean code. deterministic AI." />
        </h2>
        <p className="mt-2.5 text-[15px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
          Readable production architecture, live telemetry, and repeatable AI validation pipelines.
        </p>
      </div>

      {/* 12-Column Asymmetric Apple Bento Grid */}
      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
        {/* Bento 1: Code Inspector (8 cols) */}
        <SpotlightCard className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[16px] font-semibold tracking-[-0.02em] text-[#111114] dark:text-[#f5f5f7]">
              Code Inspector
            </h3>

            {/* Apple Segmented Control with GSAP Sliding Capsule */}
            <div ref={tabBarRef} className="apple-segmented relative inline-flex items-center">
              <span
                ref={tabIndicatorRef}
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-0 rounded-full bg-[#1d1d1f] shadow-xs dark:bg-white"
              />
              {CODE_TABS.map((tab, idx) => (
                <button
                  key={tab.id}
                  ref={(el) => {
                    tabBtnRefs.current[idx] = el
                  }}
                  type="button"
                  onClick={() => {
                    sounds.play('tick')
                    setActiveTab(tab.id)
                  }}
                  className={`relative z-10 rounded-full px-3.5 py-1 text-[12px] font-medium transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'text-white dark:text-[#09090b]'
                      : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Code Viewport (Smoked Dark Glass Frame) */}
          <div className="apple-code-scroll my-5 overflow-x-auto rounded-[20px] border border-white/10 bg-[#0d0d10]/92 backdrop-blur-xl p-5 font-mono text-[12.5px] leading-relaxed text-[#f5f5f7]">
            <pre ref={codeRef}>
              <code>{codeSnippets[activeTab]}</code>
            </pre>
          </div>

          {/* Footer with monochrome copy action */}
          <div className="flex items-center justify-between border-t border-black/[0.06] pt-3.5 text-[12.5px] dark:border-white/[0.08]">
            <span className="text-[#86868b] dark:text-[#6e6e73]">Production snippet</span>
            <button
              type="button"
              onClick={handleCopyCode}
              className="font-medium text-[#1d1d1f] underline decoration-black/25 underline-offset-4 hover:opacity-70 dark:text-[#f5f5f7] dark:decoration-white/30 cursor-pointer"
            >
              {copied ? 'copied ✓' : 'copy'}
            </button>
          </div>
        </SpotlightCard>

        {/* Bento 2: Manila Live Node Status (4 cols) */}
        <SpotlightCard className="flex flex-col justify-between p-6 sm:p-7 lg:col-span-4">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-medium text-[#515158] dark:text-[#a1a1aa]">
                Live Node
              </span>
              <span className="apple-glass-well inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium text-[#111114] dark:text-[#f5f5f7]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1f9d55] dark:bg-[#34c759]" />
                Active
              </span>
            </div>

            <div className="mt-5">
              <div className="text-4xl font-semibold tracking-[-0.04em] text-[#111114] tabular-nums dark:text-[#f5f5f7]">
                {manilaTime || '12:00:00'}
              </div>
              <p className="mt-1 text-[12.5px] text-[#76767e] dark:text-[#71717a]">
                Asia/Manila · UTC+8
              </p>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-black/[0.06] pt-4 text-[13px] dark:border-white/[0.08]">
              <div className="flex items-center justify-between">
                <span className="text-[#515158] dark:text-[#a1a1aa]">Location</span>
                <span className="font-medium text-[#111114] dark:text-[#f5f5f7]">Davao, PH</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#515158] dark:text-[#a1a1aa]">Latency</span>
                <span className="font-medium tabular-nums text-[#111114] dark:text-[#f5f5f7]">~24ms</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#515158] dark:text-[#a1a1aa]">Runtime</span>
                <span className="font-medium text-[#111114] dark:text-[#f5f5f7]">Edge &amp; Docker</span>
              </div>
            </div>
          </div>

          <div className="apple-glass-well mt-6 rounded-[16px] px-4 py-2.5 text-center text-[12.5px] font-medium text-[#515158] dark:text-[#a1a1aa]">
            remote worldwide
          </div>
        </SpotlightCard>

        {/* Bento 3: Deterministic AI Harness Pipeline (12 cols) */}
        <SpotlightCard className="p-6 sm:p-8 lg:col-span-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="apple-eyebrow block">
                Deterministic Harness
              </span>
              <h3 className="mt-1 text-[20px] font-semibold tracking-[-0.025em] text-[#111114] dark:text-[#f5f5f7]">
                AI Execution Pipeline
              </h3>
            </div>

            <Magnetic strength={0.22} maxOffset={5}>
              <button
                type="button"
                onClick={handleSimulateHarness}
                disabled={pipelineStatus === 'running'}
                className="apple-pill-primary inline-flex items-center gap-2 px-5 py-2.5 text-[13px] cursor-pointer disabled:opacity-75"
              >
                {pipelineStatus === 'running' && (
                  <span className="h-1.5 w-1.5 animate-ping rounded-full bg-current" aria-hidden="true" />
                )}
                <span className="tabular-nums">
                  {pipelineStatus === 'running'
                    ? `running stage 0${runningStage ?? 1}...`
                    : pipelineStatus === 'complete'
                    ? 're-run'
                    : 'simulate'}
                </span>
              </button>
            </Magnetic>
          </div>

          {/* Animated Stage Progress Rail */}
          <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
            <div
              style={{ width: `${progressPct}%` }}
              className={`h-full rounded-full transition-[width,background-color] duration-500 ease-out ${
                pipelineStatus === 'complete'
                  ? 'bg-[#1f9d55] dark:bg-[#34c759]'
                  : 'bg-[#1d1d1f] dark:bg-[#f5f5f7]'
              }`}
            />
          </div>

          {/* 4 Frosted Stage Tiles */}
          <div className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {harnessStages.map((stage, idx) => {
              const isCurrent = pipelineStatus === 'running' && runningStage === idx + 1
              const isDone =
                (pipelineStatus === 'running' && runningStage !== null && runningStage > idx + 1) ||
                pipelineStatus === 'complete'

              return (
                <div
                  key={stage.step}
                  className={`rounded-[20px] p-5 transition-all duration-300 ${
                    isCurrent
                      ? 'bg-[#111113] text-white shadow-md scale-[1.015] border border-transparent dark:bg-[#f5f5f7] dark:text-[#09090b]'
                      : isDone
                      ? 'apple-glass-well text-[#1d1d1f] ring-1 ring-[#1f9d55]/35 dark:text-[#f5f5f7] dark:ring-[#34c759]/35'
                      : 'apple-glass-well text-[#1d1d1f] dark:text-[#f5f5f7]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase tabular-nums ${
                        isCurrent ? 'opacity-85' : 'text-[#76767e] dark:text-[#71717a]'
                      }`}
                    >
                      {isCurrent && (
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-current" aria-hidden="true" />
                      )}
                      Stage {stage.step}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-medium ${
                        isCurrent
                          ? 'bg-white/20 text-current dark:bg-black/15'
                          : isDone
                          ? 'bg-[#1f9d55]/12 text-[#167940] dark:bg-[#34c759]/18 dark:text-[#34c759]'
                          : 'apple-glass-chip text-[#515158] dark:text-[#a1a1aa]'
                      }`}
                    >
                      {isDone && <span aria-hidden="true">✓</span>}
                      <span>{stage.badge}</span>
                    </span>
                  </div>

                  <h4 className="mt-3 text-[15px] font-semibold tracking-[-0.015em]">
                    {stage.name}
                  </h4>
                  <p
                    className={`mt-1.5 text-[13px] leading-[1.5] ${
                      isCurrent ? 'opacity-90' : 'text-[#515158] dark:text-[#a1a1aa]'
                    }`}
                  >
                    {stage.desc}
                  </p>
                </div>
              )
            })}
          </div>

          {/* Post-Stage-04 Verified Deterministic Output & Interactive Diff Panel */}
          <div
            aria-hidden={pipelineStatus !== 'complete'}
            className={`grid transition-[grid-template-rows,opacity,margin] duration-500 ease-out ${
              pipelineStatus === 'complete'
                ? 'mt-5 grid-rows-[1fr] opacity-100'
                : 'mt-0 grid-rows-[0fr] opacity-0 pointer-events-none'
            }`}
          >
            <div className="overflow-hidden">
              <div className="apple-glass-well rounded-[22px] p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="h-2 w-2 rounded-full bg-[#34c759] shadow-[0_0_8px_rgba(52,199,89,0.65)]" />
                    <span className="text-[13px] font-semibold tracking-[-0.01em] text-[#111114] dark:text-[#f5f5f7]">
                      pipeline verified · 4/4 stages passed
                    </span>

                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-[#515158] tabular-nums dark:text-[#a1a1aa]">
                      <span className="apple-glass-chip rounded-full px-2.5 py-0.5">AST 0 errors</span>
                      <span className="apple-glass-chip rounded-full px-2.5 py-0.5">Schema valid</span>
                      <span className="apple-glass-chip rounded-full px-2.5 py-0.5">{runLatencyMs}ms</span>
                      <span className="apple-glass-chip rounded-full px-2.5 py-0.5 font-mono">#{runHash}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sounds.play('tick')
                        setShowDiff((prev) => !prev)
                      }}
                      className="apple-pill-secondary cursor-pointer px-3 py-1 text-[11.5px]"
                    >
                      {showDiff ? 'hide diff' : 'inspect diff'}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetHarness}
                      className="apple-pill-secondary cursor-pointer px-3 py-1 text-[11.5px]"
                    >
                      reset
                    </button>
                  </div>
                </div>

                {showDiff && (
                  <div className="mt-3.5 overflow-hidden rounded-[16px] border border-white/10 bg-[#0d0d10]/94 p-4 font-mono text-[12px] leading-relaxed text-[#f5f5f7]">
                    <div className="mb-2 flex items-center justify-between text-[11px] text-[#a1a1aa]">
                      <span>commit preview · build #{runHash}</span>
                      <button
                        type="button"
                        onClick={handleCopyTrace}
                        className="cursor-pointer font-medium text-white underline decoration-white/30 underline-offset-4 hover:opacity-75"
                      >
                        {traceCopied ? 'copied ✓' : 'copy trace'}
                      </button>
                    </div>
                    <div className="overflow-x-auto space-y-1">
                      <div className="rounded px-2 py-0.5 bg-red-500/12 text-red-300">
                        - // raw unverified model output
                      </div>
                      <div className="rounded px-2 py-0.5 bg-emerald-500/12 text-emerald-300">
                        + const patch = await harness.verifyAndCommit(ast, schema)
                      </div>
                      <div className="rounded px-2 py-0.5 bg-emerald-500/12 text-emerald-300">
                        + return &#123; status: &apos;deployed&apos;, deterministic: true &#125;
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </section>
  )
}
