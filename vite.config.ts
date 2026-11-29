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
      {
        // Next.js rules, which eslint-config-next used to run for the examples.
        files: ["examples/**"],
        plugins: ["nextjs"],
        rules: {
          "nextjs/google-font-display": "error",
          "nextjs/google-font-preconnect": "error",
          "nextjs/inline-script-id": "error",
          "nextjs/next-script-for-ga": "error",
          "nextjs/no-assign-module-variable": "error",
          "nextjs/no-async-client-component": "error",
          "nextjs/no-before-interactive-script-outside-document": "error",
          "nextjs/no-css-tags": "error",
          "nextjs/no-document-import-in-page": "error",
          "nextjs/no-duplicate-head": "error",
          "nextjs/no-head-element": "error",
          "nextjs/no-head-import-in-document": "error",
          "nextjs/no-html-link-for-pages": "error",
          "nextjs/no-img-element": "error",
          "nextjs/no-page-custom-font": "error",
          "nextjs/no-script-component-in-head": "error",
          "nextjs/no-styled-jsx-in-document": "error",
          "nextjs/no-sync-scripts": "error",
          "nextjs/no-title-in-document-head": "error",
          "nextjs/no-typos": "error",
          "nextjs/no-unwanted-polyfillio": "error",
        },
      },
    ],
  },
  staged: {
    "*": "vp fmt --no-error-on-unmatched-pattern",
  },
});
