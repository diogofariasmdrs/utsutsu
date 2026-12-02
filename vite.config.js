import { defineConfig } from "vite";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";
export default defineConfig({
  build: {
    rollupOptions: {
      input: Object.fromEntries(
        readdirSync(".")
          .filter((name) => name.endsWith(".html"))
          .map((name) => [name.replace(".html", ""), resolve(name)]),
      ),
    },
  },
});
