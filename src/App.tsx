import { content, getMathForge, getModule, timeline } from "./content";
import {
  CatchUpNote,
  CliffhangerCard,
  DeepDiveReader,
  MathForgePrompt,
  PlaybackControls,
  ResetProgress,
  StepController,
  TimelineBar,
  UnderTheHoodMath,
} from "./components/story";
import { formatYears } from "./components/story/formatYears";
import { useAppStore } from "./state";
import { isModuleCompleted, recapText, skippedPredecessor } from "./state/progress";

const STEP_PANEL_ID = "module-step-panel";

export function App() {
  const state = useAppStore();
  const module = getModule(state.currentModuleId);
  if (module === undefined) return null;

  const next = module.nextModuleId === null ? undefined : getModule(module.nextModuleId);
  const resolvedBy =
    module.cliffhangerResolvedBy === undefined ? undefined : getModule(module.cliffhangerResolvedBy);
  const triggers = (module.mathForgeTriggers ?? []).filter((t) => t.step === state.activeStep);
  const activeForge = state.activeMathForgeId === null ? undefined : getMathForge(state.activeMathForgeId);
  const completedModuleIds = timeline
    .filter((m) => isModuleCompleted(m, state.completedChallengeKeys))
    .map((m) => m.id);
  const skipped = skippedPredecessor(
    timeline,
    module.id,
    state.visitedModuleIds,
    state.dismissedRecapIds,
  );
  const reopenableForges = content.mathForges.filter(
    (f) => f.moduleId === module.id && state.openedMathForgeIds.includes(f.id) && f.id !== activeForge?.id,
  );

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-observatory-800 px-4 py-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-50">Gedanken</h1>
          <p className="text-xs text-slate-400">Frames of Reference</p>
        </div>
        <TimelineBar
          modules={timeline}
          currentModuleId={state.currentModuleId}
          visitedModuleIds={state.visitedModuleIds}
          completedModuleIds={completedModuleIds}
          onSelect={state.goToModule}
        />
        <ResetProgress onReset={state.resetProgress} />
      </header>

      <main className="flex flex-1 flex-col gap-4 p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg text-slate-100">
            {module.thinker} <span className="text-slate-400">({formatYears(module.years)})</span>
            <span className="text-slate-400"> · {module.title}</span>
          </h2>
          <StepController activeStep={state.activeStep} onChange={state.setStep} panelId={STEP_PANEL_ID} />
        </div>

        <section
          id={STEP_PANEL_ID}
          role="tabpanel"
          aria-labelledby={`step-tab-${state.activeStep}`}
          className="flex flex-1 flex-col gap-4"
        >
          {skipped ? (
            <CatchUpNote
              module={skipped}
              text={recapText(skipped)}
              onVisit={(m) => state.goToModule(m.id)}
              onDismiss={(m) => state.dismissRecap(m.id)}
            />
          ) : null}

          {/* The simulation canvas for each era mounts here. */}
          <div className="flex min-h-[24rem] flex-1 items-center justify-center rounded-xl border border-dashed border-observatory-700 bg-observatory-900 text-slate-500">
            {activeForge
              ? `Math Forge: ${activeForge.title} — coming soon`
              : module.status === "draft"
                ? "This era's simulation hasn't been built yet."
                : null}
          </div>

          {module.takeaway ? <p className="text-lg text-slate-100">{module.takeaway}</p> : null}
          {module.steps ? <p className="text-slate-300">{module.steps[state.activeStep]}</p> : null}

          {triggers.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {triggers.map((trigger) => {
                const forge = getMathForge(trigger.sideQuestId);
                return forge ? (
                  <MathForgePrompt
                    key={`${trigger.sideQuestId}-${trigger.step}`}
                    forge={forge}
                    bottleneck={trigger.bottleneck}
                    onOpen={(f) => state.openMathForge(f.id)}
                  />
                ) : null;
              })}
            </div>
          ) : null}

          {state.activeStep === "breakthrough" && module.cliffhangerPrompt ? (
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
            onStepForward={() => {
              /* Wired to each simulation's engine when the first era lands. */
            }}
          />
          {activeForge ? (
            <button
              type="button"
              onClick={state.closeMathForge}
              className="rounded-md border border-observatory-700 px-3 py-1.5 text-sm text-slate-300 hover:bg-observatory-800"
            >
              ← Back to {module.thinker}
            </button>
          ) : null}
          {reopenableForges.map((forge) => (
            <button
              key={forge.id}
              type="button"
              onClick={() => state.openMathForge(forge.id)}
              className="rounded-md border border-light/40 px-3 py-1.5 text-sm text-slate-300 hover:border-light"
            >
              <span aria-hidden="true" className="text-light">⚒ </span>
              Reopen Math Forge: {forge.title}
            </button>
          ))}
          <DeepDiveReader
            title={module.title}
            {...(module.deepDive ? { markdown: module.deepDive } : {})}
            {...(module.mythVsRecord ? { mythVsRecord: module.mythVsRecord } : {})}
          />
          <UnderTheHoodMath show={state.settings.showFormulas} onToggle={state.setShowFormulas}>
            <p className="text-slate-400">No formulas for this step yet.</p>
          </UnderTheHoodMath>
        </footer>
      </main>
    </div>
  );
}
