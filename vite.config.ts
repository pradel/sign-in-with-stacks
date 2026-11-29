import cloudflare from "@cloudflare/oxlint-config/vite-plus";
import { defineConfig } from "vite-plus";

export default defineConfig({
  fmt: {
    // Match the Prettier defaults the repository was formatted with.
    printWidth: 80,
    sortPackageJson: false,
    ignorePatterns: ["pnpm-lock.yaml", "docs/.vitepress/**", "repos/**"],
  },
  lint: {
    extends: [cloudflare],
    env: cloudflare.env,
    ignorePatterns: cloudflare.ignorePatterns,
    options: {
      typeAware: true,
      // Report TypeScript errors with the lint results, through tsrs.
      typeCheck: true,
    },
    overrides: [
      {
        files: ["**/*.test.ts"],
        rules: {
          // Tests pass deliberately invalid values to check runtime validation,
          // and read untyped JSON responses.
          "typescript/no-unsafe-type-assertion": "off",
        },
      },
      {
        // React ignores the promise an async event handler returns, as the
        // preset documents for JSX attributes.
        files: ["**/*.tsx"],
        rules: {
          "typescript/no-misused-promises": [
            "error",
            { checksVoidReturn: { attributes: false } },
          ],
        },
      },
    ],
  },
  staged: {
    "*": "vp fmt --no-error-on-unmatched-pattern",
  },
});
