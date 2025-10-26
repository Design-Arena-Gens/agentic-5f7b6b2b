'use client'

import { Canvas } from '@react-three/fiber'
import { OrbitControls, Sky, Environment } from '@react-three/drei'
import { TransformingCar } from './TransformingCar'
import { Ocean } from './Ocean'

export default function CarScene() {
  return (
    <div style={{ width: '100vw', height: '100vh', background: '#87CEEB' }}>
      <Canvas camera={{ position: [8, 5, 8], fov: 60 }}>
        <Sky sunPosition={[100, 20, 100]} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} castShadow />
        <pointLight position={[-10, 10, -10]} intensity={0.5} />

        <TransformingCar />
        <Ocean />

        <OrbitControls
          enablePan={false}
          minDistance={5}
          maxDistance={30}
          maxPolarAngle={Math.PI / 2}
        />
        <Environment preset="sunset" />
      </Canvas>
    </div>
  )
}
