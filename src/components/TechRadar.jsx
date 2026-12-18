import { useState } from 'react'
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

export default function TechRadar() {
  const [activeTab, setActiveTab] = useState('Core')

  const tabs = ['Core', ...techCategories.map((cat) => cat.name)]
  const isCore = activeTab === 'Core'
  const matchedCategory = techCategories.find((cat) => cat.name === activeTab)
  const items = isCore ? CORE_TECH_ITEMS : (matchedCategory?.items ?? CORE_TECH_ITEMS)
  const activeLabel = DISPLAY_TAB_MAP[activeTab] ?? activeTab
  const countLabel = isCore ? '12 flagship' : `${items.length} tools`

  const handleSelectTab = (tabName) => {
    if (tabName === activeTab) return
    sounds.play('tick')
    setActiveTab(tabName)
  }

  return (
    <section id="stack" className="py-16 sm:py-24">
      {/* ── Section Header ── */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 sm:mb-10">
        <div className="max-w-xl">
          <span className="apple-eyebrow block">tech stack</span>
          <h2 className="apple-h2 mt-1.5">
            <ScrollTypeText text="tools of the craft." />
          </h2>
          <p className="mt-2.5 text-[15px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
            Battle-tested languages, frameworks, and AI systems I ship into production daily.
          </p>
        </div>
        <span className="text-[13px] font-medium text-[#6e6e73] tabular-nums dark:text-[#a1a1aa]">
          {activeLabel} · {countLabel}
        </span>
      </div>

      {/* ── Responsive Apple Segmented Control: 3×2 Symmetrical Grid on Mobile, Single-Row Capsule on sm+ ── */}
      <div className="mb-6 flex">
        <div
          role="tablist"
          aria-label="Technology stack categories"
          className="apple-segmented grid w-full grid-cols-3 gap-1 rounded-[18px] p-1 sm:inline-flex sm:w-auto sm:flex-nowrap sm:items-center sm:rounded-full"
        >
          {tabs.map((tabName) => {
            const isActive = activeTab === tabName
            return (
              <button
                key={tabName}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectTab(tabName)}
                className={`flex w-full cursor-pointer items-center justify-center rounded-[14px] px-1.5 py-1.5 text-center text-[11.5px] font-medium whitespace-nowrap transition-all duration-200 select-none sm:w-auto sm:shrink-0 sm:rounded-full sm:px-3.5 sm:text-[13px] ${
                  isActive
                    ? 'bg-[#1d1d1f] text-white shadow-xs dark:bg-white dark:text-[#09090b]'
                    : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f7]'
                }`}
              >
                {DISPLAY_TAB_MAP[tabName] ?? tabName}
              </button>
            )
          })}
        </div>
      </div>

      {/* ── Compact Horizontal iOS Liquid Glass App-Icon Grid ── */}
      <div
        role="tabpanel"
        aria-label={activeLabel}
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 lg:grid-cols-4"
      >
        {items.map((item) => (
          <div
            key={item.name}
            className="apple-glass apple-glass-interactive group flex flex-row items-center gap-2 rounded-[15px] px-2.5 py-2 sm:gap-2.5 sm:rounded-[18px] sm:px-3.5 sm:py-3"
          >
            {/* Compact Apple Squircle Icon Pedestal */}
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[9px] bg-white shadow-xs ring-1 ring-black/[0.06] transition-transform duration-300 group-hover:scale-105 sm:h-9 sm:w-9 sm:rounded-[11px] dark:bg-white/[0.09] dark:ring-white/[0.14]">
              <TechBrandIcon iconId={item.iconId} className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>

            {/* Tool Name Only */}
            <span className="min-w-0 flex-1 truncate text-left text-[11.5px] font-medium tracking-[-0.012em] text-[#1d1d1f] sm:text-[13.5px] dark:text-[#f5f5f7]">
              {item.name}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
