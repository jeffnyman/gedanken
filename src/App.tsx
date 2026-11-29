import { Suspense } from "react";
import { content, getMathForge, getModule, timeline } from "./content";
import {
  CatchUpNote,
  ChallengeList,
  CliffhangerCard,
  DeepDiveReader,
  MathForgePrompt,
  PlaybackControls,
  ResetProgress,
  StepController,
  TimelineBar,
  UnderTheHoodMath,
  Welcome,
} from "./components/story";
import { formatYears } from "./components/story/formatYears";
import { hasSimulation, simulations } from "./simulations/registry";
import { useAppStore } from "./state";
import { isModuleCompleted, recapText, skippedPredecessor } from "./state/progress";
import { challengeKey } from "./state/progress";

const STEP_PANEL_ID = "module-step-panel";
const first = timeline[0]!;
const playableModuleIds = timeline.filter((m) => hasSimulation(m.id)).map((m) => m.id);

const secondaryButton =
  "rounded-md border border-observatory-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-observatory-800";

export function App() {
  const state = useAppStore();
  const module = getModule(state.currentModuleId);
  if (module === undefined) return null;

  const activeForge = state.activeMathForgeId === null ? undefined : getMathForge(state.activeMathForgeId);
  const owner = activeForge ?? module;
  const Simulation = simulations[owner.id];

  const next = module.nextModuleId === null ? undefined : getModule(module.nextModuleId);
  const resolvedBy =
    module.cliffhangerResolvedBy === undefined ? undefined : getModule(module.cliffhangerResolvedBy);
  const triggers = (module.mathForgeTriggers ?? []).filter((t) => t.step === state.activeStep);
  const completedModuleIds = timeline
    .filter((m) => isModuleCompleted(m, state.completedChallengeKeys))
    .map((m) => m.id);
  const skipped = skippedPredecessor(timeline, module.id, state.visitedModuleIds, state.dismissedRecapIds);
  const reopenableForges = content.mathForges.filter(
    (f) => f.moduleId === module.id && state.openedMathForgeIds.includes(f.id) && f.id !== activeForge?.id,
  );

  const challenges = activeForge
    ? (activeForge.challenges ?? [])
    : (module.challenges ?? []).filter((c) => c.step === state.activeStep);
  const forgeSolved =
    activeForge !== undefined &&
    (activeForge.challenges ?? []).length > 0 &&
    (activeForge.challenges ?? []).every((c) =>
      state.completedChallengeKeys.includes(challengeKey(activeForge.id, c.id)),
    );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-observatory-800 px-4 py-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-50">Gedanken</h1>
          {/* On the welcome screen the subtitle is the main heading, so it isn't repeated here. */}
          {state.started ? <p className="text-xs text-slate-400">Frames of Reference</p> : null}
        </div>
        <TimelineBar
          modules={timeline}
          currentModuleId={state.started ? state.currentModuleId : undefined}
          visitedModuleIds={state.visitedModuleIds}
          completedModuleIds={completedModuleIds}
          playableModuleIds={playableModuleIds}
          onSelect={state.goToModule}
        />
        {state.started ? <ResetProgress onReset={state.resetProgress} /> : null}
      </header>

      {!state.started ? (
        <main className="flex flex-1 flex-col">
          <Welcome first={first} onStart={(m) => state.goToModule(m.id)} />
        </main>
      ) : (
      <main className="flex flex-1 flex-col gap-4 p-4">
        {activeForge ? (
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg text-slate-100">
              <span aria-hidden="true" className="text-light">⚒ </span>
              Math Forge <span className="text-slate-400">· {activeForge.title}</span>
            </h2>
            <button type="button" onClick={state.closeMathForge} className={secondaryButton}>
              ← Back to {module.thinker}
            </button>
          </div>
        ) : (
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg text-slate-100">
              {module.thinker} <span className="text-slate-400">({formatYears(module.years)})</span>
              <span className="text-slate-400"> · {module.title}</span>
            </h2>
            <StepController activeStep={state.activeStep} onChange={state.setStep} panelId={STEP_PANEL_ID} />
          </div>
        )}

        <section
          {...(activeForge
            ? { "aria-label": activeForge.title }
            : { id: STEP_PANEL_ID, role: "tabpanel", "aria-labelledby": `step-tab-${state.activeStep}` })}
          className="flex flex-1 flex-col gap-4"
        >
          {!activeForge && skipped ? (
            <CatchUpNote
              module={skipped}
              text={recapText(skipped)}
              onVisit={(m) => state.goToModule(m.id)}
              onDismiss={(m) => state.dismissRecap(m.id)}
            />
          ) : null}

          {/* One plain-English line per step; the takeaway lands with the breakthrough, never before. */}
          <div className="space-y-1">
            {activeForge ? (
              forgeSolved && activeForge.takeaway ? (
                <p className="text-lg text-slate-50">{activeForge.takeaway}</p>
              ) : null
            ) : (
              <>
                {state.activeStep === "puzzle" && module.opening ? (
                  <p className="text-sm text-slate-400">{module.opening}</p>
                ) : null}
                {state.activeStep === "breakthrough" && module.takeaway ? (
                  <p className="text-lg text-slate-50">{module.takeaway}</p>
                ) : null}
                {module.steps ? <p className="text-slate-300">{module.steps[state.activeStep]}</p> : null}
              </>
            )}
          </div>

          {Simulation ? (
            <Suspense
              fallback={
                <div className="flex min-h-[24rem] items-center justify-center rounded-xl border border-observatory-800 bg-observatory-900 text-slate-500">
                  Loading the simulation…
                </div>
              }
            >
              <Simulation
                key={owner.id}
                step={state.activeStep}
                showFormulas={state.settings.showFormulas}
                onToggleFormulas={state.setShowFormulas}
              />
            </Suspense>
          ) : (
            <div className="flex min-h-[24rem] flex-1 items-center justify-center rounded-xl border border-dashed border-observatory-700 bg-observatory-900 text-slate-500">
              {activeForge ? `Math Forge: ${activeForge.title} — coming soon` : "This era's simulation hasn't been built yet."}
            </div>
          )}

          <ChallengeList
            ownerId={owner.id}
            challenges={challenges}
            completedChallengeKeys={state.completedChallengeKeys}
          />

          {!activeForge && triggers.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {triggers.map((trigger) => {
                const forge = getMathForge(trigger.sideQuestId);
                return forge ? (
                  <MathForgePrompt
                    key={`${trigger.sideQuestId}-${trigger.step}`}
                    forge={forge}
                    bottleneck={trigger.bottleneck}
                    available={hasSimulation(forge.id)}
                    onOpen={(f) => state.openMathForge(f.id)}
                  />
                ) : null;
              })}
            </div>
          ) : null}

          {!activeForge && state.activeStep === "breakthrough" && module.cliffhangerPrompt ? (
            <CliffhangerCard
              prompt={module.cliffhangerPrompt}
              {...(resolvedBy ? { resolvedBy } : {})}
              {...(next ? { next } : {})}
              onGoTo={(m) => state.goToModule(m.id)}
            />
          ) : null}
        </section>

        <footer className="flex flex-wrap items-start gap-3 border-t border-observatory-800 pt-3">
          <PlaybackControls
            mode={state.playbackMode}
            onModeChange={state.setPlaybackMode}
            onStepForward={state.requestStepForward}
          />
          {!activeForge
            ? reopenableForges.map((forge) => (
                <button
                  key={forge.id}
                  type="button"
                  onClick={() => state.openMathForge(forge.id)}
                  className="rounded-md border border-light/40 px-3 py-1.5 text-sm text-slate-300 hover:border-light"
                >
                  <span aria-hidden="true" className="text-light">⚒ </span>
                  Reopen Math Forge: {forge.title}
                </button>
              ))
            : null}
          <DeepDiveReader
            key={owner.id}
            title={owner.title}
            {...(owner.deepDive ? { markdown: owner.deepDive } : {})}
            {...(owner.kind === "module" && owner.mythVsRecord ? { mythVsRecord: owner.mythVsRecord } : {})}
          />
          {Simulation ? null : (
            <UnderTheHoodMath show={state.settings.showFormulas} onToggle={state.setShowFormulas}>
              <p className="text-slate-400">No formulas for this step yet.</p>
            </UnderTheHoodMath>
          )}
        </footer>
      </main>
      )}
    </div>
  );
}
