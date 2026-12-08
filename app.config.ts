import { defineConfig } from "@solidjs/start/config";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  middleware: "src/middleware/index.ts",
  server: {
    port: 3050
  },
  vite: {
    plugins: [tailwindcss()]
  }
});
