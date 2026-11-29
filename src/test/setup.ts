// jsdom has no canvas implementation. Return null quietly so simulations skip
// drawing in component tests instead of logging "not implemented" errors.
if (typeof HTMLCanvasElement !== "undefined") {
  HTMLCanvasElement.prototype.getContext = (() => null) as typeof HTMLCanvasElement.prototype.getContext;
}
