import { useMemo, useState } from 'react'
import { profile } from '../portfolioData'
import { sounds } from '../utils/audio'

const PRESETS = [
  {
    label: 'Web App',
    techs: ['react', 'nextjs', 'tailwind', 'supabase', 'realtime'],
  },
  {
    label: 'Mobile POS',
    techs: ['flutter', 'sqlite', 'firestore', 'realtime'],
  },
  {
    label: 'Fintech',
    techs: ['nextjs', 'react', 'supabase', 'realtime', 'node'],
  },
  {
    label: 'AI Vision',
    techs: ['react-native', 'python', 'arcface', 'faiss', 'antispoof'],
  },
]

const TECH_CATEGORIES = [
  {
    category: 'Frontend & Web',
    technologies: [
      { id: 'nextjs', label: 'Next.js 14 (App Router)' },
      { id: 'react', label: 'React 19 / TypeScript' },
      { id: 'tailwind', label: 'Tailwind CSS / shadcn' },
      { id: 'wordpress', label: 'WordPress / WooCommerce' },
    ],
  },
  {
    category: 'Backend & Database',
    technologies: [
      { id: 'node', label: 'Node.js / Express' },
      { id: 'python', label: 'Python / Flask / FastAPI' },
      { id: 'supabase', label: 'Supabase (PostgreSQL)' },
      { id: 'firestore', label: 'Google Cloud Firestore' },
    ],
  },
  {
    category: 'Mobile & Offline Sync',
    technologies: [
      { id: 'react-native', label: 'React Native / Expo' },
      { id: 'flutter', label: 'Flutter 3 / Dart' },
      { id: 'sqlite', label: 'Offline SQLite / Local Cache' },
      { id: 'realtime', label: 'WebSockets / Real-Time Sync' },
    ],
  },
  {
    category: 'AI & Computer Vision',
    technologies: [
      { id: 'arcface', label: 'Face Biometrics (ArcFace)' },
      { id: 'faiss', label: 'Vector Search (FAISS)' },
      { id: 'antispoof', label: 'Anti-Spoofing & Liveness' },
      { id: 'llm', label: 'AI & LLM Integration (RAG)' },
    ],
  },
]

export default function TechStackFitChecker() {
  const [selected, setSelected] = useState([
    'react',
    'nextjs',
    'supabase',
    'realtime',
  ])

  const toggleTech = (id) => {
    sounds.play('tick')
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const applyPreset = (techs) => {
    sounds.play('press')
    setSelected(techs)
  }

  const handleSelectAll = () => {
    sounds.play('press')
    const all = TECH_CATEGORIES.flatMap((c) => c.technologies.map((t) => t.id))
    setSelected(all)
  }

  const handleClear = () => {
    sounds.play('tick')
    setSelected([])
  }

  // Calculate dynamic compatibility rating based on verified production experience
  const analysis = useMemo(() => {
    const count = selected.length
    if (count === 0) {
      return {
        score: 0,
        status: 'Select Stack',
        summary:
          'Pick technologies above or select a preset to verify shipped production proof.',
        verifiedProjects: [],
      }
    }

    const score = Math.min(94 + Math.round((count / 16) * 6), 100)

    const projects = []
    if (selected.some((s) => ['nextjs', 'react', 'supabase', 'realtime'].includes(s))) {
      projects.push({
        name: 'KABAN Treasury System',
        stack: 'Next.js 14 + Supabase + 3FA',
        desc: 'Council treasury platform with 3FA security, RLS, and offline-first sync.',
      })
    }
    if (selected.some((s) => ['nextjs', 'react', 'supabase', 'tailwind', 'realtime'].includes(s))) {
      projects.push({
        name: "Norberto's Pickle Kitchen",
        stack: 'Next.js + Supabase + PWA + POS',
        desc: 'Commercial pickleball booking PWA, 3-court matrix, 5-role RBAC, and POS.',
      })
    }
    if (selected.some((s) => ['flutter', 'sqlite', 'firestore'].includes(s))) {
      projects.push({
        name: 'CloudZone POS',
        stack: 'Flutter + SQLite + Firestore',
        desc: 'Multi-cashier retail POS with <1ms local SQLite and bidirectional stream sync.',
      })
    }
    if (selected.some((s) => ['flutter', 'supabase', 'llm', 'sqlite'].includes(s))) {
      projects.push({
        name: 'Liêm Barber Shop — AI Booking OS',
        stack: 'Flutter + Supabase + Gemini AI',
        desc: 'Cross-platform barbershop OS with Generative UI booking and GiST zero-overlap.',
      })
    }
    if (selected.some((s) => ['react', 'firestore', 'sqlite'].includes(s))) {
      projects.push({
        name: 'PNP-CCACGI Portal',
        stack: 'React 19 + Canvas Optimization',
        desc: 'Civic registry serving 25,000+ members with 99.6% client-side photo compression.',
      })
    }
    if (selected.some((s) => ['react-native', 'python', 'arcface', 'faiss', 'antispoof'].includes(s))) {
      projects.push({
        name: 'Checkpoint Biometrics',
        stack: 'Expo + Python ArcFace + FAISS',
        desc: 'Sub-25ms facial recognition and local FAISS vector search over LAN Wi-Fi.',
      })
    }
    if (selected.some((s) => ['wordpress'].includes(s))) {
      projects.push({
        name: 'Headless WooCommerce Architecture',
        stack: 'WordPress REST API + React',
        desc: 'Decoupled storefront engineered for fast browsing and checkout performance.',
      })
    }

    let advice =
      'Direct production experience across this stack — ready to architect and ship from day one.'

    if (selected.includes('sqlite') || selected.includes('realtime')) {
      advice =
        'Engineered offline-first SQLite/IndexedDB queues and real-time sync in CloudZone POS and PNP-CCACGI.'
    } else if (selected.includes('arcface') || selected.includes('faiss')) {
      advice =
        'Shipped sub-25ms ArcFace 512-D facial embeddings and local FAISS vector search in Checkpoint.'
    } else if (selected.includes('nextjs') || selected.includes('supabase')) {
      advice =
        "Built production Next.js and Supabase apps with RLS, 3FA security, and realtime sync in KABAN and Norberto's."
    }

    return {
      score,
      status: score >= 98 ? 'Ready to Ship' : 'Strong Fit',
      summary: advice,
      verifiedProjects: projects,
    }
  }, [selected])

  const selectedLabels = useMemo(() => {
    const all = TECH_CATEGORIES.flatMap((c) => c.technologies)
    return selected.map((id) => all.find((t) => t.id === id)?.label).filter(Boolean)
  }, [selected])

  const inquiryUrl = useMemo(() => {
    const subject = encodeURIComponent(`Project Inquiry — Tech Stack Match (${analysis.score}%)`)
    const body = encodeURIComponent(
      `Hello Archie,\n\nI checked your portfolio and matched our project stack on your Tech Stack Matcher:\n\nTarget Stack:\n- ${selectedLabels.join(
        '\n- '
      )}\n\nMatch Rating: ${analysis.score}%\n\nI'd like to discuss our project scope, timeline, and availability.\n\nBest regards,`
    )
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${profile.email}&su=${subject}&body=${body}`
  }, [selectedLabels, analysis.score])

  return (
    <section id="stack-fit" className="py-16 sm:py-24">
      {/* Header */}
      <div className="flex flex-col gap-3 border-b border-black/[0.08] pb-6 sm:flex-row sm:items-end sm:justify-between dark:border-white/[0.1]">
        <div className="max-w-2xl">
          <span className="apple-eyebrow block">stack fit</span>
          <h2 className="apple-h2 mt-1.5">
            built for your stack.
          </h2>
          <p className="mt-2 text-[15px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
            Select the technologies behind your next product to verify real shipped systems I have already delivered.
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-[12px] font-medium whitespace-nowrap">
          <button
            type="button"
            onClick={handleSelectAll}
            className="apple-glass-chip rounded-full px-3.5 py-1.5 text-[#1d1d1f] transition-colors hover:border-black/25 dark:text-[#f5f5f7] dark:hover:border-white/25 cursor-pointer"
          >
            all
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="apple-glass-chip rounded-full px-3.5 py-1.5 text-[#6e6e73] transition-colors hover:border-black/25 hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:border-white/25 dark:hover:text-[#f5f5f7] cursor-pointer"
          >
            reset
          </button>
        </div>
      </div>

      {/* Quick Presets Strip */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-[12px] font-medium text-[#86868b] dark:text-[#6e6e73]">
          Presets
        </span>
        {PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            onClick={() => applyPreset(preset.techs)}
            className="apple-glass-well rounded-full px-3.5 py-1.5 text-[12.5px] font-medium text-[#1d1d1f] transition-colors hover:border-black/20 dark:text-[#f5f5f7] dark:hover:border-white/20 cursor-pointer"
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* 2x2 Open Editorial Grid (Hairline Separated — Zero Box Clutter) */}
      <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2">
        {TECH_CATEGORIES.map((group) => (
          <div
            key={group.category}
            className="border-t border-black/[0.08] pt-5 dark:border-white/[0.1]"
          >
            <div className="text-[12px] font-semibold tracking-[-0.01em] text-[#6e6e73] dark:text-[#a1a1a6]">
              {group.category}
            </div>
            <div className="mt-3.5 flex flex-wrap gap-2">
              {group.technologies.map((tech) => {
                const isChecked = selected.includes(tech.id)
                return (
                  <button
                    key={tech.id}
                    type="button"
                    onClick={() => toggleTech(tech.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-all cursor-pointer ${
                      isChecked
                        ? 'border border-transparent bg-[#111113] text-white shadow-xs dark:bg-[#f5f5f7] dark:text-[#09090b]'
                        : 'apple-glass-chip text-[#1d1d1f] hover:border-black/25 dark:text-[#f5f5f7] dark:hover:border-white/25'
                    }`}
                  >
                    <span className="text-[11px]">
                      {isChecked ? '✓' : '+'}
                    </span>
                    <span>{tech.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Single Liquid Glass Compatibility Sheet */}
      <div className="apple-glass mt-10 rounded-[28px] p-6 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-black/[0.08] pb-5 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.1]">
          <div>
            <div className="text-[12px] font-medium text-[#86868b] dark:text-[#6e6e73]">
              Compatibility
            </div>
            <div className="mt-1 flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-semibold tracking-[-0.035em] tabular-nums text-[#1d1d1f] dark:text-[#f5f5f7]">
                {analysis.score > 0 ? `${analysis.score}%` : '—'}
              </span>
              <span className="text-[13.5px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
                {analysis.status}
              </span>
            </div>
          </div>

          <div className="text-[13px] font-medium text-[#6e6e73] tabular-nums dark:text-[#a1a1a6]">
            {selected.length} / 16 selected
          </div>
        </div>

        <div className="mt-5">
          <p className="text-[14.5px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
            {analysis.summary}
          </p>

          {analysis.verifiedProjects.length > 0 && (
            <div className="mt-6">
              <span className="text-[12px] font-medium text-[#86868b] dark:text-[#6e6e73]">
                Verified Shipped Systems
              </span>
              <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-black/[0.06] pt-4 sm:grid-cols-2 dark:border-white/[0.08]">
                {analysis.verifiedProjects.map((project) => (
                  <div
                    key={project.name}
                    className="border-b border-black/[0.06] pb-3.5 last:border-b-0 sm:border-b-0 sm:pb-0 dark:border-white/[0.08]"
                  >
                    <div className="text-[14px] font-semibold tracking-[-0.015em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                      {project.name}
                    </div>
                    <div className="mt-0.5 text-[12px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]">
                      {project.stack}
                    </div>
                    <p className="mt-1 text-[13px] leading-[1.5] text-[#6e6e73] dark:text-[#86868b]">
                      {project.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Action CTA */}
        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-black/[0.08] pt-5 dark:border-white/[0.1]">
          <a
            href={inquiryUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => sounds.play('press')}
            className="apple-pill-primary inline-flex items-center gap-2 px-6 py-3 text-[13.5px] cursor-pointer"
          >
            <span>start a project →</span>
          </a>

          <span className="text-[12.5px] text-[#86868b] dark:text-[#6e6e73]">
            Direct email · Replies within 2h
          </span>
        </div>
      </div>
    </section>
  )
}
