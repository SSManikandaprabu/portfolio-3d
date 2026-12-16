import { Component, type ReactNode, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import * as THREE from "three";

interface SculptureProps {
  reducedMotion: boolean;
}

function ChromeSculptureAssembly({ reducedMotion }: SculptureProps) {
  const groupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const knotRef = useRef<THREE.Mesh>(null);

  const chromeMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#ece8e0"),
        metalness: 1,
        roughness: 0.05,
        clearcoat: 1,
        clearcoatRoughness: 0.04,
        iridescence: 0.28,
        iridescenceIOR: 1.35,
        envMapIntensity: 2.2,
      }),
    []
  );

  const goldMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#C6A46A"),
        metalness: 0.96,
        roughness: 0.16,
        clearcoat: 0.8,
        envMapIntensity: 1.9,
      }),
    []
  );

  const darkChromeMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#1d2028"),
        metalness: 0.95,
        roughness: 0.14,
        clearcoat: 1,
        envMapIntensity: 1.8,
      }),
    []
  );

  useFrame((state, delta) => {
    if (reducedMotion) return;

    const targetX = state.pointer.y * 0.28;
    const targetY = state.pointer.x * 0.42;

    if (groupRef.current) {
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetX,
        0.04
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetY,
        0.04
      );
    }

    if (knotRef.current) {
      knotRef.current.rotation.y += delta * 0.16;
      knotRef.current.rotation.z += delta * 0.07;
    }

    if (ringARef.current) {
      ringARef.current.rotation.z -= delta * 0.14;
      ringARef.current.rotation.x += delta * 0.05;
    }

    if (ringBRef.current) {
      ringBRef.current.rotation.y += delta * 0.11;
    }
  });

  return (
    <Float
      speed={reducedMotion ? 0 : 1.35}
      rotationIntensity={reducedMotion ? 0 : 0.18}
      floatIntensity={reducedMotion ? 0 : 0.35}
    >
      <group ref={groupRef} scale={1.08}>
        <mesh ref={knotRef} material={chromeMaterial} castShadow receiveShadow>
          <torusKnotGeometry args={[1.05, 0.3, 240, 48, 2, 3]} />
        </mesh>

        <mesh
          ref={ringARef}
          material={goldMaterial}
          rotation={[Math.PI / 3.2, Math.PI / 6, 0]}
        >
          <torusGeometry args={[1.95, 0.016, 24, 160]} />
        </mesh>

        <mesh
          ref={ringBRef}
          material={darkChromeMaterial}
          rotation={[-Math.PI / 4, Math.PI / 5, Math.PI / 8]}
        >
          <torusGeometry args={[2.28, 0.022, 24, 160]} />
        </mesh>

        <mesh position={[1.95, 0.15, 0]} material={goldMaterial}>
          <sphereGeometry args={[0.065, 24, 24]} />
        </mesh>
        <mesh position={[-1.75, -0.95, 0.4]} material={chromeMaterial}>
          <sphereGeometry args={[0.05, 24, 24]} />
        </mesh>
      </group>
    </Float>
  );
}

class CanvasErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function StaticChromeFallback() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="relative h-64 w-64 rounded-full border border-[#C6A46A]/30 bg-gradient-to-br from-[#F3F0E9]/20 via-[#111216] to-[#C6A46A]/15 shadow-[0_0_90px_rgba(198,164,106,0.16)] sm:h-80 sm:w-80">
        <div className="absolute inset-5 rounded-full border border-white/15 bg-gradient-to-tr from-transparent via-white/10 to-[#C6A46A]/20" />
        <div className="absolute inset-12 rounded-full border border-[#C6A46A]/40" />
      </div>
    </div>
  );
}

export function HeroChromeSculpture({
  reducedMotion,
  lowPower,
}: {
  reducedMotion: boolean;
  lowPower: boolean;
}) {
  if (lowPower) {
    return <StaticChromeFallback />;
  }

  return (
    <CanvasErrorBoundary fallback={<StaticChromeFallback />}>
      <Canvas
        dpr={[1, 1.8]}
        camera={{ position: [0, 0, 6.2], fov: 38 }}
        gl={{
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        className="h-full w-full"
      >
        <ambientLight intensity={0.22} />
        <directionalLight position={[5, 5, 4]} intensity={1.8} color="#F3F0E9" />
        <directionalLight position={[-5, -3, 2]} intensity={1.1} color="#C6A46A" />
        <pointLight position={[0, 3, -3]} intensity={1.4} color="#9bb4d8" />

        <Environment resolution={256} frames={1}>
          <group rotation={[-Math.PI / 4, 0, 0]}>
            <Lightformer
              form="rect"
              intensity={4.5}
              color="#F3F0E9"
              scale={[10, 2.5, 1]}
              position={[0, 5, -3]}
            />
            <Lightformer
              form="rect"
              intensity={3}
              color="#C6A46A"
              scale={[6, 2, 1]}
              position={[-6, 1, 3]}
              rotation={[0, Math.PI / 2, 0]}
            />
            <Lightformer
              form="ring"
              intensity={2.4}
              color="#d8e2f0"
              scale={[5, 5, 1]}
              position={[6, -2, 2]}
              rotation={[0, -Math.PI / 2, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.6}
              color="#C6A46A"
              scale={[8, 1.5, 1]}
              position={[0, -5, 1]}
              rotation={[Math.PI / 2, 0, 0]}
            />
          </group>
        </Environment>

        <ChromeSculptureAssembly reducedMotion={reducedMotion} />
      </Canvas>
    </CanvasErrorBoundary>
  );
}
