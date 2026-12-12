import { useState } from 'react'
import { projects } from '../portfolioData'
import { sounds } from '../utils/audio'
import { preloadImage } from '../utils/imageCache'
import SpotlightCard from './SpotlightCard'

function ProjectCoverImage({ image, title, priority = false, onClick }) {
  if (!image) return null

  return (
    <div
      onClick={onClick}
      className="relative overflow-hidden border-b border-gray-200/80 bg-[#06070a] h-44 sm:h-48 cursor-pointer dark:border-gray-800 select-none"
    >
      {/* Ambient blurred backdrop glow */}
      <img
        src={image}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="project-cover-bw absolute inset-0 h-full w-full object-cover blur-2xl opacity-20 group-hover:opacity-40 scale-110 pointer-events-none transition-opacity duration-700"
      />

      {/* Main crisp display cover image (smooth cinematic zoom + color reveal) */}
      <img
        src={image}
        alt={`${title} display cover`}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        className="project-cover-bw project-cover-image relative z-10 h-full w-full object-cover object-center"
      />

      {/* Subtle hover gradient */}
      <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
    </div>
  )
}

function ProjectCard({ project, priority = false, onOpenCaseStudy }) {
  const handlePrefetch = () => {
    const firstShot = project.images?.[0]
    if (!firstShot) return
    preloadImage(firstShot.src)
    preloadImage(firstShot.thumb)
  }

  return (
    <SpotlightCard
      tilt={false}
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
      className="group flex flex-col justify-between overflow-hidden p-0"
    >
      <div>
        {/* ── Static High-Impact Display Image ── */}
        <ProjectCoverImage
          image={project.displayImage || project.heroImage}
          title={project.name}
          priority={priority}
          onClick={() => {
            sounds.play('tick')
            onOpenCaseStudy(project.slug)
          }}
        />

        {/* ── Card Content ── */}
        <div className="p-6 sm:p-7">
          {/* Header tags */}
          <div className="flex items-center justify-between gap-2 font-mono text-xs">
            <span className="text-gray-500 dark:text-gray-400">
              {project.category}
            </span>
            <span className="text-gray-400 dark:text-gray-500">
              {project.year}
            </span>
          </div>

          {/* Title */}
          <h3 className="mt-2.5 text-xl font-bold tracking-tight text-gray-950 dark:text-white group-hover:underline underline-offset-4 decoration-gray-300 dark:decoration-gray-700">
            {project.name}
          </h3>

          <p className="mt-2.5 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
            {project.summary}
          </p>

          {/* Tools list (Curated top 4 for minimal card) */}
          <div className="mt-4 flex flex-wrap gap-1.5 font-mono text-[10.5px]">
            {project.tools.slice(0, 4).map((tool) => (
              <span
                key={tool}
                className="rounded border border-gray-200 bg-gray-50 px-2 py-0.5 text-gray-700 dark:border-gray-800 dark:bg-gray-900/60 dark:text-gray-300"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Action Buttons Footer */}
      <div className="mx-6 sm:mx-7 mb-6 flex items-center justify-between border-t border-gray-200 pt-4 dark:border-gray-800 font-mono text-xs">
        <button
          type="button"
          onClick={() => {
            sounds.play('tick')
            onOpenCaseStudy(project.slug)
          }}
          className="inline-flex items-center gap-1.5 font-semibold text-gray-950 hover:underline dark:text-white cursor-pointer"
        >
          <span>Read case study</span>
          <span className="text-[10px]">↗</span>
        </button>

        <div className="flex items-center gap-3">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => sounds.play('tick')}
              className="text-gray-600 hover:text-gray-950 dark:text-gray-400 dark:hover:text-white hover:underline"
            >
              Live ↗
            </a>
          )}
          {project.githubUrl ? (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => sounds.play('tick')}
              className="text-gray-400 hover:text-gray-950 dark:text-gray-500 dark:hover:text-white hover:underline"
            >
              GitHub ↗
            </a>
          ) : (
            <span className="text-gray-400 dark:text-gray-600">
              Private
            </span>
          )}
        </div>
      </div>
    </SpotlightCard>
  )
}

export default function ProjectShowcase({ onOpenCaseStudy }) {
  const featuredProjects = projects.filter((p) => p.featured)
  const moreProjects = projects.filter((p) => !p.featured)
  const [showMore, setShowMore] = useState(false)
  const [hasExpanded, setHasExpanded] = useState(false)

  const handleToggleMore = () => {
    sounds.play('toggle')
    if (!hasExpanded) {
      setHasExpanded(true)
    }
    setShowMore((prev) => !prev)
  }

  return (
    <section id="projects" className="py-14 sm:py-20">
      <div className="mb-10 flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Selected Work
          </span>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-gray-950 sm:text-3xl dark:text-white">
            Featured Full-Stack &amp; AI Products
          </h2>
        </div>
        <span className="font-mono text-xs text-gray-500 dark:text-gray-400">
          {featuredProjects.length} Featured · {projects.length} Total
        </span>
      </div>

      {/* Grid of Featured Projects (2-Column Formation) */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {featuredProjects.map((project, idx) => (
          <ProjectCard
            key={project.id}
            project={project}
            priority={idx < 2}
            onOpenCaseStudy={onOpenCaseStudy}
          />
        ))}
      </div>

      {/* ── "See more projects" Expandable Trigger & Accordion ── */}
      {moreProjects.length > 0 && (
        <div className="mt-10">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleToggleMore}
              aria-expanded={showMore}
              aria-controls="more-projects-panel"
              className="group inline-flex items-center gap-2.5 rounded-full border border-gray-200 bg-white px-5 py-2.5 font-mono text-xs font-medium text-gray-800 shadow-2xs transition-all hover:border-gray-400 hover:text-gray-950 active:scale-95 dark:border-gray-800 dark:bg-[#121318] dark:text-gray-200 dark:hover:border-gray-600 dark:hover:text-white cursor-pointer"
            >
              <span>{showMore ? 'Show fewer projects' : 'See more projects'}</span>
              <span className="rounded-full border border-gray-200 bg-gray-100 px-2 py-0.5 text-[10px] font-semibold text-gray-600 dark:border-gray-700 dark:bg-gray-800/80 dark:text-gray-300">
                +{moreProjects.length}
              </span>
              <svg
                className={`h-3.5 w-3.5 text-gray-400 transition-transform duration-300 group-hover:text-gray-950 dark:text-gray-500 dark:group-hover:text-white ${
                  showMore ? 'rotate-180' : ''
                }`}
                viewBox="0 0 16 16"
                fill="none"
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
                ? 'grid-rows-[1fr] opacity-100 mt-8'
                : 'grid-rows-[0fr] opacity-0 mt-0 pointer-events-none'
            }`}
          >
            <div className="overflow-hidden">
              {hasExpanded && (
                <div className="pt-2">
                  <div className="mb-4 flex items-center justify-between border-b border-gray-200/80 pb-2.5 font-mono text-[11px] uppercase tracking-wider text-gray-400 dark:border-gray-800/80 dark:text-gray-500">
                    <span>More Projects — Archive &amp; Mobile Systems</span>
                    <span>{moreProjects.length} {moreProjects.length === 1 ? 'Additional Build' : 'Additional Builds'}</span>
                  </div>
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    {moreProjects.map((project) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        priority={false}
                        onOpenCaseStudy={onOpenCaseStudy}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
