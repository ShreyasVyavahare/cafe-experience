import { createContext, useContext, useEffect, useMemo } from 'react'
import * as THREE from 'three'

interface MouseCtx {
  mouse: THREE.Vector2
}

const MouseContext = createContext<MouseCtx | null>(null)

/**
 * Tracks the pointer (mouse/touch) in normalized device coordinates (-1..1)
 * and exposes it to 3D objects inside the Canvas so they can repel/scatter.
 */
export function MouseProvider({ children }: { children: React.ReactNode }) {
  const mouse = useMemo(() => new THREE.Vector2(0, 0), [])

  useEffect(() => {
    const onMove = (e: MouseEvent | TouchEvent) => {
      let cx = 0, cy = 0
      if ('touches' in e) {
        const t = e.touches[0]
        if (!t) return
        cx = t.clientX
        cy = t.clientY
      } else {
        cx = e.clientX
        cy = e.clientY
      }
      mouse.set(
        (cx / window.innerWidth) * 2 - 1,
        -(cy / window.innerHeight) * 2 + 1
      )
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: true })
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('touchmove', onMove)
    }
  }, [mouse])

  return (
    <MouseContext.Provider value={{ mouse }}>
      {children}
    </MouseContext.Provider>
  )
}

export const useMouse = () => {
  const ctx = useContext(MouseContext)
  if (!ctx) throw new Error('useMouse must be used within MouseProvider')
  return ctx
}
