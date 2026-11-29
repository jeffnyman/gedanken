/** Plain-English lengths: "550 nanometers", "2.5 centimeters", "300 meters". */
export function describeLength(meters: number): string {
  if (!Number.isFinite(meters) || meters <= 0) return "no length";
  const units: readonly [number, string][] = [
    [1e3, "kilometers"],
    [1, "meters"],
    [1e-2, "centimeters"],
    [1e-3, "millimeters"],
    [1e-6, "micrometers"],
    [1e-9, "nanometers"],
    [1e-12, "picometers"],
  ];
  const [scale, name] = units.find(([s]) => meters >= s) ?? units[units.length - 1]!;
  const value = meters / scale;
  const shown = value >= 100 ? `${Math.round(value)}` : value.toPrecision(3).replace(/\.?0+$/, "");
  return `${shown} ${shown === "1" ? name.slice(0, -1) : name}`;
}

/** Plain-English frequencies: "545 trillion waves per second". */
export function describeFrequency(hertz: number): string {
  if (!Number.isFinite(hertz) || hertz <= 0) return "no waves";
  const words: readonly [number, string][] = [
    [1e21, "sextillion"],
    [1e18, "quintillion"],
    [1e15, "quadrillion"],
    [1e12, "trillion"],
    [1e9, "billion"],
    [1e6, "million"],
    [1e3, "thousand"],
  ];
  const match = words.find(([s]) => hertz >= s);
  if (!match) return `${hertz.toPrecision(3).replace(/\.?0+$/, "")} waves per second`;
  const value = hertz / match[0];
  return `${value >= 100 ? Math.round(value) : value.toPrecision(3).replace(/\.?0+$/, "")} ${match[1]} waves per second`;
}
