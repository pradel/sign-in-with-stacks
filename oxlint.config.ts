import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: cloudflare.ignorePatterns,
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
      // Temporarily off while the examples are migrated to the preset.
      files: ["examples/**"],
      rules: {
        "eslint/no-console": "off",
        "typescript/no-unsafe-assignment": "off",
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
});
