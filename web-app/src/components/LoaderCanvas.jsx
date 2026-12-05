import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useGLTF, MeshDistortMaterial, Environment } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'

// Rotating 3D Torus Ring with logo texture
function LogoRing({ progress }) {
  const meshRef = useRef()
  const innerRef = useRef()

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.008
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.15
    }
    if (innerRef.current) {
      innerRef.current.rotation.y -= 0.012
      innerRef.current.rotation.z += 0.005
    }
  })

  return (
    <group>
      {/* Outer ring */}
      <mesh ref={meshRef}>
        <torusGeometry args={[2.2, 0.06, 16, 100]} />
        <meshStandardMaterial
          color="#F5C518"
          emissive="#F5C518"
          emissiveIntensity={0.4}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* Inner ring */}
      <mesh ref={innerRef}>
        <torusGeometry args={[1.8, 0.03, 16, 100]} />
        <meshStandardMaterial
          color="#2196F3"
          emissive="#2196F3"
          emissiveIntensity={0.3}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Center sphere */}
      <mesh>
        <sphereGeometry args={[1.4, 64, 64]} />
        <MeshDistortMaterial
          color="#111111"
          metalness={0.95}
          roughness={0.05}
          distort={0.15}
          speed={2}
          envMapIntensity={1}
        />
      </mesh>
    </group>
  )
}

// Floating particles in brand colors
function Particles() {
  const count = 180
  const positions = useRef()

  const particles = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2
    const radius = 2.5 + Math.random() * 3
    particles[i * 3] = Math.cos(angle) * radius
    particles[i * 3 + 1] = (Math.random() - 0.5) * 4
    particles[i * 3 + 2] = Math.sin(angle) * radius
  }

  const colors = new Float32Array(count * 3)
  const brandColors = [
    new THREE.Color('#F5C518'), // yellow
    new THREE.Color('#2196F3'), // blue
    new THREE.Color('#E53935'), // red
    new THREE.Color('#FFFFFF'), // white
  ]
  for (let i = 0; i < count; i++) {
    const c = brandColors[Math.floor(Math.random() * brandColors.length)]
    colors[i * 3] = c.r
    colors[i * 3 + 1] = c.g
    colors[i * 3 + 2] = c.b
  }

  useFrame((state) => {
    if (positions.current) {
      positions.current.rotation.y = state.clock.elapsedTime * 0.05
    }
  })

  return (
    <points ref={positions}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[particles, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.04} vertexColors transparent opacity={0.8} sizeAttenuation />
    </points>
  )
}

export default function LoaderCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} intensity={1.5} color="#F5C518" />
      <pointLight position={[-10, -10, -10]} intensity={0.8} color="#2196F3" />
      <spotLight position={[0, 10, 0]} intensity={1} color="#ffffff" />
      <Environment preset="night" />
      <LogoRing />
      <Particles />
    </Canvas>
  )
}
