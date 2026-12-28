import { Component, Suspense, type ReactNode } from 'react'
import { useGLTF } from '@react-three/drei'
import type { CartItem, Table } from '../../store/useCafeStore'
import PhysicsDish from './PhysicsDish'

class ModelErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }
  static getDerivedStateFromError() {
    return { hasError: true }
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children
  }
}

function GlbDish({
  url,
  position,
}: {
  url: string
  position: [number, number, number]
}) {
  const { scene } = useGLTF(url)
  return (
    <primitive
      object={scene.clone()}
      position={position}
      scale={0.18}
      castShadow
    />
  )
}

export default function PlacedDishes({
  table,
  cart,
}: {
  table: Table | null
  cart: CartItem[]
}) {
  if (!table || cart.length === 0) return null

  const [tx, ty, tz] = table.position
  const visibleItems = cart.slice(0, 6)

  return (
    <group name="placed-dishes">
      {visibleItems.map((item, idx) => {
        const angle = (idx / Math.max(1, visibleItems.length)) * Math.PI * 1.4 + 0.35
        const radius = visibleItems.length === 1 ? 0.22 : 0.26
        const ox = Math.cos(angle) * radius
        const oz = Math.sin(angle) * radius + 0.06
        const pos: [number, number, number] = [tx + ox, ty + 0.775, tz + oz]

        return item.glb ? (
          <ModelErrorBoundary
            key={item.dishId}
            fallback={<PhysicsDish dishId={item.dishId} position={pos} />}
          >
            <Suspense
              fallback={<PhysicsDish dishId={item.dishId} position={pos} />}
            >
              <GlbDish url={item.glb} position={pos} />
            </Suspense>
          </ModelErrorBoundary>
        ) : (
          <PhysicsDish key={item.dishId} dishId={item.dishId} position={pos} />
        )
      })}
    </group>
  )
}
