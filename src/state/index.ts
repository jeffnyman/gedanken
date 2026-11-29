import { timeline } from "../content";
import { createAppStore } from "./store";

const first = timeline[0];
if (first === undefined) throw new Error("Content has no modules");

export const useAppStore = createAppStore(first.id);
