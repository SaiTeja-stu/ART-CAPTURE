import { useEffect, useRef } from 'react'
import * as THREE from 'three'

// City coordinates (latitude, longitude in degrees)
const LOCATIONS = {
  Visakhapatnam: { lat: 17.7383, lon: 83.3155, label: 'Visakhapatnam' },
  Hyderabad: { lat: 17.4156, lon: 78.4357, label: 'Hyderabad' },
  Tirupati: { lat: 13.6288, lon: 79.4192, label: 'Tirupati' },
}

// Convert lat/lon to 3D Cartesian coordinates on sphere
function latLonToVector3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180)
  const theta = (lon + 180) * (Math.PI / 180)
  const x = -(radius * Math.sin(phi) * Math.cos(theta))
  const z = radius * Math.sin(phi) * Math.sin(theta)
  const y = radius * Math.cos(phi)
  return new THREE.Vector3(x, y, z)
}

export default function Globe3D({ selectedCity = 'Visakhapatnam', onSelectCity, className = '' }) {
  const containerRef = useRef(null)
  const sceneRef = useRef(null)
  const globeGroupRef = useRef(null)
  const targetRotationRef = useRef({ y: 0, x: 0 })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const width = container.clientWidth || 300
    const height = container.clientHeight || 300

    // Scene, Camera, Renderer
    const scene = new THREE.Scene()
    sceneRef.current = scene

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
    camera.position.z = 210

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setSize(width, height)
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    container.appendChild(renderer.domElement)

    // Master Globe Group
    const globeGroup = new THREE.Group()
    globeGroupRef.current = globeGroup
    scene.add(globeGroup)

    const RADIUS = 68

    // 1. Dark Core Sphere
    const sphereGeo = new THREE.SphereGeometry(RADIUS - 0.5, 36, 36)
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0x08080c,
      transparent: true,
      opacity: 0.9,
    })
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat)
    globeGroup.add(sphereMesh)

    // 2. Wireframe / Latitude-Longitude Grid
    const wireGeo = new THREE.WireframeGeometry(new THREE.SphereGeometry(RADIUS, 18, 14))
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x2a2a38,
      transparent: true,
      opacity: 0.45,
    })
    const wireMesh = new THREE.LineSegments(wireGeo, wireMat)
    globeGroup.add(wireMesh)

    // 3. Ambient Particle Dots around Globe
    const particleCount = 450
    const particlePositions = new Float32Array(particleCount * 3)
    for (let i = 0; i < particleCount; i++) {
      const u = Math.random()
      const v = Math.random()
      const theta = u * 2.0 * Math.PI
      const phi = Math.acos(2.0 * v - 1.0)
      const r = RADIUS + (Math.random() * 2 - 1)
      const sinPhi = Math.sin(phi)
      particlePositions[i * 3] = r * sinPhi * Math.cos(theta)
      particlePositions[i * 3 + 1] = r * sinPhi * Math.sin(theta)
      particlePositions[i * 3 + 2] = r * Math.cos(phi)
    }
    const particleGeo = new THREE.BufferGeometry()
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3))
    const particleMat = new THREE.PointsMaterial({
      color: 0x5a5a72,
      size: 1.8,
      transparent: true,
      opacity: 0.65,
    })
    const particlePoints = new THREE.Points(particleGeo, particleMat)
    globeGroup.add(particlePoints)

    // 4. Pin Markers for Branches
    const pinGroup = new THREE.Group()
    globeGroup.add(pinGroup)

    const pinMeshes = {}
    Object.entries(LOCATIONS).forEach(([city, coords]) => {
      const pos = latLonToVector3(coords.lat, coords.lon, RADIUS)

      // Base pin dot
      const pinGeo = new THREE.SphereGeometry(2.4, 16, 16)
      const pinMat = new THREE.MeshBasicMaterial({
        color: city === selectedCity ? 0xE5B869 : 0xffffff,
      })
      const pinMesh = new THREE.Mesh(pinGeo, pinMat)
      pinMesh.position.copy(pos)
      pinGroup.add(pinMesh)

      // Outer glowing ring
      const ringGeo = new THREE.RingGeometry(3.5, 4.6, 24)
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0xE5B869,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: city === selectedCity ? 0.9 : 0.3,
      })
      const ringMesh = new THREE.Mesh(ringGeo, ringMat)
      ringMesh.position.copy(pos)
      ringMesh.lookAt(pos.clone().multiplyScalar(2))
      pinGroup.add(ringMesh)

      pinMeshes[city] = { pin: pinMesh, ring: ringMesh, pos }
    })

    // Drag interaction to spin
    let isDragging = false
    let prevMouseX = 0
    let prevMouseY = 0

    const onPointerDown = (e) => {
      isDragging = true
      prevMouseX = e.clientX || (e.touches && e.touches[0].clientX) || 0
      prevMouseY = e.clientY || (e.touches && e.touches[0].clientY) || 0
    }

    const onPointerMove = (e) => {
      if (!isDragging) return
      const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0
      const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0
      const deltaX = clientX - prevMouseX
      const deltaY = clientY - prevMouseY
      prevMouseX = clientX
      prevMouseY = clientY

      globeGroup.rotation.y += deltaX * 0.008
      globeGroup.rotation.x += deltaY * 0.008
      globeGroup.rotation.x = Math.max(-0.6, Math.min(0.6, globeGroup.rotation.x))
    }

    const onPointerUp = () => {
      isDragging = false
    }

    container.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    // Resize handler
    const handleResize = () => {
      if (!container) return
      const w = container.clientWidth
      const h = container.clientHeight
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', handleResize)

    // Animation Loop
    let animationFrameId
    let time = 0

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate)
      time += 0.03

      // Rotate towards target city or gentle auto rotation
      if (!isDragging) {
        globeGroup.rotation.y = THREE.MathUtils.lerp(
          globeGroup.rotation.y,
          targetRotationRef.current.y,
          0.05
        )
        globeGroup.rotation.x = THREE.MathUtils.lerp(
          globeGroup.rotation.x,
          targetRotationRef.current.x,
          0.05
        )
      }

      // Pulse active pin ring
      Object.entries(pinMeshes).forEach(([city, { ring }]) => {
        if (city === selectedCity) {
          const scale = 1 + 0.2 * Math.sin(time * 3)
          ring.scale.set(scale, scale, 1)
          ring.material.opacity = 0.6 + 0.35 * Math.sin(time * 3)
        } else {
          ring.scale.set(1, 1, 1)
          ring.material.opacity = 0.25
        }
      })

      renderer.render(scene, camera)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', handleResize)
      container.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement)
      }
      renderer.dispose()
    }
  }, [])

  // Rotate globe when selectedCity changes
  useEffect(() => {
    const coords = LOCATIONS[selectedCity]
    if (!coords || !globeGroupRef.current) return

    // Calculate rotation angles so India / city faces front (+Z)
    // Longitude 80E needs rotation of approx -lon in radians
    const targetY = -((coords.lon - 15) * (Math.PI / 180))
    const targetX = (coords.lat - 5) * (Math.PI / 180) * 0.4
    targetRotationRef.current = { y: targetY, x: targetX }
  }, [selectedCity])

  return (
    <div className={`relative flex items-center justify-center overflow-hidden ${className}`}>
      <div ref={containerRef} className="w-full h-full min-h-[220px] sm:min-h-[260px] cursor-grab active:cursor-grabbing" />
      <div className="pointer-events-none absolute bottom-2 left-0 right-0 text-center">
        <span className="font-mono text-[10px] tracking-widest text-[#E5B869] uppercase bg-black/60 backdrop-blur-md px-3 py-1 rounded-full border border-white/10">
          ● {selectedCity} Studio Coordinates
        </span>
      </div>
    </div>
  )
}
