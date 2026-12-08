import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  root: "labs/vite",
  envDir: "../..",
  plugins: [react()],
  build: { outDir: "../../dist", emptyOutDir: true },
});
