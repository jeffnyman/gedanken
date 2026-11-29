import { describe, expect, it } from "vitest";
import type { ContentGraph, MathForgeConfig, ModuleConfig, ModuleId } from "../schema";
import { isOneSentence, resolveChain, validateContent } from "../validate";

const stub = (id: ModuleId, start: number, nextModuleId: ModuleId | null): ModuleConfig => ({
  kind: "module",
  id,
  era: "newton",
  thinker: `Thinker ${id}`,
  title: `Title ${id}`,
  years: { start },
  status: "draft",
  nextModuleId,
});

const chain = (): ModuleConfig[] => [
  stub("copernicus", 1543, "galileo"),
  stub("galileo", 1609, "newton"),
  stub("newton", 1687, null),
];

const forge = (overrides: Partial<MathForgeConfig> = {}): MathForgeConfig => ({
  kind: "math-forge",
  id: "derivatives",
  title: "Derivatives",
  moduleId: "newton",
  status: "draft",
  ...overrides,
});

const complete = (base: ModuleConfig, overrides: Partial<ModuleConfig> = {}): ModuleConfig => ({
  ...base,
  status: "complete",
  takeaway: "Speed at an instant is the slope of the curve at that point.",
  steps: { puzzle: "A puzzle.", experiment: "An experiment.", breakthrough: "A breakthrough." },
  challenges: [{ id: "match-slope", goal: "Match the slopes.", step: "experiment", isComplete: () => true }],
  mathForgeTriggers: [{ sideQuestId: "derivatives", step: "experiment", bottleneck: "What is speed at one instant?" }],
  cliffhangerPrompt: "What holds the Moon up?",
  deepDive: "# The Story\n\nLong-form prose.",
  ...overrides,
});

const graph = (modules: ModuleConfig[], mathForges: MathForgeConfig[] = [forge()]): ContentGraph => ({
  modules,
  mathForges,
});

const messages = (g: ContentGraph) => validateContent(g).map((i) => `${i.id}: ${i.message}`);

describe("isOneSentence", () => {
  it.each([
    "Light always moves at the same speed.",
    "Is light made of packets?",
    'He called it a "thought experiment."',
    "Mars drifts east, stops, then loops back west.",
    "A ratio like 0.5 halves the clock.",
  ])("accepts %j", (text) => expect(isOneSentence(text)).toBe(true));

  it.each([
    "",
    "   ",
    "No terminal punctuation",
    "Two sentences here. Here is the second.",
    "Speeds add! Except for light.",
  ])("rejects %j", (text) => expect(isOneSentence(text)).toBe(false));
});

describe("resolveChain", () => {
  it("orders modules from head to tail regardless of input order", () => {
    const [a, b, c] = chain();
    const order = resolveChain([c!, a!, b!]).order.map((m) => m.id);
    expect(order).toEqual(["copernicus", "galileo", "newton"]);
  });
});

describe("validateContent: chain", () => {
  it("accepts a linear chain of draft stubs", () => {
    expect(messages(graph(chain()))).toEqual([]);
  });

  it("rejects duplicate ids across modules and Math Forges", () => {
    const g = graph(chain(), [forge(), forge()]);
    expect(messages(g)).toContain("derivatives: duplicate id");
  });

  it("rejects a nextModuleId that does not resolve", () => {
    const modules = chain();
    modules[2] = stub("newton", 1687, "maxwell");
    expect(messages(graph(modules))).toContain('newton: nextModuleId "maxwell" does not resolve');
  });

  it("rejects two chains", () => {
    const modules = [...chain(), stub("planck", 1900, null)];
    expect(messages(graph(modules)).some((m) => m.includes("exactly one first module, found 2"))).toBe(true);
  });

  it("rejects a cycle", () => {
    const modules = [stub("copernicus", 1543, "galileo"), stub("galileo", 1609, "copernicus")];
    const result = messages(graph(modules, []));
    expect(result.some((m) => m.includes("exactly one final module, found 0"))).toBe(true);
  });

  it("rejects a chain that goes backward in time", () => {
    const modules = chain();
    modules[1] = stub("galileo", 1500, "newton");
    expect(messages(graph(modules)).some((m) => m.startsWith("galileo: chain is not chronological"))).toBe(true);
  });

  it("allows overlapping eras with the same start year", () => {
    const modules = [stub("galileo", 1609, "kepler"), stub("kepler", 1609, null)];
    expect(messages(graph(modules, []))).toEqual([]);
  });
});

describe("validateContent: cliffhangers", () => {
  it("allows a cliffhanger to be resolved by a module further ahead than the next one", () => {
    const modules = chain();
    modules[0] = { ...modules[0]!, cliffhangerResolvedBy: "newton" };
    expect(messages(graph(modules))).toEqual([]);
  });

  it("rejects a cliffhanger resolved by an earlier module", () => {
    const modules = chain();
    modules[1] = { ...modules[1]!, cliffhangerResolvedBy: "copernicus" };
    expect(messages(graph(modules))).toContain('galileo: cliffhangerResolvedBy "copernicus" must be a later module');
  });

  it("rejects a cliffhanger resolved by itself", () => {
    const modules = chain();
    modules[1] = { ...modules[1]!, cliffhangerResolvedBy: "galileo" };
    expect(messages(graph(modules))).toContain('galileo: cliffhangerResolvedBy "galileo" must be a later module');
  });

  it("requires cliffhangerResolvedBy on complete modules except the final one", () => {
    const modules = chain();
    modules[1] = complete(modules[1]!, { mathForgeTriggers: [] });
    modules[2] = complete(modules[2]!);
    const result = messages(graph(modules));
    expect(result).toContain("galileo: complete module needs cliffhangerResolvedBy");
    expect(result.some((m) => m.startsWith("newton: complete module needs cliffhangerResolvedBy"))).toBe(false);
  });
});

describe("validateContent: complete modules", () => {
  it("accepts a fully populated complete module", () => {
    const modules = chain();
    modules[2] = complete(modules[2]!);
    expect(messages(graph(modules))).toEqual([]);
  });

  it("reports every missing field on an empty complete module", () => {
    const modules = chain();
    modules[2] = { ...modules[2]!, status: "complete" };
    expect(messages(graph(modules))).toEqual([
      "newton: complete module needs a takeaway",
      "newton: complete module needs step summaries",
      "newton: complete module needs 1–2 challenges, found 0",
      "newton: complete module needs at least one Math Forge trigger",
      "newton: complete module needs a cliffhangerPrompt",
      "newton: complete module needs deep-dive content",
    ]);
  });

  it("requires a recap on complete modules except the final one", () => {
    const modules = chain();
    modules[1] = complete(modules[1]!, { cliffhangerResolvedBy: "newton" });
    modules[2] = complete(modules[2]!);
    const result = messages(graph(modules));
    expect(result).toContain("galileo: complete module needs a recap");
    expect(result).not.toContain("newton: complete module needs a recap");
  });

  it("rejects a multi-sentence opening", () => {
    const modules = chain();
    modules[0] = { ...modules[0]!, opening: "It is 1543. A book appears." };
    expect(messages(graph(modules))).toContain("copernicus: opening must be exactly one sentence");
  });

  it("rejects a multi-sentence recap", () => {
    const modules = chain();
    modules[0] = { ...modules[0]!, recap: "The Sun moved to the center. Mars still looped." };
    expect(messages(graph(modules))).toContain("copernicus: recap must be exactly one sentence");
  });

  it("rejects more than two challenges", () => {
    const modules = chain();
    const challenge = (id: string) => ({ id, goal: "Goal.", step: "experiment" as const, isComplete: () => true });
    modules[2] = complete(modules[2]!, { challenges: [challenge("a"), challenge("b"), challenge("c")] });
    expect(messages(graph(modules))).toContain("newton: complete module needs 1–2 challenges, found 3");
  });

  it("rejects a multi-sentence takeaway even on a draft", () => {
    const modules = chain();
    modules[0] = { ...modules[0]!, takeaway: "The Sun is central. Mars loops." };
    expect(messages(graph(modules))).toContain("copernicus: takeaway must be exactly one sentence");
  });

  it("rejects a final module that names a resolving module", () => {
    const modules = chain();
    modules[2] = complete(modules[2]!, { cliffhangerResolvedBy: "galileo" });
    expect(messages(graph(modules))).toContain(
      "newton: the final module's cliffhanger is an open question and cannot name a resolving module",
    );
  });

  it("requires sources on myth-vs-record entries", () => {
    const modules = chain();
    modules[2] = complete(modules[2]!, { mythVsRecord: [{ myth: "The apple hit his head.", record: "Late anecdote.", sources: [] }] });
    expect(messages(graph(modules))).toContain('newton: myth "The apple hit his head." needs at least one source');
  });
});

describe("validateContent: Math Forge references", () => {
  it("rejects a trigger naming an unknown Math Forge", () => {
    const modules = chain();
    modules[2] = { ...modules[2]!, mathForgeTriggers: [{ sideQuestId: "integrals", step: "puzzle", bottleneck: "Area?" }] };
    expect(messages(graph(modules))).toContain('newton: Math Forge trigger "integrals" does not resolve');
  });

  it("rejects a trigger naming an unknown challenge", () => {
    const modules = chain();
    modules[2] = {
      ...modules[2]!,
      mathForgeTriggers: [{ sideQuestId: "derivatives", step: "puzzle", challengeId: "nope", bottleneck: "Speed?" }],
    };
    expect(messages(graph(modules))).toContain('newton: Math Forge trigger references unknown challenge "nope"');
  });

  it("rejects a Math Forge whose module does not exist", () => {
    expect(messages(graph(chain(), [forge({ moduleId: "planck" })]))).toContain(
      'derivatives: moduleId "planck" does not resolve',
    );
  });

  it("requires a complete Math Forge to have a takeaway and a challenge", () => {
    expect(messages(graph(chain(), [forge({ status: "complete" })]))).toEqual([
      "derivatives: complete Math Forge needs a takeaway",
      "derivatives: complete Math Forge needs at least one challenge",
    ]);
  });

  it("requires a complete Math Forge to be triggered once its module is complete", () => {
    const modules = chain();
    modules[2] = complete(modules[2]!, {
      mathForgeTriggers: [{ sideQuestId: "integrals", step: "puzzle", bottleneck: "Area?" }],
    });
    const forges = [
      forge({ status: "complete", takeaway: "A tangent is a secant squeezed to a point.", challenges: [{ id: "c", goal: "Goal.", step: "experiment", isComplete: () => true }] }),
      forge({ id: "integrals", title: "Integrals" }),
    ];
    expect(messages(graph(modules, forges))).toContain('derivatives: complete Math Forge is never triggered by its module "newton"');
  });
});
