import { useEffect, useRef, useState } from 'react'
import { sounds } from '../utils/audio'

const TARGET_TEXT = 'generative AI projects.'
const NARROW_CHARS = 'ijlt1!:|/'
const STANDARD_CHARS = 'AIabcdefgknopqrsuvyz023456789*+?'

const pickScrambleGlyph = (char) => {
  const pool = /[ijltrI.]/.test(char) ? NARROW_CHARS : STANDARD_CHARS
  return pool[Math.floor(Math.random() * pool.length)]
}

const WORD_GROUPS = (() => {
  const groups = []
  let cursor = 0
  for (const word of TARGET_TEXT.split(' ')) {
    const start = cursor
    cursor += word.length + 1
    groups.push({ word, start })
  }
  return groups
})()

export default function ScrambleHeadlineText({ isIntroGliding = false, isIntroDone = true }) {
  const [displayText, setDisplayText] = useState(TARGET_TEXT)
  const [isHovered, setIsHovered] = useState(false)
  const rafRef = useRef(null)
  const frameCountRef = useRef(0)

  useEffect(() => {
    if (isHovered && isIntroDone) {
      // High-speed 60fps hacker scramble loop
      const runScramble = () => {
        const textArr = TARGET_TEXT.split('')
        const scrambled = textArr
          .map((char) => {
            if (char === ' ') return ' '
            return Math.random() < 0.75 ? pickScrambleGlyph(char) : char
          })
          .join('')

        setDisplayText(scrambled)

        // Rapid crisp typewriter typing clicks
        frameCountRef.current++
        if (sounds.enabled && frameCountRef.current % 2 === 0) {
          sounds.play('typeClick')
        }

        rafRef.current = requestAnimationFrame(runScramble)
      }

      rafRef.current = requestAnimationFrame(runScramble)
    } else {
      // Instantly cancel frame and lock back to static clean text
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      setDisplayText(TARGET_TEXT)
    }

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
    }
  }, [isHovered, isIntroDone])

  return (
    <span
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      className="inline-block cursor-pointer select-none font-sans font-semibold tracking-[-0.018em] text-[#1d1d1f] transition-colors dark:text-[#f5f5f7]"
      title="Hover over me!"
    >
      {!isIntroDone ? (
        <span className="inline">
          <span
            className={`inline-block transition-all duration-700 delay-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isIntroGliding ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'
            }`}
          >
            generative
          </span>{' '}
          <span
            id="hero-ai-target"
            className="inline-block font-semibold opacity-0"
          >
            AI
          </span>{' '}
          <span
            className={`inline-block transition-all duration-700 delay-150 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isIntroGliding ? 'translate-x-0 opacity-100' : 'translate-x-2 opacity-0'
            }`}
          >
            projects.
          </span>
        </span>
      ) : (
        <>
          <span className="sr-only">{TARGET_TEXT}</span>
          <span aria-hidden="true">
            {WORD_GROUPS.map((group, wordIdx) => (
              <span key={group.start}>
                {wordIdx > 0 ? ' ' : null}
                <span className="inline-block whitespace-nowrap">
                  {group.word.split('').map((targetChar, charIdx) => {
                    const globalIdx = group.start + charIdx
                    return (
                      <span key={globalIdx} className="relative inline-flex justify-center">
                        <span className="invisible">{targetChar}</span>
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                          {displayText[globalIdx] ?? targetChar}
                        </span>
                      </span>
                    )
                  })}
                </span>
              </span>
            ))}
          </span>
        </>
      )}
    </span>
  )
}
