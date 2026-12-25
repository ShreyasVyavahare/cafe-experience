import { useMemo } from 'react'
import * as THREE from 'three'

function SignatureLatte() {
  return (
    <group>
      {/* Saucer */}
      <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.085, 0.055, 0.014, 24]} />
        <meshStandardMaterial color="#f5efe6" roughness={0.22} />
      </mesh>
      {/* Cup body */}
      <mesh position={[0, 0.048, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.054, 0.038, 0.072, 24]} />
        <meshStandardMaterial color="#faf6ee" roughness={0.2} />
      </mesh>
      {/* Handle */}
      <mesh position={[0.058, 0.05, 0]} rotation={[0, 0, -0.2]} castShadow>
        <torusGeometry args={[0.02, 0.0055, 10, 20, Math.PI * 1.2]} />
        <meshStandardMaterial color="#faf6ee" roughness={0.2} />
      </mesh>
      {/* Espresso crema */}
      <mesh position={[0, 0.081, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.049, 24]} />
        <meshStandardMaterial color="#7a4a2a" roughness={0.4} />
      </mesh>
      {/* Latte foam swirl */}
      <mesh position={[0, 0.0825, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.012, 0.03, 20]} />
        <meshStandardMaterial color="#f3e7d5" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.083, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.009, 14]} />
        <meshStandardMaterial color="#faf3e8" roughness={0.65} />
      </mesh>
      {/* Spoon on saucer */}
      <mesh position={[-0.04, 0.017, 0.035]} rotation={[0, 0.6, 0]}>
        <boxGeometry args={[0.075, 0.003, 0.01]} />
        <meshStandardMaterial color="#c9c2b8" metalness={0.85} roughness={0.2} />
      </mesh>
    </group>
  )
}

function IcedColdBrew() {
  return (
    <group>
      {/* Glass outer */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.042, 0.034, 0.16, 20]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.32}
          roughness={0.08}
          transmission={0.6}
        />
      </mesh>
      {/* Coffee liquid */}
      <mesh position={[0, 0.068, 0]}>
        <cylinderGeometry args={[0.038, 0.031, 0.125, 20]} />
        <meshStandardMaterial color="#3b2012" roughness={0.2} />
      </mesh>
      {/* Cream cloud top */}
      <mesh position={[0, 0.125, 0]}>
        <cylinderGeometry args={[0.0385, 0.0375, 0.02, 20]} />
        <meshStandardMaterial color="#d8b994" roughness={0.45} />
      </mesh>
      {/* Ice cubes */}
      {[
        [-0.012, 0.132, 0.008],
        [0.014, 0.136, -0.006],
        [0.0, 0.13, -0.015],
      ].map(([ix, iy, iz], i) => (
        <mesh
          key={i}
          position={[ix, iy, iz]}
          rotation={[0.3 * i, 0.5 * i, 0.2]}
        >
          <boxGeometry args={[0.018, 0.018, 0.018]} />
          <meshStandardMaterial
            color="#eef7fa"
            transparent
            opacity={0.7}
            roughness={0.1}
          />
        </mesh>
      ))}
      {/* Straw */}
      <mesh position={[0.015, 0.12, 0]} rotation={[0, 0, -0.18]}>
        <cylinderGeometry args={[0.0035, 0.0035, 0.18, 8]} />
        <meshStandardMaterial color="#25201c" roughness={0.35} />
      </mesh>
    </group>
  )
}

function AvocadoToast() {
  return (
    <group>
      {/* Stoneware plate */}
      <mesh position={[0, 0.009, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.115, 0.088, 0.018, 28]} />
        <meshStandardMaterial color="#efe8dc" roughness={0.4} />
      </mesh>
      {/* Sourdough toast */}
      <mesh position={[0, 0.026, 0]} rotation={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.13, 0.018, 0.095]} />
        <meshStandardMaterial color="#b9834c" roughness={0.85} />
      </mesh>
      {/* Mashed avocado */}
      <mesh position={[0, 0.038, 0]} rotation={[0, 0.15, 0]} castShadow>
        <boxGeometry args={[0.11, 0.012, 0.08]} />
        <meshStandardMaterial color="#6e9143" roughness={0.75} />
      </mesh>
      {/* Poached egg white */}
      <mesh position={[0.01, 0.05, 0]} scale={[1.2, 0.5, 1]} castShadow>
        <sphereGeometry args={[0.026, 16, 12]} />
        <meshStandardMaterial color="#fcfaf5" roughness={0.35} />
      </mesh>
      {/* Egg yolk */}
      <mesh position={[0.01, 0.057, 0]} scale={[1, 0.65, 1]}>
        <sphereGeometry args={[0.014, 14, 12]} />
        <meshStandardMaterial color="#f2a922" roughness={0.25} />
      </mesh>
    </group>
  )
}

function GrilledSandwich() {
  const triGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-0.06, -0.045)
    shape.lineTo(0.06, -0.045)
    shape.lineTo(-0.06, 0.055)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.004,
      bevelSize: 0.004,
      bevelSegments: 2,
    })
  }, [])

  return (
    <group>
      {/* Wooden board */}
      <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.19, 0.016, 0.14]} />
        <meshStandardMaterial color="#875836" roughness={0.7} />
      </mesh>
      {/* Sandwich half 1 */}
      <mesh
        geometry={triGeo}
        position={[-0.015, 0.018, -0.01]}
        rotation={[0, 0.25, 0]}
        castShadow
      >
        <meshStandardMaterial color="#c99352" roughness={0.8} />
      </mesh>
      {/* Cheese & lettuce peek */}
      <mesh
        position={[-0.01, 0.036, 0.005]}
        rotation={[0, 0.25, 0]}
      >
        <boxGeometry args={[0.095, 0.01, 0.038]} />
        <meshStandardMaterial color="#f2b938" roughness={0.5} />
      </mesh>
      {/* Sandwich half 2 */}
      <mesh
        geometry={triGeo}
        position={[0.025, 0.018, 0.02]}
        rotation={[0, -0.35, 0]}
        castShadow
      >
        <meshStandardMaterial color="#c28947" roughness={0.8} />
      </mesh>
    </group>
  )
}

function BerryCheesecake() {
  const wedgeGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.lineTo(0.11, -0.035)
    shape.lineTo(0.11, 0.035)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.048,
      bevelEnabled: false,
    })
  }, [])

  return (
    <group>
      {/* Plate */}
      <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.075, 0.016, 24]} />
        <meshStandardMaterial color="#faf6ee" roughness={0.25} />
      </mesh>
      {/* Cheesecake wedge */}
      <mesh
        geometry={wedgeGeo}
        position={[-0.05, 0.017, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color="#f5ebd6" roughness={0.65} />
      </mesh>
      {/* Berry glaze top */}
      <mesh
        geometry={wedgeGeo}
        position={[-0.05, 0.065, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[1, 1, 0.14]}
      >
        <meshStandardMaterial color="#a4243b" roughness={0.2} />
      </mesh>
      {/* Strawberry garnish */}
      <mesh position={[0.015, 0.082, 0]} castShadow>
        <coneGeometry args={[0.016, 0.028, 12]} />
        <meshStandardMaterial color="#c8293f" roughness={0.4} />
      </mesh>
    </group>
  )
}

function FudgeBrownie() {
  return (
    <group>
      {/* Plate */}
      <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.075, 0.016, 24]} />
        <meshStandardMaterial color="#faf6ee" roughness={0.25} />
      </mesh>
      {/* Brownie square */}
      <mesh position={[0, 0.036, 0]} rotation={[0, 0.2, 0]} castShadow>
        <boxGeometry args={[0.088, 0.04, 0.088]} />
        <meshStandardMaterial color="#3b2116" roughness={0.8} />
      </mesh>
      {/* Vanilla ice cream scoop */}
      <mesh position={[0.006, 0.074, 0.004]} castShadow>
        <sphereGeometry args={[0.028, 16, 14]} />
        <meshStandardMaterial color="#fbf3e1" roughness={0.55} />
      </mesh>
      {/* Chocolate drizzle cap */}
      <mesh position={[0.006, 0.095, 0.004]} scale={[1, 0.4, 1]}>
        <sphereGeometry args={[0.018, 12, 10]} />
        <meshStandardMaterial color="#2a150d" roughness={0.2} />
      </mesh>
    </group>
  )
}

export default function DishModel3D({
  dishId,
  position = [0, 0, 0],
  scale = 1,
}: {
  dishId: string
  position?: [number, number, number]
  scale?: number
}) {
  return (
    <group position={position} scale={scale}>
      {dishId === 'd1' && <SignatureLatte />}
      {dishId === 'd2' && <IcedColdBrew />}
      {dishId === 'd3' && <AvocadoToast />}
      {dishId === 'd4' && <GrilledSandwich />}
      {dishId === 'd5' && <BerryCheesecake />}
      {dishId === 'd6' && <FudgeBrownie />}
      {!['d1', 'd2', 'd3', 'd4', 'd5', 'd6'].includes(dishId) && (
        <SignatureLatte />
      )}
    </group>
  )
}
