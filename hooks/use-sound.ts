"use client"

import { useCallback, useRef, useEffect } from "react"

type SoundType =
  | "playerAttack"
  | "playerHit"
  | "lightningStrike"
  | "enemyBlast"
  | "enemyMeteor"
  | "enemyHit"
  | "victory"
  | "gameOver"

// Web Audio API-based sound generator for retro game sounds
export function useSound() {
  const audioContextRef = useRef<AudioContext | null>(null)

  useEffect(() => {
    // Initialize AudioContext on first user interaction
    const initAudio = () => {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
      }
    }

    window.addEventListener("click", initAudio, { once: true })
    window.addEventListener("keydown", initAudio, { once: true })
    window.addEventListener("touchstart", initAudio, { once: true })

    return () => {
      window.removeEventListener("click", initAudio)
      window.removeEventListener("keydown", initAudio)
      window.removeEventListener("touchstart", initAudio)
    }
  }, [])

  const playSound = useCallback((type: SoundType) => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)()
    }

    const ctx = audioContextRef.current
    if (ctx.state === "suspended") {
      ctx.resume()
    }

    const oscillator = ctx.createOscillator()
    const gainNode = ctx.createGain()
    oscillator.connect(gainNode)
    gainNode.connect(ctx.destination)

    const now = ctx.currentTime

    switch (type) {
      case "playerAttack":
        // Quick whoosh sound
        oscillator.type = "sawtooth"
        oscillator.frequency.setValueAtTime(200, now)
        oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.1)
        gainNode.gain.setValueAtTime(0.3, now)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1)
        oscillator.start(now)
        oscillator.stop(now + 0.1)
        break

      case "playerHit":
        // Low thud with distortion
        oscillator.type = "square"
        oscillator.frequency.setValueAtTime(100, now)
        oscillator.frequency.exponentialRampToValueAtTime(50, now + 0.2)
        gainNode.gain.setValueAtTime(0.4, now)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.2)
        oscillator.start(now)
        oscillator.stop(now + 0.2)
        break

      case "lightningStrike":
        // Electric zap sound
        oscillator.type = "sawtooth"
        oscillator.frequency.setValueAtTime(800, now)
        oscillator.frequency.exponentialRampToValueAtTime(200, now + 0.05)
        oscillator.frequency.exponentialRampToValueAtTime(600, now + 0.1)
        oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.3)
        gainNode.gain.setValueAtTime(0.4, now)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3)
        oscillator.start(now)
        oscillator.stop(now + 0.3)
        // Add a second oscillator for crackle effect
        const crackle = ctx.createOscillator()
        const crackleGain = ctx.createGain()
        crackle.connect(crackleGain)
        crackleGain.connect(ctx.destination)
        crackle.type = "square"
        crackle.frequency.setValueAtTime(1200, now)
        crackle.frequency.setValueAtTime(400, now + 0.05)
        crackle.frequency.setValueAtTime(1000, now + 0.1)
        crackleGain.gain.setValueAtTime(0.2, now)
        crackleGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15)
        crackle.start(now)
        crackle.stop(now + 0.15)
        break

      case "enemyBlast":
        // Deep energy blast
        oscillator.type = "sine"
        oscillator.frequency.setValueAtTime(300, now)
        oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.3)
        gainNode.gain.setValueAtTime(0.3, now)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.3)
        oscillator.start(now)
        oscillator.stop(now + 0.3)
        break

      case "enemyMeteor":
        // Falling meteor whoosh
        oscillator.type = "sawtooth"
        oscillator.frequency.setValueAtTime(400, now)
        oscillator.frequency.exponentialRampToValueAtTime(80, now + 0.5)
        gainNode.gain.setValueAtTime(0.25, now)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5)
        oscillator.start(now)
        oscillator.stop(now + 0.5)
        break

      case "enemyHit":
        // Satisfying hit sound
        oscillator.type = "triangle"
        oscillator.frequency.setValueAtTime(400, now)
        oscillator.frequency.exponentialRampToValueAtTime(200, now + 0.1)
        gainNode.gain.setValueAtTime(0.35, now)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15)
        oscillator.start(now)
        oscillator.stop(now + 0.15)
        break

      case "victory":
        // Triumphant fanfare
        const playNote = (freq: number, start: number, duration: number) => {
          const osc = ctx.createOscillator()
          const gain = ctx.createGain()
          osc.connect(gain)
          gain.connect(ctx.destination)
          osc.type = "square"
          osc.frequency.setValueAtTime(freq, now + start)
          gain.gain.setValueAtTime(0.2, now + start)
          gain.gain.exponentialRampToValueAtTime(0.01, now + start + duration)
          osc.start(now + start)
          osc.stop(now + start + duration)
        }
        playNote(523, 0, 0.15) // C5
        playNote(659, 0.15, 0.15) // E5
        playNote(784, 0.3, 0.15) // G5
        playNote(1047, 0.45, 0.4) // C6
        gainNode.gain.setValueAtTime(0, now)
        oscillator.start(now)
        oscillator.stop(now + 0.01)
        break

      case "gameOver":
        // Descending defeat sound
        oscillator.type = "square"
        oscillator.frequency.setValueAtTime(400, now)
        oscillator.frequency.exponentialRampToValueAtTime(100, now + 0.3)
        oscillator.frequency.exponentialRampToValueAtTime(50, now + 0.6)
        gainNode.gain.setValueAtTime(0.3, now)
        gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.6)
        oscillator.start(now)
        oscillator.stop(now + 0.6)
        break
    }
  }, [])

  return { playSound }
}
