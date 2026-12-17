import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";

// Statik çıktı: sunucu gerekmez, her şey tarayıcıda çalışır.
export default defineConfig({
  plugins: [react(), tailwind()],
  base: "./",
  server: { port: 5173, strictPort: true },
});
