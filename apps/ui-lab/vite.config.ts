import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { resolve } from "node:path";

const sayfa = (ad: string) => resolve(__dirname, `${ad}.html`);
export default defineConfig({
  base: "./",
  plugins: [react(), tailwind()],
  server: { port: 5174, strictPort: true },
  build: {
    rollupOptions: { input: { index: sayfa("index"), shadcn: sayfa("shadcn"), mantine: sayfa("mantine"), aria: sayfa("aria"), chakra: sayfa("chakra") } },
  },
});
