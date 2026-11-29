const LANDMARKS: readonly [number, string][] = [
  [1000, "an electric stove burner"],
  [1900, "a candle flame"],
  [2800, "an old-style light bulb filament"],
  [5800, "the Sun's surface"],
  [10000, "a hot blue-white star"],
];

/** Plain-English temperature, e.g. "5,800 K (about the Sun's surface)". */
export function describeTemperature(kelvin: number): string {
  const nearest = LANDMARKS.reduce((best, item) =>
    Math.abs(item[0] - kelvin) < Math.abs(best[0] - kelvin) ? item : best,
  );
  const base = `${Math.round(kelvin).toLocaleString("en-US")} K`;
  return Math.abs(nearest[0] - kelvin) <= 300 ? `${base} (about ${nearest[1]})` : base;
}

/** Percent with sensible precision for tiny shares: "58%", "0.5%", "less than 0.01%". */
export function describeShare(share: number): string {
  const percent = share * 100;
  if (percent >= 10) return `${Math.round(percent)}%`;
  if (percent >= 0.1) return `${percent.toFixed(1)}%`;
  if (percent >= 0.01) return `${percent.toFixed(2)}%`;
  return "less than 0.01%";
}
