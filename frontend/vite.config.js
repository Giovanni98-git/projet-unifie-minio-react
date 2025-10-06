import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 3000,
  },
  define: {
    global: "globalThis", // Correction pour AWS SDK v2
  },
  resolve: {
    alias: {
      "./runtimeConfig": "./runtimeConfig.browser", // Correction pour AWS SDK v2
    },
  },
});
