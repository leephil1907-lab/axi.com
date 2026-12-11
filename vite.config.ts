import path from "path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import devServer from "@hono/vite-dev-server"

export default defineConfig({
  plugins: [
    react(),
    // Serve the Hono app (api/index.ts) on /api during `vite dev`, so the
    // preview can sign in, submit KYC and request deposits without a
    // separate server.
    devServer({
      entry: "api/index.ts",
      exclude: [/^\/(?!api\/).*/],
    }),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@db": path.resolve(__dirname, "./db"),
      "@contracts": path.resolve(__dirname, "./contracts"),
    },
  },
  build: {
    outDir: path.resolve(__dirname, "dist"),
    emptyOutDir: true,
  },
  envDir: ".",
})
