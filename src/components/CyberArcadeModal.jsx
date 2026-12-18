import QRCode from 'qrcode'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { sounds } from '../utils/audio'
import {
  fetchRemoteLeaderboard,
  getCombinedLeaderboard,
  getStoredPlayerName,
  getStoredPlayerWins,
  incrementPlayerWins,
  savePlayerName,
  syncWinToFirebase,
} from '../utils/leaderboardService'
import {
  clearChallenge,
  createRoom,
  joinRoom,
  leaveRoom,
  sendChallenge,
  subscribeChallengeStatus,
  subscribeRoom,
} from '../utils/multiplayerArenaService'
import { HOCKEY_DIFFICULTIES as DIFFICULTIES, interpolate, remotionSpring } from '../utils/springMotion'
import CyberHockey3DArena from './CyberHockey3DArena'

function RemotionSpringBox({ children, className = '' }) {
  const [style, setStyle] = useState({
    opacity: 0,
    transform: 'translate3d(0, 14px, 0) scale(0.92)',
  })

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      setStyle({ opacity: 1, transform: 'none' })
      return undefined
    }

    let frame = 0
    let rafId = 0
    const tick = () => {
      frame += 1
      const spr = remotionSpring(frame, 60, { stiffness: 190, damping: 16, mass: 0.9 })
      const ty = interpolate(spr, [0, 1], [16, 0])
      const scale = 0.9 + spr * 0.1
      const opacity = Math.min(1, frame / 8)
      setStyle({
        opacity,
        transform: `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`,
      })
      if (frame < 38) {
        rafId = requestAnimationFrame(tick)
      }
    }
    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <div style={style} className={className}>
      {children}
    </div>
  )
}

export default function CyberArcadeModal({
  isOpen,
  onClose,
  theme,
  visitorId = '',
  onlineVisitors = [],
  autoJoinCode = null,
  autoJoinedRoom = null,
  onConsumeAutoJoin,
  onPlayerNameChange,
  onStatusChange,
}) {
  const nameInputRef = useRef(null)
  const frameRef = useRef(null)

  const [isDark, setIsDark] = useState(() => {
    if (typeof document === 'undefined') return false
    return document.documentElement.classList.contains('dark') || theme === 'dark'
  })

  useEffect(() => {
    const checkDark = () => {
      setIsDark(document.documentElement.classList.contains('dark') || theme === 'dark')
    }
    checkDark()
    const observer = new MutationObserver(checkDark)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] })
    return () => observer.disconnect()
  }, [theme])

  // Lock page scrollbar cleanly whenever Arcade Modal is open (removes right scrollbar distraction)
  useEffect(() => {
    if (!isOpen) return undefined
    const html = document.documentElement
    const body = document.body
    const prevHtmlOverflow = html.style.overflow
    const prevBodyOverflow = body.style.overflow
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prevHtmlOverflow
      body.style.overflow = prevBodyOverflow
    }
  }, [isOpen])

  const [playerName, setPlayerName] = useState(() => getStoredPlayerName())
  const [playerWins, setPlayerWins] = useState(() => getStoredPlayerWins())
  const [nameError, setNameError] = useState(false)

  const [lobbyTab, setLobbyTab] = useState('ai') // 'ai' | 'online'
  const [difficulty, setDifficulty] = useState('balanced')
  const [cameraView, setCameraView] = useState('3d')
  const [isFullscreen, setIsFullscreen] = useState(false)

  // Arena Mode & Active 1v1 Session
  const [arenaMode, setArenaMode] = useState('ai') // 'ai' | 'host' | 'guest'
  const [activeRoomCode, setActiveRoomCode] = useState(null)
  const [opponentName, setOpponentName] = useState('Archie AI')

  // Online Lobby UI State
  const [hostedRoom, setHostedRoom] = useState(null) // { code, inviteUrl }
  const [qrDataUrl, setQrDataUrl] = useState('')
  const [inviteCopied, setInviteCopied] = useState(false)
  const [joinCodeInput, setJoinCodeInput] = useState('')
  const [onlineError, setOnlineError] = useState('')
  const [onlineLoading, setOnlineLoading] = useState(false)
  const [pendingChallenge, setPendingChallenge] = useState(null) // { toId, toName, roomCode }

  // Match Telemetry
  const [playerScore, setPlayerScore] = useState(0)
  const [aiScore, setAiScore] = useState(0)
  const [rallyCount, setRallyCount] = useState(0)
  const [puckKmh, setPuckKmh] = useState(78)
  const [matchToken, setMatchToken] = useState(0)
  const [webglError, setWebglError] = useState(false)

  // 'lobby' | 'playing' | 'scored' | 'gameover' | 'leaderboard'
  const [gameState, setGameState] = useState('lobby')
  const [winner, setWinner] = useState(null) // 'player' | 'ai'
  const [scoreBanner, setScoreBanner] = useState(null)
  const [remoteLeaderboard, setRemoteLeaderboard] = useState(null)

  const difficultyRef = useRef(difficulty)
  const playerNameRef = useRef(playerName)
  const arenaModeRef = useRef(arenaMode)
  const activeRoomCodeRef = useRef(activeRoomCode)
  useEffect(() => {
    difficultyRef.current = difficulty
  }, [difficulty])
  useEffect(() => {
    playerNameRef.current = playerName
  }, [playerName])
  useEffect(() => {
    arenaModeRef.current = arenaMode
  }, [arenaMode])
  useEffect(() => {
    activeRoomCodeRef.current = activeRoomCode
  }, [activeRoomCode])

  const isNameValid = playerName.trim().length >= 2

  // Sync native Fullscreen changes back to React state
  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false)
      }
    }
    document.addEventListener('fullscreenchange', handleFsChange)
    return () => document.removeEventListener('fullscreenchange', handleFsChange)
  }, [isFullscreen])

  const toggleFullscreen = async () => {
    sounds.play('tick')
    const next = !isFullscreen
    setIsFullscreen(next)
    try {
      if (next && frameRef.current?.requestFullscreen) {
        await frameRef.current.requestFullscreen()
      } else if (!next && document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen()
      }
    } catch {}
  }

  // Inform App presence heartbeat whether playing or browsing lobby
  useEffect(() => {
    onStatusChange?.(gameState === 'playing' || gameState === 'scored' ? 'playing' : 'in arcade')
  }, [gameState, onStatusChange])

  // Fetch leaderboard
  useEffect(() => {
    if (isOpen) {
      fetchRemoteLeaderboard().then((data) => {
        if (data) setRemoteLeaderboard(data)
      })
    }
  }, [isOpen, gameState])

  // Generate QR code whenever hostedRoom updates
  useEffect(() => {
    if (!hostedRoom?.inviteUrl) {
      setQrDataUrl('')
      return undefined
    }
    let cancelled = false
    QRCode.toDataURL(hostedRoom.inviteUrl, {
      width: 176,
      margin: 1,
      color: { dark: '#111113', light: '#ffffff' },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [hostedRoom])

  // Auto-join from invite link (?join=CODE) or accepted challenge
  useEffect(() => {
    if (!isOpen || (!autoJoinCode && !autoJoinedRoom)) return

    let active = true
    const runJoin = async () => {
      const effectiveName = playerNameRef.current.trim() || 'Challenger'
      if (autoJoinedRoom) {
        setArenaMode('guest')
        setActiveRoomCode(autoJoinedRoom.code)
        setOpponentName(autoJoinedRoom.hostName || 'Host')
        setHostedRoom(null)
        setPendingChallenge(null)
        setPlayerScore(0)
        setAiScore(0)
        setRallyCount(0)
        setWinner(null)
        setScoreBanner(null)
        setMatchToken((t) => t + 1)
        setGameState('playing')
        sounds.play('chime')
        onConsumeAutoJoin?.()
        return
      }

      if (autoJoinCode) {
        setLobbyTab('online')
        setOnlineLoading(true)
        setOnlineError('')
        const res = await joinRoom(autoJoinCode, visitorId, effectiveName)
        if (!active) return
        setOnlineLoading(false)
        onConsumeAutoJoin?.()
        if (res.error) {
          setOnlineError(res.error)
          setJoinCodeInput(autoJoinCode)
        } else {
          setArenaMode('guest')
          setActiveRoomCode(res.code)
          setOpponentName(res.room?.hostName || 'Host')
          setHostedRoom(null)
          setPendingChallenge(null)
          setPlayerScore(0)
          setAiScore(0)
          setRallyCount(0)
          setWinner(null)
          setScoreBanner(null)
          setMatchToken((t) => t + 1)
          setGameState('playing')
          sounds.play('chime')
        }
      }
    }

    runJoin()
    return () => {
      active = false
    }
  }, [isOpen, autoJoinCode, autoJoinedRoom, visitorId, onConsumeAutoJoin])

  // Monitor waiting room / pending challenge until guest joins
  const watchedRoomCode = hostedRoom?.code || pendingChallenge?.roomCode || (arenaMode !== 'ai' ? activeRoomCode : null)
  useEffect(() => {
    if (!isOpen || !watchedRoomCode) return undefined

    return subscribeRoom(watchedRoomCode, (room) => {
      if (!room) return
      if (room.status === 'playing' && room.guestId && gameState === 'lobby') {
        setHostedRoom(null)
        setPendingChallenge(null)
        setArenaMode('host')
        setActiveRoomCode(room.code)
        setOpponentName(room.guestName || 'Challenger')
        setPlayerScore(0)
        setAiScore(0)
        setRallyCount(0)
        setWinner(null)
        setScoreBanner(null)
        setMatchToken((t) => t + 1)
        setGameState('playing')
        sounds.play('chime')
      } else if (room.status === 'ended' && arenaModeRef.current !== 'ai' && gameState !== 'lobby' && gameState !== 'gameover') {
        setOnlineError('Opponent left the 1v1 match.')
        setLobbyTab('online')
        setArenaMode('ai')
        setActiveRoomCode(null)
        setGameState('lobby')
      }
    })
  }, [isOpen, watchedRoomCode, gameState])

  // Monitor outgoing direct challenge status (declined / canceled)
  useEffect(() => {
    if (!isOpen || !pendingChallenge?.toId) return undefined

    return subscribeChallengeStatus(pendingChallenge.toId, (ch) => {
      if (!ch) return
      if (ch.status === 'declined') {
        setOnlineError(`${pendingChallenge.toName} declined the challenge.`)
        setPendingChallenge(null)
        clearChallenge(pendingChallenge.toId)
      }
    })
  }, [isOpen, pendingChallenge])

  const cleanupMultiplayerSession = useCallback(() => {
    if (hostedRoom?.code) leaveRoom(hostedRoom.code)
    if (pendingChallenge?.toId) clearChallenge(pendingChallenge.toId)
    if (pendingChallenge?.roomCode) leaveRoom(pendingChallenge.roomCode)
    if (activeRoomCodeRef.current) leaveRoom(activeRoomCodeRef.current)
    setHostedRoom(null)
    setPendingChallenge(null)
    setActiveRoomCode(null)
    setArenaMode('ai')
  }, [hostedRoom, pendingChallenge])

  const handleCloseModal = () => {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {})
    }
    setIsFullscreen(false)
    cleanupMultiplayerSession()
    onClose()
  }

  const recordWin = useCallback(() => {
    const newWins = incrementPlayerWins()
    setPlayerWins(newWins)
    syncWinToFirebase(playerNameRef.current || 'Player', newWins, difficultyRef.current)
    fetchRemoteLeaderboard().then((data) => {
      if (data) setRemoteLeaderboard(data)
    })
  }, [])

  const startAiMatch = useCallback((newDiff = null) => {
    if (newDiff) {
      setDifficulty(newDiff)
      difficultyRef.current = newDiff
    }
    setArenaMode('ai')
    setActiveRoomCode(null)
    setOpponentName('Archie AI')
    setPlayerScore(0)
    setAiScore(0)
    setRallyCount(0)
    setPuckKmh(78)
    setWinner(null)
    setScoreBanner(null)
    setWebglError(false)
    setMatchToken((t) => t + 1)
    setGameState('playing')
    sounds.play('chime')
  }, [])

  const handleRematch = useCallback(() => {
    setPlayerScore(0)
    setAiScore(0)
    setRallyCount(0)
    setPuckKmh(78)
    setWinner(null)
    setScoreBanner(null)
    setMatchToken((t) => t + 1)
    setGameState('playing')
    sounds.play('chime')
  }, [])

  const handleStartMatchClick = useCallback(() => {
    if (!playerName.trim() || playerName.trim().length < 2) {
      setNameError(true)
      sounds.play('droplet')
      nameInputRef.current?.focus()
      return
    }
    setNameError(false)
    startAiMatch()
  }, [playerName, startAiMatch])

  const handleScoreEvent = useCallback(
    (evt) => {
      if (!evt) return
      if (evt.resumePlay) {
        setScoreBanner(null)
        setGameState('playing')
        return
      }
      setPlayerScore(evt.playerScore)
      setAiScore(evt.aiScore)
      setRallyCount(0)

      if (evt.isGameOver) {
        setScoreBanner(null)
        setWinner(evt.winner)
        setGameState('gameover')
        if (evt.winner === 'player' && arenaModeRef.current === 'ai') {
          recordWin()
        }
      } else {
        setGameState('scored')
        const oppLabel = arenaModeRef.current === 'ai' ? 'ARCHIE AI SCORED!' : 'OPPONENT SCORED!'
        setScoreBanner(evt.scorer === 'player' ? 'GOAL · POINT FOR YOU!' : oppLabel)
      }
    },
    [recordWin]
  )

  const handleStatsUpdate = useCallback(({ rally, puckKmh: kmh }) => {
    setRallyCount(rally)
    setPuckKmh(kmh)
  }, [])

  const handleNameChange = (e) => {
    const val = e.target.value.slice(0, 18)
    setPlayerName(val)
    if (val.trim().length >= 2) {
      setNameError(false)
    }
    savePlayerName(val)
    onPlayerNameChange?.(val)
  }

  const handleCreatePrivateLobby = async () => {
    const cleanName = playerName.trim() || 'Host'
    setOnlineError('')
    setOnlineLoading(true)
    const res = await createRoom(visitorId, cleanName)
    setOnlineLoading(false)
    if (res.error) {
      setOnlineError(res.error)
      return
    }
    sounds.play('chime')
    setHostedRoom({ code: res.code, inviteUrl: res.inviteUrl })
  }

  const handleJoinByCode = async (e) => {
    e?.preventDefault()
    const cleanCode = joinCodeInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
    if (cleanCode.length < 4) {
      setOnlineError('Enter a valid 6-character lobby code.')
      return
    }
    const cleanName = playerName.trim() || 'Challenger'
    setOnlineError('')
    setOnlineLoading(true)
    const res = await joinRoom(cleanCode, visitorId, cleanName)
    setOnlineLoading(false)
    if (res.error) {
      setOnlineError(res.error)
      return
    }
    setArenaMode('guest')
    setActiveRoomCode(res.code)
    setOpponentName(res.room?.hostName || 'Host')
    setHostedRoom(null)
    setPendingChallenge(null)
    setPlayerScore(0)
    setAiScore(0)
    setRallyCount(0)
    setWinner(null)
    setScoreBanner(null)
    setMatchToken((t) => t + 1)
    setGameState('playing')
    sounds.play('chime')
  }

  const handleChallengeVisitor = async (targetVisitor) => {
    const cleanName = playerName.trim() || 'Challenger'
    setOnlineError('')
    setOnlineLoading(true)
    const res = await sendChallenge({
      fromId: visitorId,
      fromName: cleanName,
      toId: targetVisitor.id,
      toName: targetVisitor.name,
    })
    setOnlineLoading(false)
    if (res.error) {
      setOnlineError(res.error)
      return
    }
    sounds.play('chime')
    setPendingChallenge({
      toId: targetVisitor.id,
      toName: targetVisitor.name,
      roomCode: res.roomCode,
    })
  }

  const handleCopyInviteLink = () => {
    if (!hostedRoom?.inviteUrl) return
    try {
      navigator.clipboard?.writeText(hostedRoom.inviteUrl)
    } catch {}
    sounds.play('success')
    setInviteCopied(true)
    setTimeout(() => setInviteCopied(false), 2000)
  }

  const currentDiffLabel = DIFFICULTIES.find((d) => d.id === difficulty)?.label || 'Balanced'
  const sortedLeaderboard = useMemo(() => {
    return getCombinedLeaderboard(playerName, playerWins, currentDiffLabel, remoteLeaderboard)
  }, [playerName, playerWins, currentDiffLabel, remoteLeaderboard])

  const currentRank = sortedLeaderboard.findIndex((e) => e.isCurrent) + 1
  const prevRankPlayer = currentRank > 1 ? sortedLeaderboard[currentRank - 2] : null
  const winsToClimb = prevRankPlayer ? Math.max(1, prevRankPlayer.wins - playerWins + 1) : 0
  const topPlayer = sortedLeaderboard.length > 0 && sortedLeaderboard[0].wins > 0 ? sortedLeaderboard[0] : null

  if (!isOpen) return null

  const inArena = gameState === 'playing' || gameState === 'scored' || gameState === 'gameover'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cyber Air Hockey 3D WebGL Arena"
      className={`fixed inset-0 z-50 flex items-center justify-center ${isFullscreen ? 'p-0' : 'p-3 sm:p-5'}`}
    >
      {/* Dimmed Frosted Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-lg transition-opacity dark:bg-black/88"
        onClick={isFullscreen ? undefined : handleCloseModal}
      />

      {/* Apple Liquid Glass Arcade Container */}
      <div
        ref={frameRef}
        className={`apple-glass-bar tour-modal-enter relative z-10 flex flex-col overflow-hidden bg-white/94 text-[#1d1d1f] shadow-2xl dark:bg-[#101116]/96 dark:text-[#f5f5f7] ${
          isFullscreen
            ? 'h-screen w-screen max-h-none max-w-none rounded-none border-0'
            : 'max-h-[94vh] w-full max-w-xl sm:max-w-2xl rounded-[28px] border border-black/[0.08] dark:border-white/[0.14]'
        }`}
      >
        {/* Top Glass Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.07] px-4 py-3 sm:px-6 dark:border-white/[0.09]">
          <div className="flex items-center gap-2.5">
            <span className="h-2 w-2 rounded-full bg-[#34c759] shadow-[0_0_8px_rgba(52,199,89,0.65)] animate-pulse" />
            <h2 className="text-[14px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-[#f5f5f7]">
              Cyber Air Hockey
            </h2>
            <span className="apple-glass-chip hidden sm:inline-block rounded-full px-2.5 py-0.5 text-[10.5px] font-medium text-[#515158] dark:text-[#a1a1aa]">
              3D WebGL Arena
            </span>
          </div>

          <div className="flex items-center gap-2">
            {inArena && (
              <div className="apple-segmented inline-flex items-center" role="group" aria-label="Camera perspective">
                {[
                  { id: '3d', label: '3D' },
                  { id: 'top', label: 'Top' },
                ].map((view) => (
                  <button
                    key={view.id}
                    type="button"
                    onClick={() => {
                      sounds.play('tick')
                      setCameraView(view.id)
                    }}
                    className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-all ${
                      cameraView === view.id
                        ? 'bg-[#1d1d1f] text-white shadow-xs dark:bg-white dark:text-[#09090b]'
                        : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f7]'
                    }`}
                  >
                    {view.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={toggleFullscreen}
              className="apple-glass-well inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-[11.5px] font-medium text-[#1d1d1f] hover:bg-black/[0.06] dark:text-[#f5f5f7] dark:hover:bg-white/[0.12]"
              title={isFullscreen ? 'Exit Full Screen' : 'Full Screen Mode'}
            >
              <span>{isFullscreen ? 'Exit Full' : 'Full Screen'}</span>
            </button>

            {gameState === 'leaderboard' ? (
              <button
                type="button"
                onClick={() => {
                  sounds.play('tick')
                  setGameState('lobby')
                }}
                className="apple-glass-well cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium text-[#1d1d1f] hover:bg-black/[0.06] dark:text-[#f5f5f7] dark:hover:bg-white/[0.12]"
              >
                Lobby
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  sounds.play('tick')
                  setGameState('leaderboard')
                }}
                className="apple-glass-well cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium text-[#1d1d1f] hover:bg-black/[0.06] dark:text-[#f5f5f7] dark:hover:bg-white/[0.12]"
                title="View Arena Leaderboard"
              >
                Board
              </button>
            )}

            <button
              type="button"
              onClick={handleCloseModal}
              className="apple-glass-well cursor-pointer rounded-full p-1.5 text-[#515158] hover:text-[#1d1d1f] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f7]"
              aria-label="Close Arcade"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        {/* ── 1. LOBBY SCREEN (Solo AI & Live 1v1 Multiplayer) ── */}
        {gameState === 'lobby' && (
          <div className="flex flex-1 flex-col justify-between space-y-5 overflow-y-auto p-5 sm:p-6">
            <div className="space-y-4">
              {/* Challenger Name Input */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[12px]">
                  <label className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                    Challenger Name
                  </label>
                  {nameError ? (
                    <span className="font-medium text-rose-600 dark:text-rose-400">
                      Enter at least 2 letters
                    </span>
                  ) : (
                    <span className="text-[11px] text-[#86868b] dark:text-[#6e6e73]">
                      Your Wins: <strong className="text-[#1d1d1f] dark:text-[#f5f5f7]">{playerWins}</strong>
                    </span>
                  )}
                </div>
                <div className="relative">
                  <input
                    ref={nameInputRef}
                    type="text"
                    value={playerName}
                    onChange={handleNameChange}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && lobbyTab === 'ai') handleStartMatchClick()
                    }}
                    maxLength={18}
                    placeholder="Type your name or handle..."
                    className={`w-full rounded-[16px] border px-4 py-2.5 text-[13.5px] transition-all focus:outline-none ${
                      nameError
                        ? 'border-rose-500 bg-rose-50/40 text-rose-950 dark:bg-rose-950/20 dark:text-white'
                        : 'border-black/[0.1] bg-black/[0.03] text-[#1d1d1f] placeholder-[#86868b] focus:border-[#1d1d1f] dark:border-white/[0.14] dark:bg-white/[0.06] dark:text-[#f5f5f7] dark:focus:border-white'
                    }`}
                  />
                  <span className="absolute right-3.5 top-3 text-[11px] text-[#86868b] tabular-nums">
                    {playerName.length}/18
                  </span>
                </div>
              </div>

              {/* Mode Switcher: Solo AI vs Live 1v1 Multiplayer */}
              <div className="apple-segmented grid grid-cols-2 gap-1" role="tablist">
                {[
                  { id: 'ai', label: 'vs Archie AI' },
                  { id: 'online', label: `1v1 Online${onlineVisitors.length > 0 ? ` (${onlineVisitors.length})` : ''}` },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={lobbyTab === t.id}
                    onClick={() => {
                      sounds.play('tick')
                      setLobbyTab(t.id)
                      setOnlineError('')
                    }}
                    className={`cursor-pointer rounded-full py-2 text-[12.5px] font-medium transition-all ${
                      lobbyTab === t.id
                        ? 'bg-[#1d1d1f] text-white shadow-xs dark:bg-white dark:text-[#09090b]'
                        : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f7]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {lobbyTab === 'ai' ? (
                <div className="space-y-4">
                  <div className="apple-glass-well rounded-[22px] p-4 sm:p-5">
                    <div className="flex items-center justify-between text-[11.5px] font-medium">
                      <span className="text-[#1f9d55] dark:text-[#34c759]">Solo 3D Arena</span>
                      {topPlayer && (
                        <span className="text-[#6e6e73] dark:text-[#a1a1aa]">
                          #1: <strong>{topPlayer.name}</strong> ({topPlayer.wins})
                        </span>
                      )}
                    </div>
                    <h3 className="mt-1.5 text-[18px] font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                      Can You Score 5 Goals on Archie AI?
                    </h3>
                    <p className="mt-1 text-[13px] leading-[1.5] text-[#6e6e73] dark:text-[#a1a1aa]">
                      Select your AI tier below before kickoff. Difficulty locks once the puck drops.
                    </p>
                  </div>

                  {/* Difficulty Segmented Bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">AI Difficulty</span>
                      <span className="text-[11px] text-[#6e6e73] dark:text-[#a1a1aa]">
                        {DIFFICULTIES.find((d) => d.id === difficulty)?.tag} Mode
                      </span>
                    </div>
                    <div className="apple-segmented grid grid-cols-3 gap-1">
                      {DIFFICULTIES.map((d) => {
                        const active = difficulty === d.id
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                              sounds.play('tick')
                              setDifficulty(d.id)
                            }}
                            className={`cursor-pointer rounded-full py-2 text-[12.5px] font-medium transition-all ${
                              active
                                ? 'bg-[#1d1d1f] text-white shadow-xs dark:bg-white dark:text-[#09090b]'
                                : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f7]'
                            }`}
                          >
                            {d.label}
                          </button>
                        )
                      })}
                    </div>
                    <p className="px-1 text-[12px] text-[#6e6e73] dark:text-[#a1a1aa]">
                      {DIFFICULTIES.find((d) => d.id === difficulty)?.desc}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-3.5">
                  {onlineError && (
                    <div className="rounded-[14px] border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-[12px] font-medium text-rose-700 dark:text-rose-300">
                      {onlineError}
                    </div>
                  )}

                  {/* Pending Challenge Wait Banner */}
                  {pendingChallenge && (
                    <div className="apple-glass-well flex items-center justify-between gap-3 rounded-[18px] p-4">
                      <div className="flex items-center gap-2.5">
                        <span className="h-2 w-2 rounded-full bg-[#34c759] animate-ping" />
                        <span className="text-[13px] font-medium">
                          Challenging <strong>{pendingChallenge.toName}</strong>... waiting for response
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          clearChallenge(pendingChallenge.toId)
                          leaveRoom(pendingChallenge.roomCode)
                          setPendingChallenge(null)
                        }}
                        className="apple-pill-secondary cursor-pointer px-3 py-1 text-[11.5px]"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  {/* 1. Online Visitors List */}
                  <div className="apple-glass-well rounded-[20px] p-4">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                        Visitors Online Now ({onlineVisitors.length})
                      </span>
                      <span className="text-[11px] text-[#1f9d55] dark:text-[#34c759]">Live Presence</span>
                    </div>

                    {onlineVisitors.length === 0 ? (
                      <p className="mt-2 text-[12.5px] text-[#6e6e73] dark:text-[#a1a1aa]">
                        No other visitors online right now — create a lobby link or QR code below to invite anyone directly!
                      </p>
                    ) : (
                      <div className="mt-2.5 space-y-2">
                        {onlineVisitors.slice(0, 5).map((v) => (
                          <div
                            key={v.id}
                            className="flex items-center justify-between gap-2 rounded-[14px] border border-black/[0.06] bg-white/70 px-3 py-2 dark:border-white/[0.08] dark:bg-black/30"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#34c759]" />
                              <span className="truncate text-[13px] font-medium">{v.name || 'Visitor'}</span>
                              <span className="apple-glass-chip rounded-full px-2 py-0.5 text-[10px] text-[#6e6e73] dark:text-[#a1a1aa]">
                                {v.status || 'browsing'}
                              </span>
                            </div>
                            <button
                              type="button"
                              disabled={onlineLoading || Boolean(pendingChallenge)}
                              onClick={() => handleChallengeVisitor(v)}
                              className="apple-pill-primary shrink-0 cursor-pointer px-3 py-1 text-[11.5px] disabled:opacity-50"
                            >
                              Challenge
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 2. Private Lobby (QR Code + Invite URL) & 3. Join Code */}
                  <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                    <div className="apple-glass-well rounded-[20px] p-4 space-y-3">
                      <div className="text-[12px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                        Host Private Lobby (QR / Link)
                      </div>
                      {hostedRoom ? (
                        <div className="space-y-3 text-center">
                          {qrDataUrl && (
                            <div className="mx-auto inline-block rounded-2xl bg-white p-2 shadow-sm">
                              <img
                                src={qrDataUrl}
                                alt={`QR code to join room ${hostedRoom.code}`}
                                className="h-32 w-32"
                              />
                            </div>
                          )}
                          <div>
                            <div className="text-[10.5px] uppercase tracking-wider text-[#6e6e73] dark:text-[#a1a1aa]">
                              Room Code
                            </div>
                            <div className="mt-0.5 font-mono text-[22px] font-bold tracking-[0.18em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                              {hostedRoom.code}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center justify-center gap-2">
                            <button
                              type="button"
                              onClick={handleCopyInviteLink}
                              className="apple-pill-primary cursor-pointer px-3.5 py-1.5 text-[11.5px]"
                            >
                              {inviteCopied ? 'Invite Copied ✓' : 'Copy Invite Link'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                leaveRoom(hostedRoom.code)
                                setHostedRoom(null)
                              }}
                              className="apple-pill-secondary cursor-pointer px-3 py-1.5 text-[11.5px]"
                            >
                              Close
                            </button>
                          </div>
                          <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#1f9d55] dark:text-[#34c759]">
                            <span className="h-1.5 w-1.5 rounded-full bg-[#34c759] animate-pulse" />
                            <span>Waiting for friend to open link or scan QR...</span>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          <p className="text-[12px] text-[#6e6e73] dark:text-[#a1a1aa]">
                            Generate a 6-character code, scannable QR code, and auto-join invite link.
                          </p>
                          <button
                            type="button"
                            disabled={onlineLoading}
                            onClick={handleCreatePrivateLobby}
                            className="apple-pill-primary w-full cursor-pointer py-2 text-[12.5px] disabled:opacity-50"
                          >
                            {onlineLoading ? 'Creating...' : 'Create Lobby & QR Code'}
                          </button>
                        </div>
                      )}
                    </div>

                    <form onSubmit={handleJoinByCode} className="apple-glass-well flex flex-col justify-between rounded-[20px] p-4 space-y-3">
                      <div className="space-y-2">
                        <div className="text-[12px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                          Join with Room Code
                        </div>
                        <p className="text-[12px] text-[#6e6e73] dark:text-[#a1a1aa]">
                          Have a friend&apos;s code? Enter it below (or open their invite link to auto-join).
                        </p>
                        <input
                          type="text"
                          value={joinCodeInput}
                          onChange={(e) =>
                            setJoinCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))
                          }
                          placeholder="AR7K2P"
                          maxLength={6}
                          className="w-full rounded-[14px] border border-black/[0.1] bg-black/[0.03] px-3.5 py-2 text-center font-mono text-[15px] font-semibold tracking-[0.2em] uppercase focus:border-[#1d1d1f] focus:outline-none dark:border-white/[0.14] dark:bg-white/[0.06] dark:focus:border-white"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={onlineLoading || joinCodeInput.trim().length < 4}
                        className="apple-pill-secondary w-full cursor-pointer py-2 text-[12.5px] disabled:opacity-45"
                      >
                        {onlineLoading ? 'Joining...' : 'Join Lobby'}
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>

            {lobbyTab === 'ai' && (
              <div className="space-y-2 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
                <button
                  type="button"
                  onClick={handleStartMatchClick}
                  className={`w-full py-3 text-[13.5px] transition-all cursor-pointer flex items-center justify-center gap-2 ${
                    isNameValid
                      ? 'apple-pill-primary'
                      : 'rounded-full bg-black/[0.08] text-[#86868b] dark:bg-white/[0.1] dark:text-[#6e6e73]'
                  }`}
                >
                  <span>▶</span>
                  <span>
                    {isNameValid
                      ? `Start 3D Match as ${playerName.trim()} vs Archie AI`
                      : 'Enter Your Name to Play'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    sounds.play('tick')
                    setGameState('leaderboard')
                  }}
                  className="apple-pill-secondary w-full cursor-pointer py-2.5 text-[13px]"
                >
                  View Worldwide Leaderboard
                </button>
              </div>
            )}
          </div>
        )}

        {/* ── 2. LEADERBOARD SCREEN ── */}
        {gameState === 'leaderboard' && (
          <div className="flex flex-1 flex-col justify-between space-y-4 overflow-y-auto p-5 sm:p-6">
            <div className="space-y-3.5">
              <div className="apple-glass-well rounded-[22px] p-5">
                <div className="flex items-center justify-between text-[11.5px]">
                  <span className="font-medium text-[#1f9d55] dark:text-[#34c759]">
                    Live Firebase Leaderboard
                  </span>
                  <span className="text-[#6e6e73] tabular-nums dark:text-[#a1a1aa]">
                    Your Record: <strong className="text-[#1d1d1f] dark:text-[#f5f5f7]">{playerWins}</strong> win{playerWins === 1 ? '' : 's'}
                  </span>
                </div>
                <h3 className="mt-1.5 text-[19px] font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-[#f5f5f7]">
                  Wins Against Archie AI
                </h3>
                <p className="mt-1 text-[12.5px] text-[#6e6e73] dark:text-[#a1a1aa]">
                  Global visitor standings synchronized in real time.
                </p>
              </div>

              <div className="apple-glass-well rounded-[16px] px-4 py-3 text-[12.5px]">
                {sortedLeaderboard.length === 0 || (sortedLeaderboard.length === 1 && playerWins === 0) ? (
                  <span>
                    <strong>Be the First Champion!</strong> No one has defeated Archie AI yet. Play a match to claim Rank #1.
                  </span>
                ) : currentRank === 1 && playerWins > 0 ? (
                  <span>
                    <strong>Rank #1 Champion!</strong> You hold the top spot globally.
                  </span>
                ) : (
                  <div>
                    You are currently <strong>Rank #{currentRank || 1}</strong> ({playerWins} win{playerWins === 1 ? '' : 's'}).
                    {prevRankPlayer && (
                      <span className="mt-1 block text-[11.5px] text-[#6e6e73] dark:text-[#a1a1aa]">
                        Win {winsToClimb} more match{winsToClimb === 1 ? '' : 'es'} to pass {prevRankPlayer.name} for Rank #{currentRank - 1}.
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="overflow-hidden rounded-[18px] border border-black/[0.08] bg-white/70 dark:border-white/[0.1] dark:bg-black/40">
                <table className="w-full text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-black/[0.06] bg-black/[0.03] text-[11px] font-semibold text-[#6e6e73] dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-[#a1a1aa]">
                      <th className="py-2.5 pl-4 pr-2">#</th>
                      <th className="py-2.5 px-2">Player</th>
                      <th className="py-2.5 px-2 text-right">Wins</th>
                      <th className="py-2.5 pr-4 pl-2 text-right">Tier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                    {sortedLeaderboard.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-6 text-center text-[#86868b]">
                          No matches won yet. Play a match to record the first victory.
                        </td>
                      </tr>
                    ) : (
                      sortedLeaderboard.map((entry, idx) => (
                        <tr
                          key={entry.id || idx}
                          className={
                            entry.isCurrent
                              ? 'bg-black/[0.04] font-semibold text-[#1d1d1f] dark:bg-white/[0.08] dark:text-[#f5f5f7]'
                              : 'text-[#515158] dark:text-[#a1a1aa]'
                          }
                        >
                          <td className="py-2.5 pl-4 pr-2 tabular-nums">{idx + 1}</td>
                          <td className="py-2.5 px-2">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate max-w-[140px] sm:max-w-[210px]">
                                {entry.name || 'Anonymous'}
                              </span>
                              {entry.isCurrent && (
                                <span className="rounded-full bg-[#1f9d55]/15 px-1.5 py-0.5 text-[9.5px] font-semibold text-[#167940] dark:bg-[#34c759]/20 dark:text-[#34c759]">
                                  YOU
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="py-2.5 px-2 text-right font-semibold tabular-nums text-[#1d1d1f] dark:text-[#f5f5f7]">
                            {entry.wins}
                          </td>
                          <td className="py-2.5 pr-4 pl-2 text-right text-[11px]">
                            {entry.diff || 'Balanced'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="space-y-2 border-t border-black/[0.06] pt-4 dark:border-white/[0.08]">
              <button
                type="button"
                onClick={handleStartMatchClick}
                className="apple-pill-primary w-full cursor-pointer py-3 text-[13.5px]"
              >
                {isNameValid ? `Play 3D Match as ${playerName.trim()}` : 'Enter Name & Play Match'}
              </button>
              <button
                type="button"
                onClick={() => {
                  sounds.play('tick')
                  setGameState('lobby')
                }}
                className="apple-pill-secondary w-full cursor-pointer py-2.5 text-[13px]"
              >
                Back to Lobby
              </button>
            </div>
          </div>
        )}

        {/* ── 3. LIVE 3D ARENA & OVERLAYS (Zero Mid-Match Difficulty Switching) ── */}
        {inArena && (
          <>
            {/* Live Scoreboard HUD */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-2.5 sm:px-6 dark:border-white/[0.08]">
              <div className="flex items-center gap-2">
                {arenaMode === 'ai' ? (
                  <span className="apple-glass-well rounded-full px-3 py-1 text-[11.5px] font-medium text-[#515158] dark:text-[#a1a1aa]">
                    {currentDiffLabel} AI
                  </span>
                ) : (
                  <span className="apple-glass-well inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-medium text-[#111114] dark:text-[#f5f5f7]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#34c759] animate-pulse" />
                    <span>1v1 Live · #{activeRoomCode}</span>
                  </span>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 font-mono">
                  <span className="max-w-[74px] truncate text-[10.5px] font-semibold uppercase text-[#6e6e73] dark:text-[#a1a1aa]">
                    {arenaMode === 'ai' ? 'AI' : opponentName || 'OPP'}
                  </span>
                  <span className="text-[17px] font-bold tabular-nums text-rose-600 dark:text-rose-400">
                    {aiScore}
                  </span>
                </div>
                <span className="font-bold text-[#86868b]">:</span>
                <div className="flex items-center gap-1.5 font-mono">
                  <span className="text-[17px] font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                    {playerScore}
                  </span>
                  <span className="max-w-[78px] truncate text-[10.5px] font-semibold uppercase text-[#6e6e73] dark:text-[#a1a1aa]">
                    {playerName || (arenaMode === 'guest' ? 'GUEST' : 'YOU')}
                  </span>
                </div>

                <span className="apple-glass-chip hidden sm:inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] tabular-nums text-[#515158] dark:text-[#a1a1aa]">
                  {puckKmh} km/h
                </span>

                {rallyCount > 1 && (
                  <span className="apple-glass-chip inline-flex items-center rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1d1d1f] tabular-nums dark:text-[#f5f5f7]">
                    Rally {rallyCount}
                  </span>
                )}
              </div>
            </div>

            {/* Interactive Three.js 3D Rink */}
            <div className={`relative flex flex-1 items-center justify-center overflow-hidden ${isFullscreen ? 'p-3 sm:p-6' : 'p-3 sm:p-5'}`}>
              {webglError ? (
                <div className="apple-glass-well flex h-[360px] w-full max-w-[440px] flex-col items-center justify-center rounded-[22px] p-6 text-center">
                  <p className="text-[15px] font-semibold">WebGL 3D context unavailable</p>
                  <p className="mt-1 text-[13px] text-[#6e6e73] dark:text-[#a1a1aa]">
                    Hardware or browser graphics acceleration is disabled in this environment.
                  </p>
                </div>
              ) : (
                <CyberHockey3DArena
                  mode={arenaMode}
                  roomCode={activeRoomCode}
                  phase={gameState}
                  difficulty={difficulty}
                  cameraView={cameraView}
                  fullscreen={isFullscreen}
                  isDark={isDark}
                  matchToken={matchToken}
                  onScoreEvent={handleScoreEvent}
                  onStatsUpdate={handleStatsUpdate}
                  onContextError={() => setWebglError(true)}
                  onRestartRequested={arenaMode !== 'guest' ? handleRematch : undefined}
                />
              )}

              {/* Remotion Spring Goal Banner */}
              {scoreBanner && gameState === 'scored' && (
                <div className="pointer-events-none absolute inset-x-8 top-1/2 -translate-y-1/2">
                  <RemotionSpringBox className="apple-glass-bar mx-auto max-w-xs rounded-[22px] px-5 py-4 text-center shadow-2xl">
                    <div className="font-mono text-[15px] sm:text-[17px] font-bold tracking-wider text-[#1d1d1f] dark:text-[#f5f5f7]">
                      {scoreBanner}
                    </div>
                    <div className="mt-1 text-[12px] text-[#6e6e73] dark:text-[#a1a1aa]">
                      Next serve in progress...
                    </div>
                  </RemotionSpringBox>
                </div>
              )}

              {/* Remotion Spring Match Over Card */}
              {gameState === 'gameover' && (
                <div className="absolute inset-x-6 sm:inset-x-12 top-1/2 -translate-y-1/2">
                  <RemotionSpringBox className="apple-glass-bar mx-auto max-w-sm rounded-[26px] p-6 text-center shadow-2xl">
                    <div className="text-[11px] font-semibold uppercase tracking-widest text-[#6e6e73] dark:text-[#a1a1aa]">
                      Match Completed
                    </div>
                    <h3
                      className={`mt-1 text-[28px] font-bold tracking-[-0.03em] ${
                        winner === 'player'
                          ? 'text-[#1f9d55] dark:text-[#34c759]'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {winner === 'player' ? 'VICTORY' : 'DEFEAT'}
                    </h3>
                    <div className="my-3 font-mono text-[22px] font-bold tabular-nums">
                      <span className="text-[#1f9d55] dark:text-[#34c759]">{playerScore}</span>
                      <span className="mx-2 text-[#86868b]">-</span>
                      <span className="text-rose-600 dark:text-rose-400">{aiScore}</span>
                    </div>

                    {arenaMode === 'ai' ? (
                      winner === 'player' ? (
                        <div className="mb-4 rounded-[14px] border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-[12px] text-[#167940] dark:text-[#34c759]">
                          +1 Win synced to leaderboard! Total Wins: <strong>{playerWins}</strong>
                        </div>
                      ) : (
                        <p className="mb-4 text-[12.5px] text-[#6e6e73] dark:text-[#a1a1aa]">
                          Archie AI defended its 3D net this round. Ready for a rematch?
                        </p>
                      )
                    ) : (
                      <p className="mb-4 text-[12.5px] text-[#6e6e73] dark:text-[#a1a1aa]">
                        {winner === 'player'
                          ? `You defeated ${opponentName || 'Opponent'} in live 1v1!`
                          : `${opponentName || 'Opponent'} took this 1v1 round.`}
                      </p>
                    )}

                    <div className="flex flex-col gap-2">
                      {arenaMode !== 'guest' && (
                        <button
                          type="button"
                          onClick={handleRematch}
                          className="apple-pill-primary w-full cursor-pointer py-2.5 text-[13px]"
                        >
                          Play Again (R)
                        </button>
                      )}
                      {arenaMode === 'ai' && (
                        <button
                          type="button"
                          onClick={() => {
                            sounds.play('tick')
                            setGameState('leaderboard')
                          }}
                          className="apple-pill-secondary w-full cursor-pointer py-2 text-[12.5px]"
                        >
                          View Worldwide Leaderboard
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          sounds.play('tick')
                          cleanupMultiplayerSession()
                          setGameState('lobby')
                        }}
                        className="w-full cursor-pointer py-1.5 text-[12px] font-medium text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1aa] dark:hover:text-[#f5f5f7]"
                      >
                        Return to Lobby
                      </button>
                    </div>
                  </RemotionSpringBox>
                </div>
              )}
            </div>

            {/* Footer Controls Hint */}
            <div className="flex items-center justify-between border-t border-black/[0.06] px-4 py-2.5 text-[11.5px] text-[#6e6e73] sm:px-6 dark:border-white/[0.08] dark:text-[#a1a1aa]">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-[#34c759]" />
                <span>Glide Mouse · Drag Touch · WASD</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  sounds.play('tick')
                  cleanupMultiplayerSession()
                  setGameState('lobby')
                }}
                className="cursor-pointer font-medium text-[#1d1d1f] underline decoration-black/20 underline-offset-4 hover:opacity-70 dark:text-[#f5f5f7] dark:decoration-white/25"
              >
                Exit to Lobby
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
