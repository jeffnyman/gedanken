import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ command, isPreview }) => ({
  // GitHub Pages serves this project from /gedanken/ (local `npm run preview` matches it).
  // `npm run dev` stays at "/". Use "/" everywhere if the site moves to a custom domain.
  base: command === "build" || isPreview ? "/gedanken/" : "/",
  plugins: [react(), tailwindcss()],
  build: {
    // Three.js (about 250 kB gzipped) is lazy-loaded with the general relativity era only.
    chunkSizeWarningLimit: 1000,
  },
  test: {
    environment: "node",
    include: ["src/**/__tests__/**/*.test.{ts,tsx}"],
    setupFiles: ["src/test/setup.ts"],
  },
}));
