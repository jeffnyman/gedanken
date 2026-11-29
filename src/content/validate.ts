import type { ContentGraph, MathForgeConfig, ModuleConfig, ModuleId } from "./schema";

export interface ContentIssue {
  /** Id of the module or Math Forge the issue belongs to ("graph" for chain-wide issues). */
  readonly id: string;
  readonly message: string;
}

const MAX_CHALLENGES_PER_MODULE = 2;

/**
 * True when text is exactly one sentence: it ends with terminal punctuation
 * and contains no sentence break (terminal punctuation followed by a space
 * and a capital letter or digit) before the end.
 */
export function isOneSentence(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length === 0) return false;
  if (!/[.!?]["')\]]?$/.test(trimmed)) return false;
  return !/[.!?]["')\]]?\s+["'(]?[A-Z0-9]/.test(trimmed);
}

function isBlank(text: string | undefined): boolean {
  return text === undefined || text.trim().length === 0;
}

/**
 * Walk the chain from its single head. Returns the ordered modules, or the
 * issues that prevent a single linear chain.
 */
export function resolveChain(modules: readonly ModuleConfig[]): {
  readonly order: readonly ModuleConfig[];
  readonly issues: readonly ContentIssue[];
} {
  const issues: ContentIssue[] = [];
  const byId = new Map(modules.map((m) => [m.id, m]));
  const referenced = new Set(
    modules.flatMap((m) => (m.nextModuleId === null ? [] : [m.nextModuleId])),
  );

  const heads = modules.filter((m) => !referenced.has(m.id));
  const tails = modules.filter((m) => m.nextModuleId === null);

  if (modules.length === 0) return { order: [], issues };

  if (heads.length !== 1) {
    issues.push({
      id: "graph",
      message: `expected exactly one first module, found ${heads.length} (${heads.map((m) => m.id).join(", ") || "none"})`,
    });
  }
  if (tails.length !== 1) {
    issues.push({
      id: "graph",
      message: `expected exactly one final module, found ${tails.length} (${tails.map((m) => m.id).join(", ") || "none"})`,
    });
  }

  const order: ModuleConfig[] = [];
  const seen = new Set<ModuleId>();
  let current = heads[0];
  while (current !== undefined && !seen.has(current.id)) {
    seen.add(current.id);
    order.push(current);
    current = current.nextModuleId === null ? undefined : byId.get(current.nextModuleId);
  }
  if (current !== undefined) {
    issues.push({ id: current.id, message: "chain contains a cycle" });
  }

  const unreached = modules.filter((m) => !seen.has(m.id));
  if (unreached.length > 0 && heads.length === 1) {
    issues.push({
      id: "graph",
      message: `modules not reachable from ${heads[0]?.id}: ${unreached.map((m) => m.id).join(", ")}`,
    });
  }

  return { order, issues };
}

function checkUniqueIds(graph: ContentGraph, issues: ContentIssue[]): void {
  const seen = new Set<string>();
  for (const item of [...graph.modules, ...graph.mathForges]) {
    if (seen.has(item.id)) issues.push({ id: item.id, message: "duplicate id" });
    seen.add(item.id);
  }
}

function checkChallenges(
  owner: ModuleConfig | MathForgeConfig,
  issues: ContentIssue[],
): void {
  const ids = new Set<string>();
  for (const challenge of owner.challenges ?? []) {
    if (ids.has(challenge.id)) {
      issues.push({ id: owner.id, message: `duplicate challenge id "${challenge.id}"` });
    }
    ids.add(challenge.id);
    if (isBlank(challenge.goal)) {
      issues.push({ id: owner.id, message: `challenge "${challenge.id}" has no goal` });
    }
  }
}

function checkTakeaway(owner: ModuleConfig | MathForgeConfig, issues: ContentIssue[]): void {
  if (owner.takeaway !== undefined && !isOneSentence(owner.takeaway)) {
    issues.push({ id: owner.id, message: "takeaway must be exactly one sentence" });
  }
}

function checkModule(
  module: ModuleConfig,
  position: Map<ModuleId, number>,
  finalModuleId: ModuleId | undefined,
  graph: ContentGraph,
  issues: ContentIssue[],
): void {
  const add = (message: string) => issues.push({ id: module.id, message });
  const forgeIds = new Set(graph.mathForges.map((f) => f.id));

  if (module.nextModuleId !== null && !position.has(module.nextModuleId)) {
    add(`nextModuleId "${module.nextModuleId}" does not resolve`);
  }

  if (module.years.end !== undefined && module.years.end < module.years.start) {
    add("years.end is before years.start");
  }

  checkTakeaway(module, issues);
  if (module.recap !== undefined && !isOneSentence(module.recap)) {
    add("recap must be exactly one sentence");
  }
  if (module.opening !== undefined && !isOneSentence(module.opening)) {
    add("opening must be exactly one sentence");
  }
  checkChallenges(module, issues);

  const challengeIds = new Set((module.challenges ?? []).map((c) => c.id));
  for (const trigger of module.mathForgeTriggers ?? []) {
    if (!forgeIds.has(trigger.sideQuestId)) {
      add(`Math Forge trigger "${trigger.sideQuestId}" does not resolve`);
    }
    if (trigger.challengeId !== undefined && !challengeIds.has(trigger.challengeId)) {
      add(`Math Forge trigger references unknown challenge "${trigger.challengeId}"`);
    }
    if (isBlank(trigger.bottleneck)) {
      add(`Math Forge trigger "${trigger.sideQuestId}" has no bottleneck question`);
    }
  }

  if (module.cliffhangerResolvedBy !== undefined) {
    const own = position.get(module.id);
    const target = position.get(module.cliffhangerResolvedBy);
    if (target === undefined) {
      add(`cliffhangerResolvedBy "${module.cliffhangerResolvedBy}" does not resolve`);
    } else if (own !== undefined && target <= own) {
      add(`cliffhangerResolvedBy "${module.cliffhangerResolvedBy}" must be a later module`);
    }
  }

  if (module.status !== "complete") return;

  const isFinal = module.id === finalModuleId;
  if (module.takeaway === undefined) add("complete module needs a takeaway");
  if (!isFinal && module.recap === undefined) add("complete module needs a recap");
  if (module.steps === undefined) {
    add("complete module needs step summaries");
  } else {
    for (const [step, summary] of Object.entries(module.steps)) {
      if (isBlank(summary)) add(`complete module needs a ${step} summary`);
    }
  }
  const challengeCount = module.challenges?.length ?? 0;
  if (challengeCount < 1 || challengeCount > MAX_CHALLENGES_PER_MODULE) {
    add(`complete module needs 1–${MAX_CHALLENGES_PER_MODULE} challenges, found ${challengeCount}`);
  }
  if ((module.mathForgeTriggers?.length ?? 0) === 0) {
    add("complete module needs at least one Math Forge trigger");
  }
  if (isBlank(module.cliffhangerPrompt)) add("complete module needs a cliffhangerPrompt");
  if (!isFinal && module.cliffhangerResolvedBy === undefined) {
    add("complete module needs cliffhangerResolvedBy");
  }
  if (isFinal && module.cliffhangerResolvedBy !== undefined) {
    add("the final module's cliffhanger is an open question and cannot name a resolving module");
  }
  if (isBlank(module.deepDive)) add("complete module needs deep-dive content");
  for (const entry of module.mythVsRecord ?? []) {
    if (entry.sources.length === 0) add(`myth "${entry.myth}" needs at least one source`);
  }
}

function checkMathForge(
  forge: MathForgeConfig,
  graph: ContentGraph,
  issues: ContentIssue[],
): void {
  const add = (message: string) => issues.push({ id: forge.id, message });
  const home = graph.modules.find((m) => m.id === forge.moduleId);

  if (home === undefined) add(`moduleId "${forge.moduleId}" does not resolve`);

  checkTakeaway(forge, issues);
  checkChallenges(forge, issues);

  if (forge.status !== "complete") return;

  if (forge.takeaway === undefined) add("complete Math Forge needs a takeaway");
  if ((forge.challenges?.length ?? 0) === 0) add("complete Math Forge needs at least one challenge");
  if (home?.status === "complete") {
    const triggered = home.mathForgeTriggers?.some((t) => t.sideQuestId === forge.id) ?? false;
    if (!triggered) add(`complete Math Forge is never triggered by its module "${home.id}"`);
  }
}

/** Validate the whole content graph. An empty result means the content is valid. */
export function validateContent(graph: ContentGraph): ContentIssue[] {
  const issues: ContentIssue[] = [];

  checkUniqueIds(graph, issues);

  const chain = resolveChain(graph.modules);
  issues.push(...chain.issues);

  const position = new Map<ModuleId, number>(chain.order.map((m, i) => [m.id, i]));
  // Modules outside the chain still need a position so their own links are checked.
  for (const module of graph.modules) {
    if (!position.has(module.id)) position.set(module.id, Number.POSITIVE_INFINITY);
  }

  for (let i = 1; i < chain.order.length; i++) {
    const previous = chain.order[i - 1];
    const current = chain.order[i];
    if (previous !== undefined && current !== undefined && current.years.start < previous.years.start) {
      issues.push({
        id: current.id,
        message: `chain is not chronological: starts ${current.years.start}, after ${previous.id} (${previous.years.start})`,
      });
    }
  }

  const finalModuleId = graph.modules.find((m) => m.nextModuleId === null)?.id;
  for (const module of graph.modules) {
    checkModule(module, position, finalModuleId, graph, issues);
  }
  for (const forge of graph.mathForges) {
    checkMathForge(forge, graph, issues);
  }

  return issues;
}
