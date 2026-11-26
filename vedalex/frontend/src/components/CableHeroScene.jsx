import {
  useRef,
  useMemo,
  Suspense,
  Component,
  useState,
  useEffect,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerspectiveCamera, Stars } from "@react-three/drei";
import * as THREE from "three";
import { useReducedMotion } from "../hooks/useReducedMotion";

/* ─── Cursor state (module-level, updated by mousemove on window) ─── */
const cursor = { x: 0, y: 0 };
if (typeof window !== "undefined") {
  window.addEventListener(
    "mousemove",
    (e) => {
      cursor.x = (e.clientX / window.innerWidth - 0.5) * 2;
      cursor.y = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true },
  );
}

/* ─── Scroll state (module-level, updated by window scroll) ─── */
const scrollState = {
  progress: 0,
  targetProgress: 0,
  velocity: 0,
  lastY: 0,
  rawY: 0,
};

if (typeof window !== "undefined") {
  window.addEventListener(
    "scroll",
    () => {
      const heroHeight = Math.max(window.innerHeight, 700);
      scrollState.rawY = window.scrollY;
      scrollState.targetProgress = Math.min(2.5, window.scrollY / heroHeight);
      const delta = Math.abs(window.scrollY - scrollState.lastY);
      scrollState.velocity = Math.min(5.0, scrollState.velocity + delta * 0.04);
      scrollState.lastY = window.scrollY;
    },
    { passive: true },
  );
}

/* ─── Check WebGL support safely ─── */
function checkWebGLSupport() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl") ||
        canvas.getContext("webgl2"))
    );
  } catch () {
    return false;
  }
}

/* ─── Cable path helper ─── */
function buildCablePath(startVec, endVec, sag = 0.6) {
  const mid = startVec.clone().lerp(endVec, 0.5);
  mid.y -= sag;
  mid.x += (Math.random() - 0.5) * 0.3;
  return new THREE.CatmullRomCurve3(
    [startVec, mid, endVec],
    false,
    "centripetal",
    0.5,
  );
}

/* ─── Energy pulse material (shared ShaderMaterial) ─── */
const PULSE_VS = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const PULSE_FS = `
  uniform float uTime;
  uniform float uOffset;
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  void main() {
    float pulse = mod(vUv.x + uTime * 0.45 + uOffset, 1.0);
    float band  = smoothstep(0.0, 0.06, pulse) * smoothstep(0.2, 0.06, pulse);
    float glow  = smoothstep(0.0, 0.22, pulse) * smoothstep(0.44, 0.12, pulse);
    float alpha = band * 0.95 + glow * 0.4;
    gl_FragColor = vec4(uColor * (band * 2.4 + glow * 1.2) * uIntensity, alpha);
  }
`;

/* ─── Single cable with energy pulse overlay ─── */
function Cable({
  start,
  end,
  radius = 0.04,
  color = "#1a2e44",
  pulseColor,
  pulseLag = 0,
  segments = 80,
}) {
  const curve = useMemo(
    () =>
      buildCablePath(
        new THREE.Vector3(...start),
        new THREE.Vector3(...end),
        0.5 + Math.random() * 0.4,
      ),
    [start, end],
  );

  const tubeGeo = useMemo(
    () => new THREE.TubeGeometry(curve, segments, radius, 8, false),
    [curve, radius, segments],
  );

  const pulseMatRef = useRef();
  const timeAccRef = useRef(0);
  const reducedMotion = useReducedMotion();

  useFrame((_, delta) => {
    if (reducedMotion || !pulseMatRef.current) return;
    // Speed up and brighten pulse while scrolling!
    const surge = 1.0 + scrollState.velocity * 4.0;
    timeAccRef.current += delta * surge;
    pulseMatRef.current.uniforms.uTime.value = timeAccRef.current;
    pulseMatRef.current.uniforms.uIntensity.value =
      1.0 + Math.min(2.0, scrollState.velocity * 0.8);
  });

  const pulseColorVec = useMemo(() => {
    const c = new THREE.Color(pulseColor || "#ed101c");
    return [c.r, c.g, c.b];
  }, [pulseColor]);

  return (
    <group>
      {/* Main cable body */}
      <mesh geometry={tubeGeo}>
        <meshStandardMaterial
          color={color}
          roughness={0.72}
          metalness={0.12}
          envMapIntensity={0.6}
        />
      </mesh>

      {/* Energy pulse overlay */}
      <mesh geometry={tubeGeo}>
        <shaderMaterial
          ref={pulseMatRef}
          vertexShader={PULSE_VS}
          fragmentShader={PULSE_FS}
          uniforms={{
            uTime: { value: 0 },
            uOffset: { value: pulseLag },
            uColor: { value: pulseColorVec },
            uIntensity: { value: 1.0 },
          }}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

/* ─── Metallic connector at a position ─── */
function Connector({ position = [0, 0, 0], color = "#8fa8c0" }) {
  return (
    <group position={position}>
      {/* Body cylinder */}
      <mesh>
        <cylinderGeometry args={[0.13, 0.13, 0.58, 16]} />
        <meshStandardMaterial
          color={color}
          roughness={0.12}
          metalness={0.92}
          envMapIntensity={1.4}
        />
      </mesh>
      {/* End caps */}
      <mesh position={[0, 0.33, 0]}>
        <cylinderGeometry args={[0.15, 0.13, 0.08, 16]} />
        <meshStandardMaterial
          color="#d4e4f4"
          roughness={0.08}
          metalness={0.96}
        />
      </mesh>
      <mesh position={[0, -0.33, 0]}>
        <cylinderGeometry args={[0.13, 0.15, 0.08, 16]} />
        <meshStandardMaterial
          color="#d4e4f4"
          roughness={0.08}
          metalness={0.96}
        />
      </mesh>
      {/* Glow rings */}
      <mesh position={[0, 0.1, 0]}>
        <torusGeometry args={[0.145, 0.02, 8, 24]} />
        <meshStandardMaterial
          color="#ed101c"
          roughness={0.2}
          metalness={0.8}
          emissive="#ed101c"
          emissiveIntensity={0.8}
        />
      </mesh>
      <mesh position={[0, -0.1, 0]}>
        <torusGeometry args={[0.145, 0.02, 8, 24]} />
        <meshStandardMaterial
          color="#1e90ff"
          roughness={0.2}
          metalness={0.8}
          emissive="#1e90ff"
          emissiveIntensity={0.6}
        />
      </mesh>
    </group>
  );
}

/* ─── Spark particles near connector ─── */
function Sparks({ origin = [0, 0, 0], count = 60 }) {
  const pointsRef = useRef();
  const reducedMotion = useReducedMotion();

  const { positions, phases } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const ph = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const r = 0.18 + Math.random() * 0.6;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      pos[i * 3] = origin[0] + r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = origin[1] + r * Math.cos(phi);
      pos[i * 3 + 2] = origin[2] + r * Math.sin(phi) * Math.sin(theta);
      ph[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, phases: ph };
  }, [origin, count]);

  useFrame(({ clock }) => {
    if (reducedMotion || !pointsRef.current) return;
    const t = clock.getElapsedTime();
    const pos = pointsRef.current.geometry.attributes.position;
    const surge = 1.0 + scrollState.velocity * 3.0;
    for (let i = 0; i < count; i++) {
      pos.array[i * 3 + 1] =
        origin[1] +
        0.18 +
        Math.sin(t * 1.5 * surge + phases[i]) * 0.14 * Math.random();
    }
    pos.needsUpdate = true;
  });

  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return g;
  }, [positions]);

  return (
    <points ref={pointsRef} geometry={geo}>
      <pointsMaterial
        color="#ff8888"
        size={0.028}
        sizeAttenuation
        transparent
        opacity={0.85}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

/* ─── Camera controller (cursor + scroll arc + auto-drift) ─── */
function CameraController() {
  const { camera } = useThree();
  const reducedMotion = useReducedMotion();
  const target = useRef({ x: 0, y: 0 });

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();

    // Smooth decay velocity and lerp progress
    scrollState.progress +=
      (scrollState.targetProgress - scrollState.progress) * 0.08;
    scrollState.velocity *= 0.92;

    const sp = scrollState.progress;

    // Smooth lerp toward cursor
    target.current.x += (cursor.x * 0.45 - target.current.x) * 0.04;
    target.current.y += (-cursor.y * 0.3 - target.current.y) * 0.04;

    // Ambient drift
    const drift = Math.sin(t * 0.2) * 0.12;

    // Dynamic 3D arc path on scroll: orbits, zooms, and tracks down the cable installation!
    const scrollAngle = sp * 0.95;
    camera.position.x = target.current.x + drift + Math.sin(scrollAngle) * 1.4;
    camera.position.y = 1.2 + target.current.y - sp * 1.1;
    camera.position.z =
      4.5 - Math.min(1.8, sp * 1.3) + (Math.cos(scrollAngle) - 1.0) * 0.4;
    camera.lookAt(0, 0.3 - sp * 0.85, 0);
  });

  return null;
}

/* ─── The full scene graph ─── */
function SceneContent() {
  const cablesGroupRef = useRef();
  const connectorA = [0, 1.5, 0];
  const connectorB = [0, -1.2, 0];

  const cables = useMemo(
    () => [
      {
        start: [-0.08, connectorA[1] - 0.3, 0.06],
        end: [-0.08, connectorB[1] + 0.3, 0.04],
        r: 0.052,
        color: "#152233",
        pulse: "#ed101c",
        lag: 0.0,
      },
      {
        start: [0.06, connectorA[1] - 0.3, -0.05],
        end: [0.06, connectorB[1] + 0.3, -0.04],
        r: 0.046,
        color: "#0f1e30",
        pulse: "#1e90ff",
        lag: 0.22,
      },
      {
        start: [-0.02, connectorA[1] - 0.3, -0.08],
        end: [-0.02, connectorB[1] + 0.3, 0.08],
        r: 0.04,
        color: "#1c2f44",
        pulse: "#ed101c",
        lag: 0.44,
      },
      {
        start: [0.11, connectorA[1] - 0.3, 0.02],
        end: [0.11, connectorB[1] + 0.3, 0.03],
        r: 0.034,
        color: "#243548",
        pulse: "#ffffff",
        lag: 0.6,
      },
      {
        start: [-0.13, connectorA[1] - 0.3, 0.0],
        end: [-0.13, connectorB[1] + 0.3, 0.0],
        r: 0.03,
        color: "#182840",
        pulse: "#ed101c",
        lag: 0.8,
      },
    ],
    [],
  );

  useFrame(({ clock }) => {
    if (!cablesGroupRef.current) return;
    const t = clock.getElapsedTime();
    const sp = scrollState.progress;
    // Cable bundle rotates in 3D perspective as user scrolls!
    cablesGroupRef.current.rotation.y = sp * 1.5 + Math.sin(t * 0.16) * 0.06;
    cablesGroupRef.current.rotation.x = Math.sin(sp * 1.1) * 0.22;
    cablesGroupRef.current.position.y = -sp * 0.35;
  });

  return (
    <>
      {/* Dynamic Lighting */}
      <ambientLight intensity={0.35} />
      <directionalLight position={[5, 8, 4]} intensity={1.5} color="#ffffff" />
      <pointLight
        position={[-2.5, 2.5, 2]}
        intensity={4.0}
        color="#ed101c"
        distance={9}
        decay={2}
      />
      <pointLight
        position={[2.5, -1.5, 1.5]}
        intensity={2.8}
        color="#1e90ff"
        distance={8}
        decay={2}
      />
      <spotLight
        position={[3, 6, 4]}
        angle={0.32}
        penumbra={0.7}
        intensity={3.0}
        color="#e8f4ff"
      />
      <pointLight
        position={[0, 1.5, 2]}
        intensity={1.0}
        color="#fff5e8"
        distance={5}
        decay={2}
      />

      {/* Group containing all cables & connectors for 3D scroll rotation */}
      <group ref={cablesGroupRef}>
        {/* Connectors */}
        <Connector position={connectorA} color="#90a8be" />
        <Connector position={connectorB} color="#90a8be" />

        {/* Cables */}
        {cables.map((c, i) => (
          <Cable
            key={i}
            start={c.start}
            end={c.end}
            radius={c.r}
            color={c.color}
            pulseColor={c.pulse}
            pulseLag={c.lag}
          />
        ))}

        {/* Spark particles at connectors */}
        <Sparks origin={connectorA} count={55} />
        <Sparks origin={connectorB} count={45} />
      </group>

      {/* Background stars (sparse) */}
      <Stars
        radius={15}
        depth={5}
        count={400}
        factor={1.8}
        saturation={0.2}
        fade
        speed={0.6}
      />

      {/* Camera */}
      <PerspectiveCamera
        makeDefault
        position={[0, 0.8, 4.5]}
        fov={45}
        near={0.1}
        far={60}
      />
      <CameraController />
    </>
  );
}

/* ─── WebGL error boundary ─── */
class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(error, info) {
    console.warn(
      "3D Canvas encountered an issue, displaying static fallback:",
      error,
      info,
    );
  }
  render() {
    if (this.state.hasError) return this.props.fallback || null;
    return this.props.children;
  }
}

/* ─── Static fallback (CSS-based) ─── */
function StaticFallback() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(ellipse at 60% 40%, rgba(237,16,28,0.18) 0%, rgba(7,27,51,0) 65%)",
        pointerEvents: "none",
      }}
    />
  );
}

/* ─── Exported component ─── */
export default function CableHeroScene() {
  const [canRenderWebGL, setCanRenderWebGL] = useState(false);

  useEffect(() => {
    setCanRenderWebGL(checkWebGLSupport());
  }, []);

  if (!canRenderWebGL) {
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 1,
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        <StaticFallback />
      </div>
    );
  }

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 1,
        pointerEvents: "none",
      }}
      aria-hidden="true"
    >
      <CanvasErrorBoundary fallback={<StaticFallback />}>
        <Suspense fallback={<StaticFallback />}>
          <Canvas
            dpr={[1, 1.5]}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: "default",
            }}
            style={{ background: "transparent" }}
          >
            <SceneContent />
          </Canvas>
        </Suspense>
      </CanvasErrorBoundary>
    </div>
  );
}
