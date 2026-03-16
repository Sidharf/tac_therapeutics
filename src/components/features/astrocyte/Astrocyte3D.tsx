"use client";
/* eslint-disable react/no-unknown-property */

import { useRef, useMemo } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { createNoise3D } from "simplex-noise";

const SOMA_COLOR = "#A05228";
const NUCLEUS_COLOR = "#FFB860";
const PROCESS_COLOR_BASE = "#8A4420";
const PROCESS_COLOR_TIP = "#503018";

function seededRandom(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

interface ProcessData {
  curve: THREE.CatmullRomCurve3;
  radius: number;
  branches: {
    curve: THREE.CatmullRomCurve3;
    radius: number;
  }[];
}

function generateProcesses(count: number): ProcessData[] {
  const processes: ProcessData[] = [];

  for (let i = 0; i < count; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;

    const baseDir = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta),
      Math.sin(phi) * Math.sin(theta),
      Math.cos(phi)
    ).normalize();

    const length = 1.8 + seededRandom(i * 17) * 1.4;
    const segments = 8;
    const points: THREE.Vector3[] = [new THREE.Vector3(0, 0, 0)];

    for (let s = 1; s <= segments; s++) {
      const t = s / segments;
      const spread = t * 0.6;
      const wobbleX = (seededRandom(i * 31 + s * 7) - 0.5) * spread;
      const wobbleY = (seededRandom(i * 47 + s * 13) - 0.5) * spread;
      const wobbleZ = (seededRandom(i * 61 + s * 19) - 0.5) * spread;

      points.push(
        new THREE.Vector3(
          baseDir.x * length * t + wobbleX,
          baseDir.y * length * t + wobbleY,
          baseDir.z * length * t + wobbleZ
        )
      );
    }

    const curve = new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.5);
    const radius = 0.06 + seededRandom(i * 97) * 0.04;

    const branches: ProcessData["branches"] = [];
    const branchCount = seededRandom(i * 53) > 0.4 ? Math.floor(1 + seededRandom(i * 71) * 2) : 0;

    for (let b = 0; b < branchCount; b++) {
      const branchT = 0.4 + seededRandom(i * 83 + b * 29) * 0.4;
      const branchOrigin = curve.getPointAt(branchT);
      const tangent = curve.getTangentAt(branchT);

      const perpX = new THREE.Vector3(1, 0, 0);
      if (Math.abs(tangent.dot(perpX)) > 0.9) {
        perpX.set(0, 1, 0);
      }
      const perp = new THREE.Vector3().crossVectors(tangent, perpX).normalize();
      const perp2 = new THREE.Vector3().crossVectors(tangent, perp).normalize();

      const angle = seededRandom(i * 103 + b * 37) * Math.PI * 2;
      const branchDir = perp
        .clone()
        .multiplyScalar(Math.cos(angle))
        .add(perp2.clone().multiplyScalar(Math.sin(angle)))
        .add(tangent.clone().multiplyScalar(0.3))
        .normalize();

      const branchLength = 0.4 + seededRandom(i * 109 + b * 41) * 0.5;
      const branchPoints: THREE.Vector3[] = [branchOrigin.clone()];

      for (let bs = 1; bs <= 3; bs++) {
        const bt = bs / 3;
        branchPoints.push(
          new THREE.Vector3(
            branchOrigin.x + branchDir.x * branchLength * bt + (seededRandom(i * 113 + b * 43 + bs * 3) - 0.5) * 0.15,
            branchOrigin.y + branchDir.y * branchLength * bt + (seededRandom(i * 127 + b * 47 + bs * 5) - 0.5) * 0.15,
            branchOrigin.z + branchDir.z * branchLength * bt + (seededRandom(i * 131 + b * 53 + bs * 7) - 0.5) * 0.15
          )
        );
      }

      branches.push({
        curve: new THREE.CatmullRomCurve3(branchPoints, false, "catmullrom", 0.5),
        radius: radius * 0.5,
      });
    }

    processes.push({ curve, radius, branches });
  }

  return processes;
}

const fresnelVertexShader = `
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const fresnelFragmentShader = `
  uniform vec3 glowColor;
  uniform float intensity;
  uniform float power;
  varying vec3 vNormal;
  varying vec3 vViewDir;
  void main() {
    float fresnel = 1.0 - dot(vNormal, vViewDir);
    fresnel = pow(clamp(fresnel, 0.0, 1.0), power);
    gl_FragColor = vec4(glowColor, fresnel * intensity);
  }
`;

function FresnelGlow({ geometry }: { geometry: THREE.BufferGeometry }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(() => ({
    glowColor: { value: new THREE.Color("#FF9040") },
    intensity: { value: 2.0 },
    power: { value: 2.0 },
  }), []);

  useFrame(({ clock }) => {
    if (matRef.current) {
      const t = clock.getElapsedTime();
      matRef.current.uniforms.intensity.value = 1.8 + Math.sin(t * 1.5) * 0.6;
    }
  });

  return (
    <mesh geometry={geometry} scale={1.06}>
      <shaderMaterial
        ref={matRef}
        vertexShader={fresnelVertexShader}
        fragmentShader={fresnelFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.FrontSide}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function createTaperedTube(
  curve: THREE.CatmullRomCurve3,
  tubularSegments: number,
  baseRadius: number,
  radialSegments: number,
  taperExponent: number = 1.5
): THREE.BufferGeometry {
  const geo = new THREE.TubeGeometry(curve, tubularSegments, baseRadius, radialSegments, false);
  const pos = geo.attributes.position;

  for (let i = 0; i <= tubularSegments; i++) {
    const t = i / tubularSegments;
    const center = curve.getPointAt(Math.min(t, 0.9999));
    const scale = 1 - Math.pow(t, taperExponent) * 0.82;

    for (let j = 0; j <= radialSegments; j++) {
      const idx = i * (radialSegments + 1) + j;
      const x = pos.getX(idx);
      const y = pos.getY(idx);
      const z = pos.getZ(idx);

      pos.setXYZ(
        idx,
        center.x + (x - center.x) * scale,
        center.y + (y - center.y) * scale,
        center.z + (z - center.z) * scale
      );
    }
  }

  geo.computeVertexNormals();
  return geo;
}

function AstroProcess({ data }: { data: ProcessData }) {
  const tubeGeo = useMemo(
    () => createTaperedTube(data.curve, 64, data.radius, 16),
    [data.curve, data.radius]
  );

  const branchGeos = useMemo(
    () =>
      data.branches.map(
        (b) => createTaperedTube(b.curve, 32, b.radius, 12, 1.8)
      ),
    [data.branches]
  );

  const processColor = new THREE.Color(PROCESS_COLOR_BASE);
  const tipColor = new THREE.Color(PROCESS_COLOR_TIP);

  return (
    <group>
      <mesh geometry={tubeGeo}>
        <meshPhysicalMaterial
          color={processColor}
          emissive={new THREE.Color("#C06830")}
          emissiveIntensity={0.3}
          roughness={0.45}
          metalness={0.08}
          transparent
          opacity={0.92}
          clearcoat={0.5}
          clearcoatRoughness={0.3}
          sheen={0.3}
          sheenRoughness={0.4}
          sheenColor={new THREE.Color("#E8813A")}
          ior={1.4}
        />
      </mesh>
      {branchGeos.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <meshPhysicalMaterial
            color={tipColor}
            emissive={new THREE.Color("#905030")}
            emissiveIntensity={0.2}
            roughness={0.55}
            metalness={0.05}
            transparent
            opacity={0.85}
            clearcoat={0.3}
            sheen={0.2}
            sheenRoughness={0.5}
            sheenColor={new THREE.Color("#C06830")}
            ior={1.35}
          />
        </mesh>
      ))}
    </group>
  );
}

function Soma() {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const nucleusMatRef = useRef<THREE.MeshPhysicalMaterial>(null);

  const noise3D = useMemo(() => createNoise3D(), []);

  const somaGeo = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.45, 64, 64);
    const positions = geo.attributes.position;
    const n = new THREE.Vector3();

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      n.set(x, y, z).normalize();
      const displacement = noise3D(x * 4, y * 4, z * 4) * 0.04;
      positions.setXYZ(
        i,
        x + n.x * displacement,
        y + n.y * displacement,
        z + n.z * displacement
      );
    }
    geo.computeVertexNormals();
    return geo;
  }, [noise3D]);

  const nucleusGeo = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.18, 32, 32);
    const positions = geo.attributes.position;
    const n = new THREE.Vector3();

    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const z = positions.getZ(i);
      n.set(x, y, z).normalize();
      const displacement = noise3D(x * 6 + 10, y * 6 + 10, z * 6 + 10) * 0.015;
      positions.setXYZ(
        i,
        x + n.x * displacement,
        y + n.y * displacement,
        z + n.z * displacement
      );
    }
    geo.computeVertexNormals();
    return geo;
  }, [noise3D]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const pulse = 0.4 + Math.sin(t * 1.2) * 0.2;
    const nucleusPulse = 1.5 + Math.sin(t * 1.8 + 0.5) * 0.6;

    if (matRef.current) {
      matRef.current.emissiveIntensity = pulse;
    }
    if (nucleusMatRef.current) {
      nucleusMatRef.current.emissiveIntensity = nucleusPulse;
    }

    if (meshRef.current) {
      const scale = 1 + Math.sin(t * 1.2) * 0.02;
      meshRef.current.scale.setScalar(scale);
    }
  });

  const somaColor = new THREE.Color(SOMA_COLOR);
  const nucleusColor = new THREE.Color(NUCLEUS_COLOR);

  return (
    <group>
      <mesh ref={meshRef} geometry={somaGeo}>
        <meshPhysicalMaterial
          ref={matRef}
          color={somaColor}
          emissive={new THREE.Color("#E8813A")}
          emissiveIntensity={0.4}
          roughness={0.3}
          metalness={0.08}
          transparent
          opacity={0.93}
          clearcoat={0.7}
          clearcoatRoughness={0.12}
          sheen={0.6}
          sheenRoughness={0.25}
          sheenColor={new THREE.Color("#FF9040")}
          ior={1.4}
        />
      </mesh>
      <FresnelGlow geometry={somaGeo} />
      <mesh geometry={nucleusGeo}>
        <meshPhysicalMaterial
          ref={nucleusMatRef}
          color={nucleusColor}
          emissive={nucleusColor}
          emissiveIntensity={0.6}
          roughness={0.2}
          metalness={0.0}
          transparent
          opacity={0.96}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          ior={1.45}
        />
      </mesh>
    </group>
  );
}

function AstrocyteCell() {
  const groupRef = useRef<THREE.Group>(null);
  const processes = useMemo(() => generateProcesses(10), []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.025;
    groupRef.current.rotation.x = Math.sin(t * 0.06) * 0.06;
  });

  return (
    <Float speed={0.6} rotationIntensity={0.1} floatIntensity={0.15}>
      <group ref={groupRef}>
        <Soma />
        {processes.map((proc, i) => (
          <AstroProcess key={i} data={proc} />
        ))}
      </group>
    </Float>
  );
}

export default function Astrocyte3D() {
  return (
    <div style={{ width: "100%", height: "100%" }}>
      <Canvas
        gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
        camera={{ position: [0, 0, 6], fov: 45 }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.3} color="#F5A94A" />
        <pointLight position={[4, 4, 4]} intensity={4} color="#E8813A" />
        <pointLight position={[-4, -3, 3]} intensity={2.5} color="#F5A94A" />
        <pointLight position={[0, -3, -5]} intensity={4} color="#FF9040" />
        <pointLight position={[3, 2, -4]} intensity={3} color="#F5A94A" />
        <pointLight position={[0, 0, 5]} intensity={1.5} color="#ffffff" />
        <AstrocyteCell />
      </Canvas>
    </div>
  );
}
