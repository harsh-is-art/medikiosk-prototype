import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import * as THREE from 'three';

/**
 * Detect initial hardware capability.
 * Devices with <= 4 logical cores or mobile start with conservative particle count.
 */
function getInitialPerformanceTier() {
  if (typeof navigator === 'undefined') return { enableBloom: true, particleCount: 72 };
  
  const concurrency = navigator.hardwareConcurrency || 4;
  const isMobile = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent || '');
  
  if (concurrency <= 2 || isMobile) {
    return { enableBloom: false, particleCount: 30 };
  }
  if (concurrency <= 4) {
    return { enableBloom: true, particleCount: 48 };
  }
  return { enableBloom: true, particleCount: 72 };
}

/**
 * Floating Triangular Particles Group.
 * Creates tiny, ambient glowing triangular specks distributed across the entire screen
 * with slow, tranquil drift and tumbling rotation.
 */
function FloatingTriangles({ enableBloom, onDegradePerformance, particleCount }) {
  const groupRef = useRef();

  // Scaled-down tiny triangle geometry (~70% reduction in base dimension)
  const triangleGeometry = useMemo(() => {
    const geom = new THREE.BufferGeometry();
    const vertices = new Float32Array([
      -0.075, -0.055, 0,
       0.075, -0.055, 0,
       0.0,    0.082, 0
    ]);
    geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
    geom.computeVertexNormals();
    return geom;
  }, []);

  // Curated teal/cyan palette matching MediKiosk accent system
  const particleColors = useMemo(() => [
    '#14b8a6', // Primary Teal 500
    '#2dd4bf', // Radiant Aqua 400
    '#06b6d4', // Cyan 500
    '#5eead4', // Soft Glowing Mint/Teal 300
    '#0d9488'  // Deep Hospital Teal 600
  ], []);

  // Generate randomized particles spread across the FULL viewport (edge to edge, top to bottom)
  const particles = useMemo(() => {
    const items = [];
    const count = particleCount;
    for (let i = 0; i < count; i++) {
      items.push({
        id: i,
        // Full screen wide spread spanning edges and corners (X: -12 to +12, Y: -6.5 to +6.5)
        initialPos: [
          (Math.random() - 0.5) * 24,
          (Math.random() - 0.5) * 13,
          (Math.random() - 0.5) * 5
        ],
        // Noticeably slower, calm ambient drift (barely perceptible motion at a glance)
        velocity: [
          (Math.random() - 0.5) * 0.0006,
          0.0007 + Math.random() * 0.0009, // Gentle upward buoyant float
          (Math.random() - 0.5) * 0.0004
        ],
        // Calm, unhurried tumbling rotation on axes
        rotSpeed: [
          (Math.random() - 0.5) * 0.0016,
          (Math.random() - 0.5) * 0.0020,
          (Math.random() - 0.5) * 0.0012
        ],
        // Subtle size variation among the tiny particles (0.65 to 1.15)
        scale: 0.65 + Math.random() * 0.50,
        color: particleColors[i % particleColors.length],
        // Varied emissive intensity for organic shimmer
        emissiveIntensity: 1.6 + Math.random() * 1.5,
        opacity: 0.60 + Math.random() * 0.35
      });
    }
    return items;
  }, [particleColors, particleCount]);

  const meshRefs = useRef([]);

  // Frame rate monitoring for dynamic degradation if frame time exceeds threshold
  const frameStats = useRef({ frameCount: 0, slowFrames: 0, checked: false });

  useFrame((_, delta) => {
    // Pause animation when browser tab is hidden to conserve resources
    if (typeof document !== 'undefined' && document.hidden) return;

    // Performance safeguard: sample first 90 frames (~1.5s)
    if (!frameStats.current.checked && enableBloom) {
      frameStats.current.frameCount++;
      if (delta > 0.026) { // > 26ms per frame = < 38 FPS
        frameStats.current.slowFrames++;
      }
      if (frameStats.current.frameCount >= 90) {
        frameStats.current.checked = true;
        if (frameStats.current.slowFrames > 28 && onDegradePerformance) {
          onDegradePerformance();
        }
      }
    }

    // Update particles position and slow rotation
    for (let i = 0; i < particles.length; i++) {
      const mesh = meshRefs.current[i];
      if (!mesh) continue;
      const p = particles[i];

      // Translate with slow drift
      mesh.position.x += p.velocity[0];
      mesh.position.y += p.velocity[1];
      mesh.position.z += p.velocity[2];

      // Slow tumble rotation
      mesh.rotation.x += p.rotSpeed[0];
      mesh.rotation.y += p.rotSpeed[1];
      mesh.rotation.z += p.rotSpeed[2];

      // Continuous full-screen edge wrap-around maintaining edge-to-edge distribution
      if (mesh.position.y > 6.5) {
        mesh.position.y = -6.5;
        mesh.position.x = (Math.random() - 0.5) * 24;
        mesh.position.z = (Math.random() - 0.5) * 5;
      }
      if (mesh.position.y < -6.5) mesh.position.y = 6.5;
      if (mesh.position.x > 12.0) mesh.position.x = -12.0;
      if (mesh.position.x < -12.0) mesh.position.x = 12.0;
    }
  });

  return (
    <group ref={groupRef}>
      <ambientLight intensity={0.5} />
      {particles.map((p, idx) => (
        <mesh
          key={p.id}
          ref={(el) => (meshRefs.current[idx] = el)}
          geometry={triangleGeometry}
          position={p.initialPos}
          scale={[p.scale, p.scale, p.scale]}
        >
          <meshStandardMaterial
            color={p.color}
            emissive={p.color}
            emissiveIntensity={p.emissiveIntensity}
            transparent
            opacity={p.opacity}
            side={THREE.DoubleSide}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

class WebGLErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(err) {
    console.warn('[ParticleBackground3D] WebGL canvas disabled due to device capability:', err?.message);
  }
  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

/**
 * 3D Ambient Glowing Particle Background.
 * Renders a full-screen, non-interactive fixed WebGL canvas behind all application UI.
 * Features tiny ambient specks distributed across the entire screen with slow peaceful motion.
 */
export default function ParticleBackground3D() {
  const [tier] = useState(getInitialPerformanceTier);
  const [enableBloom, setEnableBloom] = useState(tier.enableBloom);
  const [particleCount, setParticleCount] = useState(tier.particleCount);

  const handleDegradePerformance = () => {
    console.info('[ParticleBackground3D] Adaptive performance safeguard triggered: switching to lightweight emissive tier.');
    setEnableBloom(false);
    setParticleCount(36);
  };

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
      style={{ width: '100vw', height: '100vh' }}
    >
      <WebGLErrorBoundary>
        <Canvas
          camera={{ position: [0, 0, 7], fov: 50 }}
          // Cap device pixel ratio at 1.25x to reduce GPU fillrate workload by 60%+ on retina displays
          dpr={Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 1.25)}
          gl={{
            antialias: false,
            powerPreference: 'high-performance',
            alpha: true
          }}
          style={{ pointerEvents: 'none', width: '100%', height: '100%' }}
        >
          <FloatingTriangles
            enableBloom={enableBloom}
            onDegradePerformance={handleDegradePerformance}
            particleCount={particleCount}
          />

          {/* Proportional Bloom Pass: tighter radius & intensity tailored to small specks of light */}
          {enableBloom && (
            <EffectComposer multisampling={0}>
              <Bloom
                intensity={1.15}
                luminanceThreshold={0.20}
                luminanceSmoothing={0.90}
                mipmapBlur
                radius={0.52}
              />
            </EffectComposer>
          )}
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
