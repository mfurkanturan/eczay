import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Statik çıktı: sunucu gerekmez, her şey tarayıcıda çalışır.
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { port: 5173, strictPort: true },
});
