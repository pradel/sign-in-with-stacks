import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: cloudflare.ignorePatterns,
  rules: {
    // Temporarily off while the codebase is migrated to the preset.
    curly: "off",
    "import/consistent-type-specifier-style": "off",
    "import/no-namespace": "off",
    "no-useless-escape": "off",
    "quality/no-conditional-empty-object-spread": "off",
    "quality/no-unknown-returns": "off",
    "quality/no-unsafe-dictionary-type": "off",
    "typescript/array-type": "off",
    "typescript/ban-ts-comment": "off",
    "typescript/no-duplicate-type-constituents": "off",
    "typescript/no-explicit-any": "off",
    "typescript/no-non-null-assertion": "off",
    "typescript/no-unnecessary-type-assertion": "off",
    "typescript/no-unsafe-argument": "off",
    "typescript/no-unsafe-return": "off",
    "typescript/no-unsafe-type-assertion": "off",
    "typescript/return-await": "off",
    "typescript/use-unknown-in-catch-callback-variable": "off",
    "unicorn/catch-error-name": "off",
    "unicorn/numeric-separators-style": "off",
    "unicorn/prefer-string-replace-all": "off",
  },
});
