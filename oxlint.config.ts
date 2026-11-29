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
        "eslint/object-shorthand": "off",
        "import/consistent-type-specifier-style": "off",
        "typescript/no-floating-promises": "off",
        "typescript/no-misused-promises": "off",
        "typescript/no-unsafe-assignment": "off",
        "unicorn/consistent-function-scoping": "off",
      },
    },
  ],
});
