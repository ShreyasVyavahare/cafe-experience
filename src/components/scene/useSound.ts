import { useCallback } from 'react'

/**
 * Lightweight UI sound effects synthesized with the Web Audio API.
 * No external audio files required — keeps the bundle small and works
 * everywhere the browser supports AudioContext.
 */
export function useSound() {
  const play = useCallback((type: 'click' | 'pop' | 'place' | 'notify') => {
    if (typeof window === 'undefined' || !(window as any).AudioContext) return
    const Ctx =
      (window as any).AudioContext || (window as any).webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()

    try {
      const now = ctx.currentTime
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.connect(gain)
      gain.connect(ctx.destination)

      if (type === 'click') {
        // Soft, warm click.
        osc.type = 'sine'
        osc.frequency.setValueAtTime(180, now)
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.06)
        gain.gain.setValueAtTime(0.12, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)
        osc.start(now)
        osc.stop(now + 0.08)
      } else if (type === 'pop') {
        // Cheerful pop when adding to cart.
        osc.type = 'square'
        osc.frequency.setValueAtTime(440, now)
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.1)
        gain.gain.setValueAtTime(0.1, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14)
        osc.start(now)
        osc.stop(now + 0.14)
      } else if (type === 'place') {
        // Gentle chime when a dish is placed on the table.
        osc.type = 'sine'
        osc.frequency.setValueAtTime(660, now)
        osc.frequency.exponentialRampToValueAtTime(990, now + 0.12)
        gain.gain.setValueAtTime(0.09, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25)
        osc.start(now)
        osc.stop(now + 0.25)
      } else if (type === 'notify') {
        // Subtle confirmation ding.
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(800, now)
        osc.frequency.linearRampToValueAtTime(900, now + 0.05)
        gain.gain.setValueAtTime(0.08, now)
        gain.gain.linearRampToValueAtTime(0.001, now + 0.2)
        osc.start(now)
        osc.stop(now + 0.2)
      }

      // Auto-close context after sounds finish to avoid leaking.
      setTimeout(() => ctx.close(), 400)
    } catch {
      // Audio may be blocked until user gesture; fail silently.
    }
  }, [])

  return { play }
}
