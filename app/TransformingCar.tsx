'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export function TransformingCar() {
  const groupRef = useRef<THREE.Group>(null)
  const timeRef = useRef(0)

  // Car body parts refs
  const bodyRef = useRef<THREE.Mesh>(null)
  const roofRef = useRef<THREE.Mesh>(null)
  const hoodRef = useRef<THREE.Mesh>(null)
  const wheel1Ref = useRef<THREE.Mesh>(null)
  const wheel2Ref = useRef<THREE.Mesh>(null)
  const wheel3Ref = useRef<THREE.Mesh>(null)
  const wheel4Ref = useRef<THREE.Mesh>(null)
  const wingLeft = useRef<THREE.Mesh>(null)
  const wingRight = useRef<THREE.Mesh>(null)
  const jetLeft = useRef<THREE.Mesh>(null)
  const jetRight = useRef<THREE.Mesh>(null)
  const glowRef = useRef<THREE.Mesh>(null)

  // Materials
  const classicMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#8B0000',
    metalness: 0.3,
    roughness: 0.7
  }), [])

  const futuristicMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#00ffff',
    metalness: 0.9,
    roughness: 0.1,
    emissive: '#0088ff',
    emissiveIntensity: 0.3
  }), [])

  const wheelMaterial = useMemo(() => new THREE.MeshStandardMaterial({
    color: '#333333',
    metalness: 0.5,
    roughness: 0.5
  }), [])

  const glowMaterial = useMemo(() => new THREE.MeshBasicMaterial({
    color: '#00ffff',
    transparent: true,
    opacity: 0
  }), [])

  useFrame((state, delta) => {
    if (!groupRef.current) return

    timeRef.current += delta

    const time = timeRef.current
    const group = groupRef.current

    // Phase 1: Classic car (0-3s)
    // Phase 2: Transform to futuristic (3-6s)
    // Phase 3: Futuristic car (6-9s)
    // Phase 4: Transform to flying (9-12s)
    // Phase 5: Flying over ocean (12-20s)
    // Loop back

    const phase = (time % 20)

    // Body material transition
    if (bodyRef.current && roofRef.current && hoodRef.current) {
      if (phase < 3) {
        // Classic
        bodyRef.current.material = classicMaterial
        roofRef.current.material = classicMaterial
        hoodRef.current.material = classicMaterial
      } else if (phase < 6) {
        // Transitioning to futuristic
        const t = (phase - 3) / 3
        const lerpedMaterial = classicMaterial.clone()
        lerpedMaterial.color.lerp(new THREE.Color('#00ffff'), t)
        lerpedMaterial.metalness = THREE.MathUtils.lerp(0.3, 0.9, t)
        lerpedMaterial.roughness = THREE.MathUtils.lerp(0.7, 0.1, t)
        lerpedMaterial.emissive = new THREE.Color('#0088ff')
        lerpedMaterial.emissiveIntensity = t * 0.3
        bodyRef.current.material = lerpedMaterial
        roofRef.current.material = lerpedMaterial
        hoodRef.current.material = lerpedMaterial

        // Add glow effect
        if (glowRef.current) {
          glowMaterial.opacity = t * 0.3
        }
      } else {
        // Futuristic
        bodyRef.current.material = futuristicMaterial
        roofRef.current.material = futuristicMaterial
        hoodRef.current.material = futuristicMaterial

        if (glowRef.current) {
          glowMaterial.opacity = 0.3 + Math.sin(time * 3) * 0.1
        }
      }
    }

    // Wheel transformation and rotation
    const wheels = [wheel1Ref, wheel2Ref, wheel3Ref, wheel4Ref]
    wheels.forEach((wheelRef, i) => {
      if (wheelRef.current) {
        if (phase < 9) {
          // Normal wheels, rotating
          wheelRef.current.rotation.x += delta * 5
          wheelRef.current.scale.set(1, 1, 1)
        } else if (phase < 12) {
          // Transform wheels to jets
          const t = (phase - 9) / 3
          wheelRef.current.rotation.x += delta * 5 * (1 - t)
          const scale = 1 - t * 0.5
          wheelRef.current.scale.set(scale, scale, scale)
        } else {
          // Hidden wheels
          wheelRef.current.scale.set(0.5, 0.5, 0.5)
        }
      }
    })

    // Wings deployment
    if (wingLeft.current && wingRight.current) {
      if (phase < 9) {
        // Wings retracted
        wingLeft.current.scale.set(0.01, 1, 1)
        wingRight.current.scale.set(0.01, 1, 1)
      } else if (phase < 12) {
        // Wings deploying
        const t = (phase - 9) / 3
        const eased = 1 - Math.pow(1 - t, 3)
        wingLeft.current.scale.set(eased, 1, 1)
        wingRight.current.scale.set(eased, 1, 1)
      } else {
        // Wings fully deployed
        wingLeft.current.scale.set(1, 1, 1)
        wingRight.current.scale.set(1, 1, 1)
        // Slight wing animation
        const flutter = Math.sin(time * 2) * 0.05
        wingLeft.current.rotation.z = flutter
        wingRight.current.rotation.z = -flutter
      }
    }

    // Jets activation
    if (jetLeft.current && jetRight.current) {
      if (phase < 9) {
        jetLeft.current.scale.set(0, 0, 0)
        jetRight.current.scale.set(0, 0, 0)
      } else if (phase < 12) {
        const t = (phase - 9) / 3
        jetLeft.current.scale.set(t, t, t)
        jetRight.current.scale.set(t, t, t)
      } else {
        // Jets active with pulsing
        const pulse = 1 + Math.sin(time * 10) * 0.2
        jetLeft.current.scale.set(pulse, pulse, pulse * 2)
        jetRight.current.scale.set(pulse, pulse, pulse * 2)
      }
    }

    // Car position and movement
    if (phase < 9) {
      // On ground
      group.position.y = 0
      group.position.z = 0
      group.rotation.x = 0
    } else if (phase < 12) {
      // Taking off
      const t = (phase - 9) / 3
      group.position.y = t * 3
      group.rotation.x = -t * 0.3
    } else {
      // Flying over ocean
      const flyTime = phase - 12
      group.position.y = 3 + Math.sin(flyTime * 0.5) * 0.5
      group.position.z = flyTime * 2
      group.rotation.x = -0.3 + Math.sin(flyTime * 0.5) * 0.1

      // Banking motion
      group.rotation.z = Math.sin(flyTime * 0.3) * 0.1
    }

    // Reset position when loop completes
    if (phase >= 19.5) {
      group.position.set(0, 0, 0)
      group.rotation.set(0, 0, 0)
      timeRef.current = 0
    }
  })

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* Main body */}
      <mesh ref={bodyRef} position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[2, 0.6, 4]} />
        <meshStandardMaterial />
      </mesh>

      {/* Roof */}
      <mesh ref={roofRef} position={[0, 1, -0.5]} castShadow>
        <boxGeometry args={[1.8, 0.6, 2]} />
        <meshStandardMaterial />
      </mesh>

      {/* Hood */}
      <mesh ref={hoodRef} position={[0, 0.6, 1.5]} castShadow>
        <boxGeometry args={[1.8, 0.4, 1]} />
        <meshStandardMaterial />
      </mesh>

      {/* Wheels */}
      <mesh ref={wheel1Ref} position={[-1, 0, 1.2]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.4, 0.4, 0.3, 16]} />
        <primitive object={wheelMaterial} attach="material" />
      </mesh>
      <mesh ref={wheel2Ref} position={[1, 0, 1.2]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.4, 0.4, 0.3, 16]} />
        <primitive object={wheelMaterial} attach="material" />
      </mesh>
      <mesh ref={wheel3Ref} position={[-1, 0, -1.2]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.4, 0.4, 0.3, 16]} />
        <primitive object={wheelMaterial} attach="material" />
      </mesh>
      <mesh ref={wheel4Ref} position={[1, 0, -1.2]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.4, 0.4, 0.3, 16]} />
        <primitive object={wheelMaterial} attach="material" />
      </mesh>

      {/* Wings */}
      <mesh ref={wingLeft} position={[-1.5, 0.5, 0]} castShadow>
        <boxGeometry args={[2, 0.1, 1.5]} />
        <primitive object={futuristicMaterial} attach="material" />
      </mesh>
      <mesh ref={wingRight} position={[1.5, 0.5, 0]} castShadow>
        <boxGeometry args={[2, 0.1, 1.5]} />
        <primitive object={futuristicMaterial} attach="material" />
      </mesh>

      {/* Jet engines */}
      <mesh ref={jetLeft} position={[-0.7, 0.3, -2.2]}>
        <cylinderGeometry args={[0.15, 0.2, 0.6, 8]} />
        <meshBasicMaterial color="#ff6600" />
      </mesh>
      <mesh ref={jetRight} position={[0.7, 0.3, -2.2]}>
        <cylinderGeometry args={[0.15, 0.2, 0.6, 8]} />
        <meshBasicMaterial color="#ff6600" />
      </mesh>

      {/* Glow effect */}
      <mesh ref={glowRef} position={[0, 0.5, 0]} scale={1.2}>
        <boxGeometry args={[2.2, 0.8, 4.2]} />
        <primitive object={glowMaterial} attach="material" />
      </mesh>

      {/* Windows */}
      <mesh position={[0.8, 1.1, -0.5]}>
        <boxGeometry args={[0.05, 0.4, 1.8]} />
        <meshStandardMaterial color="#333333" transparent opacity={0.3} />
      </mesh>
      <mesh position={[-0.8, 1.1, -0.5]}>
        <boxGeometry args={[0.05, 0.4, 1.8]} />
        <meshStandardMaterial color="#333333" transparent opacity={0.3} />
      </mesh>
    </group>
  )
}
