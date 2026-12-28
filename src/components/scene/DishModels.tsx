import { useMemo } from 'react'
import * as THREE from 'three'

/* ------------------------------------------------------------------ */
/*  Lathe helper: turns [r, y, r, y, ...] into a revolved geometry    */
/* ------------------------------------------------------------------ */

function lathePoints(coords: number[], closeBottom = true) {
  const pts: THREE.Vector2[] = []
  for (let i = 0; i < coords.length; i += 2) {
    pts.push(new THREE.Vector2(coords[i], coords[i + 1]))
  }
  if (closeBottom && pts.length > 0) {
    pts.push(new THREE.Vector2(pts[0].x, 0))
  }
  return new THREE.LatheGeometry(pts, 32)
}

/* ------------------------------------------------------------------ */
/*  d1 · Signature Latte                                              */
/* ------------------------------------------------------------------ */
function SignatureLatte() {
  return (
    <group>
      {/* Saucer */}
      <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.095, 0.06, 0.016, 32]} />
        <meshStandardMaterial
          map={useMemo(
            () => {
              const c = document.createElement('canvas')
              c.width = 256
              c.height = 256
              const ctx = c.getContext('2d')!
              const grad = ctx.createRadialGradient(
                128, 128, 20,
                128, 128, 128
              )
              grad.addColorStop(0, '#ede4d6')
              grad.addColorStop(1, '#dcc8b6')
              ctx.fillStyle = grad
              ctx.fillRect(0, 0, 256, 256)
              const tex = new THREE.CanvasTexture(c)
              tex.colorSpace = THREE.SRGBColorSpace
              return tex
            },
            []
          )}
          roughness={0.35}
        />
      </mesh>
      {/* Cup body */}
      <mesh position={[0, 0.045, 0]} castShadow receiveShadow>
        <mesh geometry={lathePoints([0.03, 0, 0.042, 0.02, 0.042, 0.08, 0.02, 0.1, 0.03, 0.11])}>
          <meshStandardMaterial color="#faf6ee" roughness={0.25} />
        </mesh>
      </mesh>
      {/* Cup rim */}
      <mesh position={[0, 0.108, 0]}>
        <ringGeometry args={[0.028, 0.044, 32]} />
        <meshStandardMaterial color="#e8dfd4" roughness={0.3} />
      </mesh>
      {/* Handle */}
      <mesh position={[0.056, 0.06, 0]} rotation={[0, 0, -0.2]} castShadow>
        <torusGeometry args={[0.022, 0.006, 12, 24, Math.PI * 1.3]} />
        <meshStandardMaterial color="#faf6ee" roughness={0.25} />
      </mesh>
      {/* Coffee liquid */}
      <mesh position={[0, 0.098, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.039, 32]} />
        <meshStandardMaterial color="#4b2e19" roughness={0.3} />
      </mesh>
      {/* Latte foam top with art */}
      <mesh position={[0, 0.101, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.04, 32]} />
        <meshStandardMaterial color="#e9d8c5" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.1025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.006, 0.032, 32]} />
        <meshStandardMaterial color="#f3e7d5" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.103, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.01, 16]} />
        <meshStandardMaterial color="#faf3e8" roughness={0.65} />
      </mesh>
      {/* Steam wisps */}
      {[-0.008, 0, 0.008].map((sx, i) => (
        <mesh
          key={i}
          position={[sx, 0.115 + i * 0.03, 0]}
          scale={[0.5, 1, 0.5]}
          rotation={[0, 0, i * 0.3]}
        >
          <torusGeometry args={[0.006, 0.002, 8, 12, Math.PI]} />
          <meshStandardMaterial
            color="#e8dfd4"
            transparent
            opacity={0.5}
            roughness={0.9}
          />
        </mesh>
      ))}
      {/* Spoon on saucer */}
      <mesh position={[-0.045, 0.018, 0.04]} rotation={[0, 0.5, 0]}>
        <boxGeometry args={[0.08, 0.003, 0.012]} />
        <meshStandardMaterial color="#c9c2b8" metalness={0.9} roughness={0.15} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  d2 · Iced Cold Brew                                               */
/* ------------------------------------------------------------------ */
function IcedColdBrew() {
  return (
    <group>
      {/* Glass tumbler */}
      <mesh position={[0, 0.075, 0]} castShadow>
        <cylinderGeometry args={[0.042, 0.032, 0.15, 32]} />
        <meshPhysicalMaterial
          color="#ffffff"
          transparent
          opacity={0.6}
          roughness={0.04}
          metalness={0.0}
          transmission={0.9}
          thickness={1.2}
        />
      </mesh>
      {/* Coffee liquid */}
      <mesh position={[0, 0.062, 0]}>
        <cylinderGeometry args={[0.036, 0.027, 0.12, 32]} />
        <meshStandardMaterial color="#3b2012" roughness={0.2} />
      </mesh>
      {/* Cream swirl */}
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.037, 0.034, 0.025, 32]} />
        <meshStandardMaterial color="#e3cfa5" roughness={0.5} />
      </mesh>
      {/* Ice cubes */}
      {[
        [-0.012, 0.128, 0.006],
        [0.014, 0.134, -0.008],
        [0.0, 0.126, -0.014],
        [-0.006, 0.14, 0.004],
      ].map(([ix, iy, iz], i) => (
        <mesh
          key={i}
          position={[ix, iy, iz]}
          rotation={[0.3 * i, 0.5 * i, 0.2]}
        >
          <boxGeometry args={[0.016, 0.016, 0.016]} />
          <meshStandardMaterial
            color="#eaf7fa"
            transparent
            opacity={0.75}
            roughness={0.08}
            metalness={0.05}
          />
        </mesh>
      ))}
      {/* Straw */}
      <mesh position={[0.016, 0.118, 0]} rotation={[0, 0, -0.16]}>
        <cylinderGeometry args={[0.0035, 0.0035, 0.16, 12]} />
        <meshStandardMaterial color="#25201c" roughness={0.35} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  d3 · Avocado Toast                                                */
/* ------------------------------------------------------------------ */
function AvocadoToast() {
  return (
    <group>
      {/* Slate plate */}
      <mesh position={[0, 0.009, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.125, 0.095, 0.02, 32]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.9} metalness={0.1} />
      </mesh>
      {/* Sourdough toast (irregular shape via scaled box + lathe top) */}
      <mesh position={[0, 0.026, 0]} rotation={[0, 0.12, 0]} castShadow>
        <boxGeometry args={[0.135, 0.02, 0.1]} />
        <meshStandardMaterial color="#b87a3c" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.036, 0]} rotation={[0, 0.12, 0]}>
        <mesh geometry={lathePoints([0.05, 0, 0.062, 0.012, 0.062, 0.03, 0.012, 0.035, 0.05, 0.032])}>
          <meshStandardMaterial color="#e8cfa3" roughness={0.95} />
        </mesh>
      </mesh>
      {/* Mashed avocado spread */}
      <mesh position={[0, 0.042, 0]} rotation={[0, 0.12, 0]} castShadow>
        <boxGeometry args={[0.115, 0.014, 0.085]} />
        <meshStandardMaterial color="#6e9143" roughness={0.75} />
      </mesh>
      {/* Avocado slices on top */}
      {[-0.025, 0, 0.025].map((cx, i) => (
        <mesh
          key={i}
          position={[cx, 0.053, 0]}
          rotation={[0, i * 0.6, 0]}
          scale={[1.1, 0.5, 1]}
        >
          <ringGeometry args={[0.018, 0.045, 16]} />
          <meshStandardMaterial color="#5d7a34" roughness={0.7} />
        </mesh>
      ))}
      {/* Poached egg */}
      <mesh position={[0.015, 0.056, 0]} scale={[1.1, 0.55, 1]} castShadow>
        <sphereGeometry args={[0.028, 18, 14]} />
        <meshStandardMaterial color="#fcfaf5" roughness={0.35} />
      </mesh>
      <mesh position={[0.015, 0.064, 0]} scale={[1, 0.7, 1]}>
        <sphereGeometry args={[0.016, 16, 12]} />
        <meshStandardMaterial color="#e8a31d" roughness={0.25} />
      </mesh>
      {/* Microgreens */}
      {[-0.03, 0.03, 0.03].map((gx, i) => (
        <mesh
          key={i}
          position={[gx, 0.065, 0]}
          rotation={[0, i, 0]}
        >
          <cylinderGeometry args={[0.003, 0.003, 0.02, 6]} />
          <meshStandardMaterial color="#4a8a3c" roughness={0.8} />
        </mesh>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  d4 · Grilled Cheese Sandwich                                      */
/* ------------------------------------------------------------------ */
function GrilledSandwich() {
  const triGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-0.065, -0.05)
    shape.lineTo(0.065, -0.05)
    shape.lineTo(-0.065, 0.06)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.005,
      bevelSize: 0.005,
      bevelSegments: 3,
    })
  }, [])

  return (
    <group>
      {/* Wooden serving board */}
      <mesh position={[0, 0.009, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.2, 0.018, 0.15]} />
        <meshStandardMaterial color="#875836" roughness={0.75} />
      </mesh>
      {/* Sandwich half 1 */}
      <mesh
        geometry={triGeo}
        position={[-0.018, 0.02, -0.012]}
        rotation={[0, 0.2, 0]}
        castShadow
      >
        <meshStandardMaterial color="#c99352" roughness={0.8} />
      </mesh>
      {/* Melted cheese peek (half 1) */}
      <mesh
        position={[-0.012, 0.04, 0.006]}
        rotation={[0, 0.2, 0]}
        scale={[1.1, 0.6, 1]}
      >
        <boxGeometry args={[0.1, 0.012, 0.04]} />
        <meshStandardMaterial color="#f7c948" roughness={0.4} />
      </mesh>
      {/* Sandwich half 2 */}
      <mesh
        geometry={triGeo}
        position={[0.03, 0.02, 0.025]}
        rotation={[0, -0.3, 0]}
        castShadow
      >
        <meshStandardMaterial color="#c28947" roughness={0.8} />
      </mesh>
      {/* Melted cheese peek (half 2) */}
      <mesh
        position={[0.036, 0.04, 0.033]}
        rotation={[0, -0.3, 0]}
        scale={[1.1, 0.6, 1]}
      >
        <boxGeometry args={[0.1, 0.012, 0.04]} />
        <meshStandardMaterial color="#f7c948" roughness={0.4} />
      </mesh>
      {/* Parsley garnish */}
      {[-0.04, 0, 0.04].map((px, i) => (
        <mesh
          key={i}
          position={[px, 0.062, 0]}
          rotation={[0, i * 1, 0]}
        >
          <sphereGeometry args={[0.006, 8, 6]} />
          <meshStandardMaterial color="#3d6a36" roughness={0.85} />
        </mesh>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  d5 · Berry Cheesecake                                             */
/* ------------------------------------------------------------------ */
function BerryCheesecake() {
  const wedgeGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.lineTo(0.115, -0.038)
    shape.lineTo(0.115, 0.038)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.052,
      bevelEnabled: false,
    })
  }, [])

  return (
    <group>
      {/* Ceramic plate */}
      <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.105, 0.08, 0.018, 32]} />
        <meshStandardMaterial color="#faf6ee" roughness={0.25} />
      </mesh>
      {/* Graham cracker crust */}
      <mesh
        geometry={wedgeGeo}
        position={[-0.052, 0.018, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        castShadow
      >
        <meshStandardMaterial color="#c9a873" roughness={0.85} />
      </mesh>
      {/* Cheesecake filling */}
      <mesh
        geometry={wedgeGeo}
        position={[-0.052, 0.062, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[1, 1, 0.92]}
        castShadow
      >
        <meshStandardMaterial color="#f9efe3" roughness={0.6} />
      </mesh>
      {/* Berry glaze */}
      <mesh
        geometry={wedgeGeo}
        position={[-0.052, 0.102, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[1, 1, 0.12]}
      >
        <meshStandardMaterial color="#7a1f2b" roughness={0.15} />
      </mesh>
      {/* Strawberry */}
      <mesh position={[0.018, 0.084, 0]} castShadow>
        <coneGeometry args={[0.018, 0.03, 12]} />
        <meshStandardMaterial color="#c8293f" roughness={0.4} />
      </mesh>
      <mesh position={[0.018, 0.102, 0]} scale={[0.6, 0.5, 0.6]}>
        <sphereGeometry args={[0.008, 8, 6]} />
        <meshStandardMaterial color="#3d6a36" roughness={0.8} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  d6 · Fudge Brownie                                                */
/* ------------------------------------------------------------------ */
function FudgeBrownie() {
  return (
    <group>
      {/* Slate plate */}
      <mesh position={[0, 0.008, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.105, 0.08, 0.018, 32]} />
        <meshStandardMaterial color="#3a3a3a" roughness={0.9} metalness={0.1} />
      </mesh>
      {/* Brownie square */}
      <mesh position={[0, 0.038, 0]} rotation={[0, 0.18, 0]} castShadow>
        <boxGeometry args={[0.095, 0.042, 0.095]} />
        <meshStandardMaterial color="#4a2314" roughness={0.9} />
      </mesh>
      {/* Fudge cracks */}
      {[
        [-0.02, 0.042, 0.04],
        [0.022, 0.042, -0.025],
      ].map(([px, py, pz], i) => (
        <mesh key={i} position={[px, py, pz]} rotation={[0, i, 0]}>
          <cylinderGeometry args={[0.002, 0.002, 0.03, 4]} />
          <meshStandardMaterial color="#2a1108" roughness={0.95} />
        </mesh>
      ))}
      {/* Vanilla ice cream scoop */}
      <mesh position={[0.008, 0.082, 0.004]} castShadow>
        <sphereGeometry args={[0.03, 18, 16]} />
        <meshStandardMaterial color="#fbf3e1" roughness={0.55} />
      </mesh>
      {/* Chocolate drizzle */}
      <mesh position={[0.008, 0.102, 0.004]} scale={[1, 0.35, 1]}>
        <sphereGeometry args={[0.02, 14, 12]} />
        <meshStandardMaterial color="#2a150d" roughness={0.2} />
      </mesh>
      {/* Mint leaf */}
      <mesh position={[0.032, 0.088, 0]} rotation={[0, 0.5, 0]}>
        <sphereGeometry args={[0.006, 8, 6]} />
        <meshStandardMaterial color="#2d5a27" roughness={0.8} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/*  Router                                                            */
/* ------------------------------------------------------------------ */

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
