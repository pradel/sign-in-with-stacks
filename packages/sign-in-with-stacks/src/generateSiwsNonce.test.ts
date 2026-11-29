import { expect, test } from "vite-plus/test";
import { generateSiwsNonce } from "./generateSiwsNonce.js";

test("default", () => {
  const nonce = generateSiwsNonce();
  expect(nonce.length).toMatchInlineSnapshot("96");
});

test("behavior: consecutive nonces share no window", () => {
  const [a, b] = [generateSiwsNonce(), generateSiwsNonce()];

  expect(b.startsWith(a.slice(1, 16))).toMatchInlineSnapshot("false");
});
