import { Canvas } from "@react-three/fiber";
import { useCallback, useId, useMemo, useState } from "react";
import { einsteinGeneralRelativity } from "../../content/einstein/general-relativity";
import {
  BODY_RADIUS,
  mercuryPrecessionArcsecPerCentury,
  orbitStart,
  sunDeflectionArcsec,
  traceRay,
  type GravitySnapshot,
} from "../../physics/einstein/gravity";
import { UnderTheHoodMath } from "../../components/story/UnderTheHoodMath";
import { useChallengeTracker } from "../shared/useChallengeTracker";
import { hasWebGL } from "../shared/webgl";
import type { SimulationProps } from "../types";
import { EDGE, GravityScene } from "./GravityScene";

const ORBIT = orbitStart(14, 0.5);
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

function describeImpact(r: number): string {
  return `${(r / BODY_RADIUS).toFixed(1)} star-widths from the center`;
}

export default function GravitySimulation({ showFormulas, onToggleFormulas }: SimulationProps) {
  const webgl = useMemo(() => hasWebGL(), []);
  const [impact, setImpact] = useState(15);
  const [rayImpact, setRayImpact] = useState<number | undefined>(undefined);
  const [rayFiredAt, setRayFiredAt] = useState(0);
  const [einstein, setEinstein] = useState(false);
  const [orbitKey, setOrbitKey] = useState(0);
  const [einsteinOrbits, setEinsteinOrbits] = useState(0);
  const [tilt, setTilt] = useState(35);
  const impactId = useId();
  const tiltId = useId();

  const [closestRay, setClosestRay] = useState<number | undefined>(undefined);
  const snapshot: GravitySnapshot = useMemo(() => ({ closestRay, einsteinOrbits }), [closestRay, einsteinOrbits]);
  useChallengeTracker(einsteinGeneralRelativity.id, einsteinGeneralRelativity.challenges, snapshot);

  const bends = useMemo(() => {
    if (rayImpact === undefined) return undefined;
    return {
      einstein: traceRay(rayImpact, "einstein", EDGE).bend,
      newton: traceRay(rayImpact, "newton", EDGE).bend,
    };
  }, [rayImpact]);

  const fire = () => {
    setRayImpact(impact);
    setRayFiredAt((n) => n + 1);
    setClosestRay((c) => (c === undefined ? impact : Math.min(c, impact)));
  };

  const onOrbitCompleted = useCallback(() => setEinsteinOrbits((n) => n + 1), []);

  return (
    <div className="flex flex-col gap-3">
      <div
        role="img"
        aria-label={`A well in space around a dense star, with a planet orbiting${einstein ? " and slowly turning" : ""}${
          rayImpact !== undefined ? ` and light rays passing ${describeImpact(rayImpact)}` : ""
        }.`}
        className="h-[28rem] w-full overflow-hidden rounded-xl border border-observatory-800 bg-observatory-900"
      >
        {webgl ? (
          <Canvas camera={{ position: [0, 40, 57], fov: 45 }}>
            <GravityScene
              rayImpact={rayImpact}
              rayFiredAt={rayFiredAt}
              einstein={einstein}
              orbitStart={ORBIT}
              orbitKey={orbitKey}
              cameraTilt={tilt}
              onOrbitCompleted={onOrbitCompleted}
            />
          </Canvas>
        ) : (
          <p className="flex h-full items-center justify-center p-6 text-center text-slate-400">
            This 3D view needs WebGL, which this browser isn't providing. The controls and readouts below still work.
          </p>
        )}
      </div>
      <p className="text-xs text-slate-500">
        The surface is Flamm's 1916 picture of how space (not time) is stretched near an extremely dense star, deepened so
        it shows. It is not a rubber sheet: for planets, most of gravity comes from time running slower nearer the mass,
        which no surface can show. The orbit's turning is exaggerated to show in a few orbits.
      </p>
      <p aria-live="polite" className="text-slate-200">
        {bends === undefined ? (
          "Fire a light ray past the star."
        ) : bends.einstein === undefined ? (
          "That ray hit the star."
        ) : (
          <>
            <span className="text-light">
              <span aria-hidden="true">● </span>Einstein: bent {toDegrees(bends.einstein).toFixed(1)}°
            </span>
            ;{" "}
            <span className="text-failure">
              <span aria-hidden="true">⚠ </span>Newton: {toDegrees(bends.newton ?? 0).toFixed(1)}°
            </span>
            , about half.
          </>
        )}{" "}
        {einstein ? `Orbits with Einstein's correction: ${einsteinOrbits}.` : null}
      </p>
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex min-w-64 flex-1 flex-col gap-1">
          <label htmlFor={impactId} className="flex flex-wrap justify-between gap-2 text-sm">
            <span className="text-slate-300">Light ray passes</span>
            <output htmlFor={impactId} className="text-light">{describeImpact(impact)}</output>
          </label>
          <input
            id={impactId}
            type="range"
            min={4}
            max={36}
            step={0.5}
            value={impact}
            aria-valuetext={describeImpact(impact)}
            onChange={(event) => setImpact(Number(event.target.value))}
            className="accent-light"
          />
        </div>
        <button
          type="button"
          onClick={fire}
          className="rounded-md bg-light px-4 py-1.5 text-sm font-medium text-observatory-950 hover:brightness-110"
        >
          Fire a light ray
        </button>
      </div>
      <div className="flex flex-wrap items-end gap-6">
        <label className="flex items-center gap-2 text-sm text-slate-200">
          <input
            type="checkbox"
            checked={einstein}
            onChange={(event) => {
              setEinstein(event.target.checked);
              setOrbitKey((k) => k + 1);
            }}
          />
          Einstein's correction to the orbit
        </label>
        <div className="flex min-w-56 flex-1 flex-col gap-1">
          <label htmlFor={tiltId} className="flex justify-between gap-2 text-sm">
            <span className="text-slate-300">Viewing angle</span>
            <output htmlFor={tiltId} className="text-slate-100">{tilt}° above the plane</output>
          </label>
          <input
            id={tiltId}
            type="range"
            min={10}
            max={85}
            step={1}
            value={tilt}
            aria-valuetext={`${tilt} degrees above the plane`}
            onChange={(event) => setTilt(Number(event.target.value))}
          />
        </div>
      </div>
      <UnderTheHoodMath show={showFormulas} onToggle={onToggleFormulas}>
        <div className="space-y-2 text-slate-300">
          <p>
            Light passing at distance b bends by <span className="font-mono text-slate-100">4GM / (c² b)</span> (Einstein),
            twice Newton's <span className="font-mono">2GM / (c² b)</span>. For starlight grazing the Sun:{" "}
            {sunDeflectionArcsec("einstein").toFixed(2)}″ versus {sunDeflectionArcsec("newton").toFixed(2)}″.
          </p>
          <p>
            Orbits turn by <span className="font-mono text-slate-100">6πGM / (c² a (1 − e²))</span> per lap. For Mercury that
            adds up to {mercuryPrecessionArcsecPerCentury().toFixed(0)}″ per century.
          </p>
          <p>
            The surface is Flamm's paraboloid, <span className="font-mono">z = 2√(r_s (r − r_s))</span>, with{" "}
            <span className="font-mono">r_s = 2GM/c²</span>.
          </p>
        </div>
      </UnderTheHoodMath>
    </div>
  );
}
