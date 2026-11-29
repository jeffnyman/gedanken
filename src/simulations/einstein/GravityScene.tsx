import { useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  BODY_RADIUS,
  stepOrbit,
  traceRay,
  wellDepth,
  type OrbitState,
} from "../../physics/einstein/gravity";
import { colors } from "../../theme/tokens";
import { useSimFrame } from "../shared/useSimFrame";

/** Outer edge of the drawn surface, in Schwarzschild radii. */
export const EDGE = 40;
/** Vertical exaggeration of the well, so the shape is visible. */
const DEPTH_SCALE = 1.2;
const ORBIT_TIME_SCALE = 80;
const ORBIT_SUBSTEP = 0.5;
const TRAIL_POINTS = 900;

const height = (r: number) => wellDepth(r, EDGE) * DEPTH_SCALE;
/** Scene coordinates: physics x → x, physics y → −z, height → y. */
const toScene = (x: number, y: number, lift = 0.15) =>
  new THREE.Vector3(x, height(Math.hypot(x, y)) + lift, -y);

function surfaceGeometry(): THREE.BufferGeometry {
  const positions: number[] = [];
  const rings = [BODY_RADIUS, 4, 5, 6, 8, 10, 13, 16, 20, 25, 30, 35, EDGE];
  for (const r of rings) {
    for (let i = 0; i < 96; i++) {
      const a0 = (2 * Math.PI * i) / 96;
      const a1 = (2 * Math.PI * (i + 1)) / 96;
      positions.push(r * Math.cos(a0), height(r), r * Math.sin(a0), r * Math.cos(a1), height(r), r * Math.sin(a1));
    }
  }
  for (let s = 0; s < 32; s++) {
    const a = (2 * Math.PI * s) / 32;
    for (let k = 0; k < 60; k++) {
      const r0 = BODY_RADIUS + ((EDGE - BODY_RADIUS) * k) / 60;
      const r1 = BODY_RADIUS + ((EDGE - BODY_RADIUS) * (k + 1)) / 60;
      positions.push(r0 * Math.cos(a), height(r0), r0 * Math.sin(a), r1 * Math.cos(a), height(r1), r1 * Math.sin(a));
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return geometry;
}

function rayLine(impact: number, theory: "einstein" | "newton"): THREE.Line {
  const { points } = traceRay(impact, theory, EDGE, 0.05);
  const geometry = new THREE.BufferGeometry().setFromPoints(points.map((p) => toScene(p.x, p.y, 0.3)));
  const material =
    theory === "einstein"
      ? new THREE.LineBasicMaterial({ color: colors.light.hex })
      : new THREE.LineDashedMaterial({ color: colors.failure.hex, dashSize: 0.8, gapSize: 0.6 });
  const line = new THREE.Line(geometry, material);
  line.computeLineDistances();
  return line;
}

export interface GravitySceneProps {
  readonly rayImpact: number | undefined;
  readonly rayFiredAt: number;
  readonly einstein: boolean;
  readonly orbitStart: OrbitState;
  readonly orbitKey: number;
  readonly cameraTilt: number;
  readonly onOrbitCompleted: () => void;
}

export function GravityScene({
  rayImpact,
  rayFiredAt,
  einstein,
  orbitStart,
  orbitKey,
  cameraTilt,
  onOrbitCompleted,
}: GravitySceneProps) {
  const camera = useThree((s) => s.camera);
  const surface = useMemo(() => surfaceGeometry(), []);
  const rays = useMemo(
    () => (rayImpact === undefined ? undefined : { einstein: rayLine(rayImpact, "einstein"), newton: rayLine(rayImpact, "newton") }),
    // rayFiredAt re-creates the rays so each firing replays.
    [rayImpact, rayFiredAt],
  );

  const planetRef = useRef<THREE.Mesh>(null);
  const trail = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(TRAIL_POINTS * 3), 3));
    geometry.setDrawRange(0, 0);
    return new THREE.Line(geometry, new THREE.LineBasicMaterial({ color: colors.moving.hex }));
    // orbitKey resets the trail when the orbit restarts.
  }, [orbitKey]);
  const state = useRef<{ orbit: OrbitState; count: number; approaching: boolean; lastR: number; reveal: number }>({
    orbit: orbitStart,
    count: 0,
    approaching: true,
    lastR: Math.hypot(orbitStart.position.x, orbitStart.position.y),
    reveal: 0,
  });
  const keyRef = useRef(orbitKey);
  if (keyRef.current !== orbitKey) {
    keyRef.current = orbitKey;
    state.current = {
      orbit: orbitStart,
      count: 0,
      approaching: true,
      lastR: Math.hypot(orbitStart.position.x, orbitStart.position.y),
      reveal: 0,
    };
  }
  const firedRef = useRef(rayFiredAt);
  if (firedRef.current !== rayFiredAt) {
    firedRef.current = rayFiredAt;
    state.current.reveal = 0;
  }

  useSimFrame((simSeconds) => {
    const angle = (cameraTilt * Math.PI) / 180;
    camera.position.set(0, 70 * Math.sin(angle), 70 * Math.cos(angle));
    camera.lookAt(0, -6, 0);

    const s = state.current;
    // Orbit, in fixed substeps.
    let remaining = simSeconds * ORBIT_TIME_SCALE;
    while (remaining > 1e-9) {
      const dt = Math.min(ORBIT_SUBSTEP, remaining);
      s.orbit = stepOrbit(s.orbit, dt, einstein);
      remaining -= dt;
      const r = Math.hypot(s.orbit.position.x, s.orbit.position.y);
      if (s.approaching && r > s.lastR) {
        s.approaching = false;
        s.count += 1;
        if (einstein) onOrbitCompleted();
      } else if (!s.approaching && r < s.lastR) {
        s.approaching = true;
      }
      s.lastR = r;
    }
    const p = toScene(s.orbit.position.x, s.orbit.position.y, 0.9);
    planetRef.current?.position.copy(p);

    const positions = trail.geometry.getAttribute("position") as THREE.BufferAttribute;
    const count = trail.geometry.drawRange.count;
    if (simSeconds > 0) {
      if (count < TRAIL_POINTS) {
        positions.setXYZ(count, p.x, p.y - 0.6, p.z);
        trail.geometry.setDrawRange(0, count + 1);
      } else {
        positions.array.copyWithin(0, 3);
        positions.setXYZ(TRAIL_POINTS - 1, p.x, p.y - 0.6, p.z);
      }
      positions.needsUpdate = true;
    }

    // Reveal the light rays from left to right after each firing.
    if (rays) {
      s.reveal = Math.min(1, s.reveal + simSeconds / 1.5);
      for (const line of [rays.einstein, rays.newton]) {
        const total = line.geometry.getAttribute("position").count;
        line.geometry.setDrawRange(0, Math.ceil(total * s.reveal));
      }
    }
  });

  return (
    <>
      <ambientLight intensity={0.6} />
      <pointLight position={[0, 20, 0]} intensity={400} />
      <lineSegments geometry={surface}>
        <lineBasicMaterial color="#475569" />
      </lineSegments>
      <mesh position={[0, height(BODY_RADIUS) + BODY_RADIUS * 0.3, 0]}>
        <sphereGeometry args={[BODY_RADIUS, 32, 16]} />
        <meshStandardMaterial color="#fde68a" emissive="#f59e0b" emissiveIntensity={0.6} />
      </mesh>
      <mesh ref={planetRef}>
        <sphereGeometry args={[0.9, 20, 12]} />
        <meshStandardMaterial color={colors.moving.hex} emissive={colors.moving.hex} emissiveIntensity={0.4} />
      </mesh>
      <primitive object={trail} />
      {rays ? (
        <>
          <primitive object={rays.newton} />
          <primitive object={rays.einstein} />
        </>
      ) : null}
    </>
  );
}
