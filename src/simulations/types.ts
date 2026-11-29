import type { StepId } from "../content/schema";

/** Props every era and Math Forge simulation receives from the app shell. */
export interface SimulationProps {
  readonly step: StepId;
  readonly showFormulas: boolean;
  readonly onToggleFormulas: (show: boolean) => void;
}
