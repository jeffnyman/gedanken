import { lorentzFactor } from "../../physics/einstein/light-clock";

/** Plain-English speed with its effect, e.g. "87% speed of light (2.0x slower clock)". */
export function describeSpeed(speed: number): string {
  const percent = Math.round(speed * 1000) / 10;
  if (percent === 0) return "At rest (clock ticks normally)";
  const shown = Number.isInteger(percent) ? `${percent}` : percent.toFixed(1);
  return `${shown}% speed of light (${lorentzFactor(speed).toFixed(1)}x slower clock)`;
}

/** "1 tick" / "3 ticks". */
export function ticks(count: number): string {
  return `${count} ${count === 1 ? "tick" : "ticks"}`;
}
