import { useEffect, useRef, useState } from 'react'
import { terminalCommands } from '../portfolioData'
import { sounds } from '../utils/audio'

export default function TerminalOverlay({ isOpen, onClose, onLaunchGame, onReplayIntro }) {
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([
    { type: 'system', text: 'Archie Dev Terminal [v2.5.0]' },
    { type: 'system', text: 'Type "help" to view available commands or "play" to enter the Cyber Air Hockey arcade.' },
  ])
  const inputRef = useRef(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 60)
    }
  }, [isOpen])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [history])

  const handleCommand = (e) => {
    e.preventDefault()
    const trimmed = input.trim().toLowerCase()
    if (!trimmed) return

    sounds.play('tick')
    const newHistory = [...history, { type: 'user', text: `$ ${input}` }]

    if (trimmed === 'clear') {
      setHistory([])
      setInput('')
      return
    }

    if (trimmed === 'play' || trimmed === 'game' || trimmed === 'arcade') {
      newHistory.push({
        type: 'output',
        text: '[System] Launching Cyber Air Hockey Arcade...\nInitializing arena physics engine...',
      })
      sounds.play('chime')
      setHistory(newHistory)
      setInput('')
      setTimeout(() => {
        onLaunchGame?.()
      }, 600)
      return
    }

    if (trimmed === 'intro' || trimmed === 'splash' || trimmed === 'replay') {
      newHistory.push({
        type: 'output',
        text: '[System] Replaying cinematic intro animation...',
      })
      sounds.play('chime')
      setHistory(newHistory)
      setInput('')
      setTimeout(() => {
        onClose()
        onReplayIntro?.()
      }, 400)
      return
    }

    if (terminalCommands[trimmed]) {
      newHistory.push({ type: 'output', text: terminalCommands[trimmed] })
    } else {
      newHistory.push({
        type: 'error',
        text: `Command not found: "${trimmed}". Type "help" or "play" for valid commands.`,
      })
      sounds.play('droplet')
    }

    setHistory(newHistory)
    setInput('')
  }

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Developer Terminal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
    >
      {/* Frosted Dimmed Backdrop */}
      <div
        className="fixed inset-0 bg-black/55 backdrop-blur-md transition-opacity"
        onClick={onClose}
      />

      {/* macOS Frosted Obsidian Glass Sheet */}
      <div className="relative z-10 flex h-[480px] max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-[26px] border border-white/14 bg-[#0c0c10]/86 p-5 text-[#f5f5f7] backdrop-blur-2xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_25px_60px_-15px_rgba(0,0,0,0.8)]">
        {/* Top Chrome Bar */}
        <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close terminal"
              title="Close terminal (Esc)"
              className="h-3 w-3 cursor-pointer rounded-full bg-[#ff5f57]/85 transition-opacity hover:opacity-100"
            />
            <span className="h-3 w-3 rounded-full bg-white/15" />
            <span className="h-3 w-3 rounded-full bg-white/15" />
            <span className="ml-2 font-mono text-xs text-white/55">
              archie@lupon-davao: ~ (cli)
            </span>
          </div>

          <div className="flex items-center gap-2.5 text-[11px] text-white/50">
            <button
              type="button"
              onClick={() => {
                sounds.play('chime')
                onLaunchGame?.()
              }}
              className="cursor-pointer rounded-full border border-white/12 bg-white/[0.07] px-2.5 py-0.5 font-medium text-[#34c759] transition-colors hover:bg-white/[0.13]"
            >
              ▶ Play Arcade
            </button>
            <kbd className="rounded-md border border-white/10 bg-white/[0.05] px-1.5 py-0.5 font-mono text-[10px] text-white/55">
              Esc
            </kbd>
          </div>
        </div>

        {/* Console Log Area */}
        <div className="flex-1 overflow-y-auto py-3.5 font-mono text-[12.5px] leading-relaxed">
          {history.map((item, i) => (
            <div
              key={i}
              className={`mb-2 whitespace-pre-wrap ${
                item.type === 'user'
                  ? 'font-semibold text-white'
                  : item.type === 'error'
                  ? 'italic text-white/55'
                  : item.type === 'system'
                  ? 'text-white/50'
                  : 'text-white/85'
              }`}
            >
              {item.text}
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        {/* Input Prompt Row */}
        <form onSubmit={handleCommand} className="flex items-center gap-2 border-t border-white/10 pt-3.5">
          <span className="font-mono text-xs font-semibold text-[#f5f5f7]">
            visitor@archie:~$
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type play, help, projects, stack..."
            className="flex-1 bg-transparent font-mono text-xs text-white placeholder:text-white/35 focus:outline-none"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck="false"
          />
        </form>
      </div>
    </div>
  )
}
