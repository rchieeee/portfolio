import { useEffect, useState } from 'react'
import { profile, socials } from '../portfolioData'
import { sounds } from '../utils/audio'
import Magnetic from './Magnetic'
import ScrollTypeText from './ScrollTypeText'

export default function ContactSection() {
  const [copied, setCopied] = useState(false)
  const [manilaTime, setManilaTime] = useState('')
  const [gcashCopied, setGcashCopied] = useState(false)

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
    return () => clearInterval(timer)
  }, [])

  const handleCopyGcash = () => {
    try {
      navigator.clipboard.writeText('+639635272862')
    } catch {}
    sounds.play('success')
    setGcashCopied(true)
    setTimeout(() => setGcashCopied(false), 2500)
  }

  const handleCopyEmail = () => {
    try {
      navigator.clipboard.writeText(profile.email)
    } catch {}
    sounds.play('success')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const scrollToTop = () => {
    sounds.play('tick')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section
      id="contact"
      className="border-t border-black/[0.08] pt-16 pb-16 sm:pt-24 dark:border-white/[0.1]"
    >
      <div className="max-w-2xl">
        <span className="apple-eyebrow block">
          contact
        </span>
        <h2 className="mt-2 text-[clamp(1.85rem,4vw,2.75rem)] font-semibold tracking-[-0.036em] leading-[1.05] text-[#1d1d1f] dark:text-[#f5f5f7]">
          <ScrollTypeText text="let's build something remarkable." />
        </h2>
        <p className="mt-3.5 text-[16px] leading-[1.55] text-[#6e6e73] dark:text-[#a1a1a6]">
          Available for freelance builds, product engineering contracts, and remote full-stack roles. Share what you&apos;re building — I usually reply within 2 hours.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-2.5 sm:gap-3">
          <Magnetic strength={0.22} maxOffset={5.5}>
            <a
              href={`https://mail.google.com/mail/?view=cm&fs=1&to=${profile.email}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => sounds.play('press')}
              className="apple-pill-primary group inline-flex items-center gap-2 px-6 py-3 text-[13.5px] sm:py-3.5 sm:text-[14px]"
            >
              <span>start a project</span>
              <span className="arrow-shear" aria-hidden="true">↗</span>
            </a>
          </Magnetic>

          <Magnetic strength={0.22} maxOffset={5.5}>
            <a
              href={profile.cvUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => sounds.play('press')}
              className="apple-pill-secondary group inline-flex items-center gap-2 px-5 py-3 text-[13.5px] sm:py-3.5 sm:text-[14px]"
              title="View Archie's CV on Google Docs"
            >
              <span>resume</span>
              <span className="arrow-shear" aria-hidden="true">↗</span>
            </a>
          </Magnetic>

          <Magnetic strength={0.22} maxOffset={5.5}>
            <button
              type="button"
              onClick={handleCopyEmail}
              className={`apple-pill-secondary inline-flex items-center gap-2 px-5 py-3 text-[13.5px] sm:py-3.5 sm:text-[14px] cursor-pointer ${
                copied
                  ? 'copy-pill-confirmed !border-[#1d1d1f]/25 !bg-[#1d1d1f] !text-white dark:!border-white/30 dark:!bg-white dark:!text-[#09090b]'
                  : ''
              }`}
            >
              {copied && (
                <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    className="copy-check-path"
                    d="M3.2 8.4L6.5 11.6L12.8 4.8"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              <span>{copied ? 'email copied' : 'copy email'}</span>
            </button>
          </Magnetic>

          <Magnetic strength={0.22} maxOffset={5.5}>
            <button
              type="button"
              onClick={handleCopyGcash}
              className={`apple-pill-secondary inline-flex items-center gap-2 px-5 py-3 text-[13.5px] sm:py-3.5 sm:text-[14px] cursor-pointer ${
                gcashCopied
                  ? 'copy-pill-confirmed !border-[#1d1d1f]/25 !bg-[#1d1d1f] !text-white dark:!border-white/30 dark:!bg-white dark:!text-[#09090b]'
                  : ''
              }`}
              title="Copy GCash Number: +639635272862"
            >
              {gcashCopied && (
                <svg className="h-3.5 w-3.5 shrink-0" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path
                    className="copy-check-path"
                    d="M3.2 8.4L6.5 11.6L12.8 4.8"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
              <span>{gcashCopied ? 'GCash copied (+639635272862)' : 'token fund'}</span>
            </button>
          </Magnetic>
        </div>
      </div>

      {/* Minimal 1-Line Monochrome Apple Footer */}
      <div className="mt-16 flex flex-col gap-4 border-t border-black/[0.08] pt-7 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.1]">
        <div className="text-[12.5px] font-medium text-[#86868b] tabular-nums dark:text-[#6e6e73]">
          © {new Date().getFullYear()} {profile.name} · Davao, PH · {manilaTime || '12:00:00'} UTC+8
        </div>

        <div className="flex flex-wrap items-center gap-5 text-[13px] font-medium">
          <div className="flex flex-wrap items-center gap-4 text-[#6e6e73] dark:text-[#a1a1a6]">
            {socials.map((s) => (
              <a
                key={s.label}
                href={s.url}
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-[#1d1d1f] dark:hover:text-[#f5f5f7]"
              >
                {s.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={scrollToTop}
              className="text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-[#f5f5f7] cursor-pointer"
              title="Back to top"
            >
              top ↑
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
