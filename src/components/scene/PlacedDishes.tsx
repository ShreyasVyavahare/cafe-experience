import { Component, Suspense, type ReactNode } from 'react'
import { useGLTF } from '@react-three/drei'
import type { CartItem, Table } from '../../store/useCafeStore'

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

function PlatePlaceholder({
  position,
}: {
  position: [number, number, number]
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.01, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.09, 0.07, 0.018, 16]} />
        <meshStandardMaterial color="#f6f1e9" roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.032, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.04, 0.035, 14]} />
        <meshStandardMaterial color="#b86b49" roughness={0.65} />
      </mesh>
    </group>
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
  const visibleItems = cart.slice(0, 4)

  return (
    <group name="placed-dishes">
      {visibleItems.map((item, idx) => {
        const angle = (idx / Math.max(1, visibleItems.length)) * Math.PI * 2
        const ox = Math.cos(angle) * 0.2
        const oz = Math.sin(angle) * 0.18
        const pos: [number, number, number] = [tx + ox, ty + 0.775, tz + oz]

        return item.glb ? (
          <ModelErrorBoundary
            key={item.dishId}
            fallback={<PlatePlaceholder position={pos} />}
          >
            <Suspense fallback={<PlatePlaceholder position={pos} />}>
              <GlbDish url={item.glb} position={pos} />
            </Suspense>
          </ModelErrorBoundary>
        ) : (
          <PlatePlaceholder key={item.dishId} position={pos} />
        )
      })}
    </group>
  )
}
