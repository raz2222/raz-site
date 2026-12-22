import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { fileURLToPath } from "node:url"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // fonts never inline: the CSP allows font-src 'self' only, so a data: font is blocked
  build: { assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined) },
  // the server build is run once by plain node, so everything it needs is bundled in
  ssr: { noExternal: true },
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
