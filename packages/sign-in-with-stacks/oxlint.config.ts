import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: cloudflare.ignorePatterns,
  rules: {
    // Temporarily off while the codebase is migrated to the preset.
    "typescript/return-await": "off",
    "typescript/use-unknown-in-catch-callback-variable": "off",
    "unicorn/catch-error-name": "off",
    "unicorn/numeric-separators-style": "off",
    "unicorn/prefer-string-replace-all": "off",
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
  ],
});
