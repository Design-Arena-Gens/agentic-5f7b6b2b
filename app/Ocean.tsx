'use client'

import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function Ocean() {
  const meshRef = useRef<THREE.Mesh>(null)

  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.elapsedTime
      const position = meshRef.current.geometry.attributes.position

      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i)
        const y = position.getY(i)
        const wave1 = Math.sin(x * 0.5 + time) * 0.1
        const wave2 = Math.sin(y * 0.3 + time * 0.7) * 0.1
        const wave3 = Math.sin((x + y) * 0.2 + time * 0.5) * 0.05
        position.setZ(i, wave1 + wave2 + wave3)
      }

      position.needsUpdate = true
      meshRef.current.geometry.computeVertexNormals()
    }
  })

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.5, 0]} receiveShadow>
      <planeGeometry args={[200, 200, 100, 100]} />
      <meshStandardMaterial
        color="#006994"
        transparent
        opacity={0.8}
        metalness={0.8}
        roughness={0.2}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}
