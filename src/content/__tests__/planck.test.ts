import { describe, expect, it } from "vitest";
import { content } from "..";
import { chunkedAverage } from "../../math-forge/discrete-sums/boltzmann";
import { chunkRatio, modeShare } from "../../physics/planck/blackbody";
import { discreteSums, planck } from "../planck";
import { validateContent } from "../validate";

const challenge = <T extends { id: string }>(list: readonly T[] | undefined, id: string): T => {
  const found = list?.find((c) => c.id === id);
  if (!found) throw new Error(`missing challenge ${id}`);
  return found;
};

describe("planck challenges", () => {
  const packets = challenge(planck.challenges, "packets");
  const starved = challenge(planck.challenges, "starved-wave");

  it("packets completes when energy comes in chunks", () => {
    expect(packets.isComplete({ quantized: true, probeShare: 1 })).toBe(true);
    expect(packets.isComplete({ quantized: false, probeShare: 1 })).toBe(false);
  });

  it("starved-wave needs chunks and a wave below a tenth of its share", () => {
    expect(starved.isComplete({ quantized: true, probeShare: 0.08 })).toBe(true);
    expect(starved.isComplete({ quantized: true, probeShare: 0.3 })).toBe(false);
    expect(starved.isComplete({ quantized: false, probeShare: 0 })).toBe(false);
  });

  it("starved-wave is reachable at every temperature within the probe's range (up to 2,000 THz)", () => {
    for (const kelvin of [1000, 5000, 10000]) {
      expect(modeShare(chunkRatio(2000e12, kelvin))).toBeLessThan(0.1);
    }
  });
});

describe("discrete-sums challenges", () => {
  const tiny = challenge(discreteSums.challenges, "tiny-chunks");
  const costly = challenge(discreteSums.challenges, "costly-chunks");
  const snap = (chunk: number) => ({ chunk, averageShare: chunkedAverage(chunk) });

  it("tiny-chunks completes once chunks are about a tenth of the typical energy or less", () => {
    expect(tiny.isComplete(snap(0.05))).toBe(true);
    expect(tiny.isComplete(snap(0.1))).toBe(true);
    expect(tiny.isComplete(snap(0.5))).toBe(false);
  });

  it("costly-chunks completes once a chunk costs about 4.55 typical energies or more", () => {
    expect(costly.isComplete(snap(4.5))).toBe(false);
    expect(costly.isComplete(snap(4.55))).toBe(true);
    expect(costly.isComplete(snap(6))).toBe(true);
  });
});

describe("planck content", () => {
  it("passes complete-status validation once marked complete", () => {
    const complete = new Set(["planck", "discrete-sums"]);
    const graph = {
      modules: content.modules.map((m) => (complete.has(m.id) ? { ...m, status: "complete" as const } : m)),
      mathForges: content.mathForges.map((f) => (complete.has(f.id) ? { ...f, status: "complete" as const } : f)),
    };
    expect(validateContent(graph)).toEqual([]);
  });

  it("loads deep-dive prose from Markdown files", () => {
    expect(planck.deepDive).toMatch(/^# The Glow That Should Have Been Infinite/);
    expect(discreteSums.deepDive).toMatch(/^# Sharing Out the Heat/);
  });
});
