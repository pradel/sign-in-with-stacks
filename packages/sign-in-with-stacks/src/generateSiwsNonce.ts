import { bytesToHex } from "@stacks/common";

/**
 * @description Generates a random SIP-X nonce from a cryptographically
 * secure source.
 *
 * @example
 * const nonce = generateSiwsNonce()
 *
 * @see https://github.com/stacksgov/sips/pull/70
 *
 * @returns A randomly generated SIP-X nonce.
 */
export function generateSiwsNonce(): string {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(48)));
}
