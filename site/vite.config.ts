import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        accueil: resolve(__dirname, "index.html"),
        mentions: resolve(__dirname, "mentions-legales.html"),
      },
    },
  },
});
