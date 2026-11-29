import { defineConfig } from "vite-plus";

export default defineConfig({
  pack: {
    entry: [
      "src/index.ts",
      "src/plugins/index.ts",
      "src/plugins/better-auth/index.ts",
      "src/plugins/better-auth/client.ts",
    ],
    sourcemap: true,
    clean: true,
    dts: true,
    publint: true,
    platform: "neutral",
  },
  test: {
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      exclude: ["src/**/*.test.ts"],
    },
  },
});
