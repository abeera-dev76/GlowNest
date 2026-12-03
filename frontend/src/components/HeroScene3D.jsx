import { OrbitControls } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

const PETAL_CONFIGS = [
  { pos: [-1.45, 0.85, -0.4], rot: [0.4, 0.5, 0.3], scale: 0.75, matIndex: 0 },
  { pos: [1.5, 0.45, -0.25], rot: [-0.3, -0.6, -0.5], scale: 0.85, matIndex: 1 },
  { pos: [-1.15, -0.75, 0.45], rot: [0.6, 0.2, -0.4], scale: 0.65, matIndex: 0 },
  { pos: [1.25, -0.9, 0.35], rot: [-0.5, 0.4, 0.6], scale: 0.7, matIndex: 2 },
  { pos: [0.25, 1.45, -0.7], rot: [0.3, -0.3, 0.2], scale: 0.6, matIndex: 1 },
];

function createSoftShadowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      4,
      size / 2,
      size / 2,
      size / 2
    );
    grad.addColorStop(0, 'rgba(110, 68, 86, 0.26)');
    grad.addColorStop(0.55, 'rgba(110, 68, 86, 0.10)');
    grad.addColorStop(1, 'rgba(110, 68, 86, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function EditorialComposition({ reducedMotion }) {
  const floatGroupRef = useRef(null);
  const bottleRef = useRef(null);
  const petalsRef = useRef(null);

  const assets = useMemo(() => {
    // Bottle outer glass silhouette
    const glassPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.58, 0.0),
      new THREE.Vector2(0.64, 0.08),
      new THREE.Vector2(0.64, 1.28),
      new THREE.Vector2(0.56, 1.48),
      new THREE.Vector2(0.26, 1.62),
      new THREE.Vector2(0.24, 1.82),
      new THREE.Vector2(0.27, 1.84),
      new THREE.Vector2(0.24, 1.86),
    ];

    // Inner serum liquid silhouette
    const liquidPoints = [
      new THREE.Vector2(0.0, 0.1),
      new THREE.Vector2(0.54, 0.1),
      new THREE.Vector2(0.56, 0.16),
      new THREE.Vector2(0.56, 1.15),
      new THREE.Vector2(0.49, 1.24),
      new THREE.Vector2(0.0, 1.24),
    ];

    // Petal geometry (reused across all petals)
    const petalShape = new THREE.Shape();
    petalShape.moveTo(0, 0);
    petalShape.bezierCurveTo(0.18, 0.14, 0.22, 0.42, 0, 0.56);
    petalShape.bezierCurveTo(-0.22, 0.42, -0.18, 0.14, 0, 0);
    const petalGeo = new THREE.ShapeGeometry(petalShape, 12);
    petalGeo.center();

    // Leaf geometry (reused)
    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.16, 0.25, 0, 0.62);
    leafShape.quadraticCurveTo(-0.16, 0.25, 0, 0);
    const leafGeo = new THREE.ShapeGeometry(leafShape, 10);

    // Shared geometries
    const glassGeo = new THREE.LatheGeometry(glassPoints, 32);
    const liquidGeo = new THREE.LatheGeometry(liquidPoints, 24);
    const labelGeo = new THREE.CylinderGeometry(
      0.646,
      0.646,
      0.62,
      32,
      1,
      true,
      -Math.PI * 0.42,
      Math.PI * 0.84
    );
    const labelBandGeo = new THREE.CylinderGeometry(
      0.648,
      0.648,
      0.03,
      32,
      1,
      true,
      -Math.PI * 0.42,
      Math.PI * 0.84
    );
    const pipetteGeo = new THREE.CylinderGeometry(0.045, 0.03, 1.3, 12);
    const collarGeo = new THREE.CylinderGeometry(0.27, 0.28, 0.22, 24);
    const bulbGeo = new THREE.CapsuleGeometry(0.16, 0.28, 8, 16);
    const stemGeo = new THREE.CylinderGeometry(0.018, 0.024, 1.7, 6);
    const pearlGeo = new THREE.SphereGeometry(1, 14, 14);
    const shadowGeo = new THREE.CircleGeometry(1.75, 24);

    // Shared materials (no expensive multi-pass transmission FBO)
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: '#FFF7F9',
      transparent: true,
      opacity: 0.42,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      ior: 1.48,
      reflectivity: 0.9,
      depthWrite: false,
    });
    const liquidMat = new THREE.MeshStandardMaterial({
      color: '#D892A8',
      roughness: 0.2,
      metalness: 0.04,
      transparent: true,
      opacity: 0.9,
    });
    const labelMat = new THREE.MeshStandardMaterial({
      color: '#FFF9F5',
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    const labelBandMat = new THREE.MeshStandardMaterial({
      color: '#A66B83',
      roughness: 0.5,
      side: THREE.DoubleSide,
    });
    const pipetteMat = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      transparent: true,
      opacity: 0.45,
      roughness: 0.15,
    });
    const collarMat = new THREE.MeshStandardMaterial({
      color: '#D9B7A6',
      metalness: 0.78,
      roughness: 0.26,
    });
    const bulbMat = new THREE.MeshStandardMaterial({
      color: '#F8EDEF',
      roughness: 0.5,
      metalness: 0.05,
    });
    const petalMats = [
      new THREE.MeshStandardMaterial({
        color: '#F3D4DE',
        roughness: 0.55,
        side: THREE.DoubleSide,
      }),
      new THREE.MeshStandardMaterial({
        color: '#E8B6C7',
        roughness: 0.55,
        side: THREE.DoubleSide,
      }),
      new THREE.MeshStandardMaterial({
        color: '#DF9FB5',
        roughness: 0.55,
        side: THREE.DoubleSide,
      }),
    ];
    const stemMat = new THREE.MeshStandardMaterial({ color: '#8FA38E', roughness: 0.7 });
    const leafMat = new THREE.MeshStandardMaterial({
      color: '#9DB29B',
      roughness: 0.6,
      side: THREE.DoubleSide,
    });
    const pearlMat = new THREE.MeshPhysicalMaterial({
      color: '#FFF9F5',
      roughness: 0.12,
      clearcoat: 1,
    });
    const shadowTex = createSoftShadowTexture();
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });

    return {
      geometries: [
        glassGeo,
        liquidGeo,
        labelGeo,
        labelBandGeo,
        pipetteGeo,
        collarGeo,
        bulbGeo,
        petalGeo,
        leafGeo,
        stemGeo,
        pearlGeo,
        shadowGeo,
      ],
      materials: [
        glassMat,
        liquidMat,
        labelMat,
        labelBandMat,
        pipetteMat,
        collarMat,
        bulbMat,
        ...petalMats,
        stemMat,
        leafMat,
        pearlMat,
        shadowMat,
      ],
      textures: [shadowTex],
      glassGeo,
      liquidGeo,
      labelGeo,
      labelBandGeo,
      pipetteGeo,
      collarGeo,
      bulbGeo,
      petalGeo,
      leafGeo,
      stemGeo,
      pearlGeo,
      shadowGeo,
      glassMat,
      liquidMat,
      labelMat,
      labelBandMat,
      pipetteMat,
      collarMat,
      bulbMat,
      petalMats,
      stemMat,
      leafMat,
      pearlMat,
      shadowMat,
    };
  }, []);

  useEffect(() => {
    return () => {
      assets.geometries.forEach((g) => g.dispose());
      assets.materials.forEach((m) => m.dispose());
      assets.textures.forEach((t) => t.dispose());
    };
  }, [assets]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const lerpFactor = Math.min(1, delta * 3);

    if (floatGroupRef.current) {
      floatGroupRef.current.position.y = Math.sin(t * 1.4) * 0.08;
    }

    if (bottleRef.current) {
      const targetY = state.pointer.x * 0.25 + t * 0.16;
      const targetX = -state.pointer.y * 0.1;
      bottleRef.current.rotation.y = THREE.MathUtils.lerp(
        bottleRef.current.rotation.y,
        targetY,
        lerpFactor
      );
      bottleRef.current.rotation.x = THREE.MathUtils.lerp(
        bottleRef.current.rotation.x,
        targetX,
        lerpFactor
      );
    }

    if (petalsRef.current) {
      const children = petalsRef.current.children;
      for (let i = 0; i < children.length; i += 1) {
        const child = children[i];
        const baseY = PETAL_CONFIGS[i].pos[1];
        child.position.y = baseY + Math.sin(t * 1.1 + i * 1.3) * 0.06;
        child.rotation.z = PETAL_CONFIGS[i].rot[2] + Math.sin(t * 0.7 + i) * 0.08;
      }
    }
  });

  return (
    <>
      <group ref={floatGroupRef}>
        {/* Serum Bottle */}
        <group ref={bottleRef} position={[0, -0.95, 0]}>
          <mesh geometry={assets.liquidGeo} material={assets.liquidMat} />
          <mesh geometry={assets.pipetteGeo} material={assets.pipetteMat} position={[0, 1.1, 0]} />
          <mesh geometry={assets.glassGeo} material={assets.glassMat} />
          <mesh geometry={assets.labelGeo} material={assets.labelMat} position={[0, 0.72, 0]} />
          <mesh
            geometry={assets.labelBandGeo}
            material={assets.labelBandMat}
            position={[0, 0.96, 0]}
          />
          <mesh geometry={assets.collarGeo} material={assets.collarMat} position={[0, 1.88, 0]} />
          <mesh geometry={assets.bulbGeo} material={assets.bulbMat} position={[0, 2.18, 0]} />
        </group>

        {/* Floating Petals (shared geometry & 3 shared materials) */}
        <group ref={petalsRef}>
          {PETAL_CONFIGS.map((p, i) => (
            <mesh
              key={i}
              geometry={assets.petalGeo}
              material={assets.petalMats[p.matIndex]}
              position={p.pos}
              rotation={p.rot}
              scale={p.scale}
            />
          ))}
        </group>

        {/* Botanical Stem, Leaves & Pearls */}
        <group position={[-1.2, -1.1, -0.85]} rotation={[0.1, 0.3, -0.25]}>
          <mesh geometry={assets.stemGeo} material={assets.stemMat} position={[0, 0.8, 0]} />
          <mesh
            geometry={assets.leafGeo}
            material={assets.leafMat}
            position={[0, 0.5, 0]}
            rotation={[0.2, 0.3, -0.65]}
          />
          <mesh
            geometry={assets.leafGeo}
            material={assets.leafMat}
            position={[0, 1.05, 0]}
            rotation={[-0.2, -0.3, 0.6]}
          />
          <mesh
            geometry={assets.pearlGeo}
            material={assets.pearlMat}
            position={[2.25, 0.15, 1.1]}
            scale={0.13}
          />
          <mesh
            geometry={assets.pearlGeo}
            material={assets.pearlMat}
            position={[2.55, 0.35, 0.9]}
            scale={0.08}
          />
        </group>
      </group>

      {/* Lightweight local contact shadow disc */}
      <mesh
        geometry={assets.shadowGeo}
        material={assets.shadowMat}
        position={[0, -1.35, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
    </>
  );
}

export default function HeroScene3D({ reducedMotion = false, isActive = true }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={isActive && !reducedMotion ? 'always' : 'demand'}
      camera={{ position: [0, 0.35, 4.4], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      className="h-full w-full touch-pan-y"
    >
      {/* 100% local procedural studio lighting rig (zero external HDR network requests) */}
      <ambientLight intensity={0.95} color="#FFF9F5" />
      <hemisphereLight args={['#FFF9F5', '#EED3DD', 0.75]} />
      <directionalLight position={[4, 6, 4]} intensity={1.45} color="#FFF6EE" />
      <directionalLight position={[-4, 2, -3]} intensity={0.65} color="#F8EDEF" />
      <pointLight position={[-3, 2, 3]} intensity={1.1} color="#F4C7D7" />
      <pointLight position={[2, -1.5, 2.5]} intensity={0.75} color="#A66B83" />

      <EditorialComposition reducedMotion={reducedMotion} />

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.05}
        minPolarAngle={Math.PI / 2.6}
        maxPolarAngle={Math.PI / 1.85}
        rotateSpeed={0.55}
      />
    </Canvas>
  );
}
