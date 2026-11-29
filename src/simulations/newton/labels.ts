import { SURFACE_ORBIT_KM_S, type Outcome } from "../../physics/newton/cannonball";

const MPH_PER_KM_S = 2236.94;

/** Plain-English launch speed, e.g. "7.6 km/s (17,000 mph)". */
export function describeLaunchSpeed(speed: number): string {
  const kmPerSecond = speed * SURFACE_ORBIT_KM_S;
  if (kmPerSecond < 0.05) return "0 km/s (just dropped, like an apple)";
  const mph = Math.round((kmPerSecond * MPH_PER_KM_S) / 100) * 100;
  return `${kmPerSecond.toFixed(1)} km/s (${mph.toLocaleString("en-US")} mph)`;
}

export function describeOutcome(outcome: Outcome): string {
  switch (outcome) {
    case "lands":
      return "It curved down and landed.";
    case "orbits":
      return "It came all the way around without landing: it's in orbit.";
    case "escapes":
      return "It got away: too fast for Earth's gravity to bring it back.";
  }
}
