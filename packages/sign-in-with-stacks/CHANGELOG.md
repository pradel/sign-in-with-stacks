# sign-in-with-stacks

## 0.4.3

### Patch Changes

- [#47](https://github.com/pradel/sign-in-with-stacks/pull/47) [`7668b66`](https://github.com/pradel/sign-in-with-stacks/commit/7668b667601e5b8137e5726afe5df5def1642e68) Thanks [@pradel](https://github.com/pradel)! - Harden the better-auth plugin's sign-up and error handling:

  - A new wallet's user, wallet address and account are created in one database transaction. A failure partway through used to leave a user behind, and with the wallet-derived email already taken that wallet could never sign up again.
  - `/siws/verify` no longer returns the internal error message of an unexpected failure, which could include database errors, in its 401 response. It logs the error with the better-auth logger instead.
  - `/siws/nonce` returns a 500 with code `FAILED_TO_CREATE_VERIFICATION` when the nonce can't be stored, for example when a `verification.create.before` database hook vetoes it, instead of returning a nonce that can never be verified.

- [#49](https://github.com/pradel/sign-in-with-stacks/pull/49) [`0f010db`](https://github.com/pradel/sign-in-with-stacks/commit/0f010dbb3e79b7e0bb84ffeeeec79bceb5c41f02) Thanks [@pradel](https://github.com/pradel)! - Narrow the optional `zod` peer dependency from `^3.0.0 || ^4.0.0` to `^4.0.0`. The better-auth plugin calls `z.email()`, which zod 3 doesn't have, so it never worked with zod 3. The core SIWS functions don't use zod.

## 0.4.2

### Patch Changes

- [#44](https://github.com/pradel/sign-in-with-stacks/pull/44) [`be3481f`](https://github.com/pradel/sign-in-with-stacks/commit/be3481f02fb273afe8fe918e6f46c7919c51fc6b) Thanks [@pradel](https://github.com/pradel)! - Tighten the types of the error classes. `details` on `SiwsInvalidMessageFieldError` and the other errors is typed `string | undefined`, which is what it holds for an error created without details. `walk()` follows `cause` only through `Error` instances, matching its `Error` return type.

- [#39](https://github.com/pradel/sign-in-with-stacks/pull/39) [`ed36320`](https://github.com/pradel/sign-in-with-stacks/commit/ed36320b611d13ba365532f09299175da03e23f3) Thanks [@pradel](https://github.com/pradel)! - Reject line breaks in the `statement` and `requestId` of `createSiwsMessage`, and a missing `nonce`. A `requestId` with a line break added lines to the signed message, such as a `Resources` section that `parseSiwsMessage` read back as part of it. A statement with `\r`, U+2028 or U+2029 was accepted, but `parseSiwsMessage` rejects the resulting message, so it could never be verified. A missing `nonce` passed the nonce check as the text `undefined` and produced `Nonce: undefined`. All three now throw `SiwsInvalidMessageFieldError`.

- [#40](https://github.com/pradel/sign-in-with-stacks/pull/40) [`013d483`](https://github.com/pradel/sign-in-with-stacks/commit/013d4838f472192fedc3f4add031e95fc9df09f2) Thanks [@pradel](https://github.com/pradel)! - Reject impossible dates and a comma in the domain in `parseSiwsMessage`. A date such as `2023-02-30T00:00:00Z` rolled over into another day (March 2) instead of being rejected; it now parses as an Invalid Date, which `validateSiwsMessage` and `verifySiwsMessage` reject. The domain pattern read `+-.` as a character range that also matches `,`, so a domain such as `ex,ample.com` parsed; it no longer does.

- [#35](https://github.com/pradel/sign-in-with-stacks/pull/35) [`ecde417`](https://github.com/pradel/sign-in-with-stacks/commit/ecde41701b091c9f7d145162ce005302e7ff0a17) Thanks [@pradel](https://github.com/pradel)! - Generate nonces from a cryptographically secure source. `generateSiwsNonce` built nonces from `Math.random`, and each call returned the previous nonce shifted by one character, so anyone who saw one nonce could guess the next in at most 16 tries. It now returns 48 bytes from `crypto.getRandomValues` as 96 hex characters, the same format as before.

- [#41](https://github.com/pradel/sign-in-with-stacks/pull/41) [`5fcb6e6`](https://github.com/pradel/sign-in-with-stacks/commit/5fcb6e634a02fe8f9b3d23ba66907b880e416818) Thanks [@pradel](https://github.com/pradel)! - Accept every RFC 3986 authority as a SIWS domain, and harden the remaining helpers:

  - `createSiwsMessage` and `parseSiwsMessage` accept domains with userinfo (`user@example.com`) or an IPv6 or IPvFuture host (`[::1]:3000`), and `createSiwsMessage` accepts punycode top-level domains such as `example.xn--p1ai`. `createSiwsMessage` now rejects domain labels longer than 63 characters.
  - `isUri`, used for `uri` and `resources`, rejects a malformed IPv6 host such as `https://[zz]/`.
  - `parseSiwsMessage` keeps an empty statement or Request ID as `""` instead of dropping it.
  - `verifySiwsMessage` returns `false` for a malformed signature instead of throwing.
  - `parseSiwsMessage` is exported from the package entry point.

- [#42](https://github.com/pradel/sign-in-with-stacks/pull/42) [`d7393e5`](https://github.com/pradel/sign-in-with-stacks/commit/d7393e57765ad10fe46f344a7f136426a80703b4) Thanks [@pradel](https://github.com/pradel)! - Limit the size of the better-auth plugin's verify request. `/siws/verify` accepted a `message` and `signature` of any length and parsed the message before any authentication. It now rejects a `message` longer than 8,192 characters or a `signature` longer than 1,024 characters with a `400`, before parsing.

- [#38](https://github.com/pradel/sign-in-with-stacks/pull/38) [`83e6499`](https://github.com/pradel/sign-in-with-stacks/commit/83e6499ad54cbfd071159f5ba465546bbe373dd7) Thanks [@pradel](https://github.com/pradel)! - Reject SIWS messages whose signed text differs from the parsed fields. `parseSiwsMessage` read fields written in a multi-line statement in place of the real ones, and dropped text after the last field, so a signed `Expiration Time` placed after `Not Before` was ignored and the message never expired. It now returns no fields for these messages, so `verifySiwsMessage` and the better-auth plugin reject them. Parsing a long input without the message fields also took time quadratic in its length, which let one request to the better-auth verify endpoint block the server; it is now linear.

- [#37](https://github.com/pradel/sign-in-with-stacks/pull/37) [`bbcfb83`](https://github.com/pradel/sign-in-with-stacks/commit/bbcfb8375d7a46f942cdc34bed0f17607bd32c98) Thanks [@pradel](https://github.com/pradel)! - Check every message field in `validateSiwsMessage` and `verifySiwsMessage`. They accepted a message with a nonce shorter than 8 alphanumeric characters, a version other than `1`, a `uri` or resource that is not an RFC 3986 URI, or an `Issued At` that is not a valid date. They now return `false` for those messages. A message without a scheme now matches an expected `scheme` of `https`, as the SIWS format assumes HTTPS when the scheme is omitted; it previously never matched.

## 0.4.1

### Patch Changes

- [#33](https://github.com/pradel/sign-in-with-stacks/pull/33) [`3f12ad5`](https://github.com/pradel/sign-in-with-stacks/commit/3f12ad5f6d63b0bf571befdb777ddff45d612f3c) Thanks [@pradel](https://github.com/pradel)! - Parse SIWS messages for addresses shorter than 40 characters. `parseSiwsMessage` only read addresses of 40 or 41 characters, but c32check addresses are shorter when their hash starts with zero bits, such as the 39-character addresses of about 1 in 256 wallets. Messages for those wallets had no address once parsed, so `verifySiwsMessage` returned `false` for valid signatures and the better-auth plugin rejected the sign-in.

## 0.4.0

### Minor Changes

- [#24](https://github.com/pradel/sign-in-with-stacks/pull/24) [`3827e85`](https://github.com/pradel/sign-in-with-stacks/commit/3827e85bed7a9486492d6a33617f0a9fcee4bc29) Thanks [@pradel](https://github.com/pradel)! - Issue addressless, validated SIWS nonces.

  - `POST /siws/nonce` no longer accepts `walletAddress` or `chainId`; nonces are unbound from the wallet and validated as 8-250 alphanumeric characters
  - Consume the nonce atomically by its signed value, so a nonce can only be used once even when verification requests race

- [#31](https://github.com/pradel/sign-in-with-stacks/pull/31) [`8ce562d`](https://github.com/pradel/sign-in-with-stacks/commit/8ce562d281fc318185a14600c086af51f5015eca) Thanks [@pradel](https://github.com/pradel)! - Canonicalize Stacks addresses.

  - `getAddress` now returns the canonical c32check address, and `isAddressEqual` compares canonical forms, so case and `O`/`I`/`L` confusable spellings of the same address are treated as equal
  - The better-auth plugin canonicalizes the signed address before lookup and storage, so equivalent spellings resolve to a single wallet record instead of creating duplicate users

- [#28](https://github.com/pradel/sign-in-with-stacks/pull/28) [`dc00691`](https://github.com/pradel/sign-in-with-stacks/commit/dc0069108e2eaea6bf18efad21441a34e1810824) Thanks [@pradel](https://github.com/pradel)! - Add a `schema` option to the better-auth plugin.

  - Customize the `walletAddress` model name and columns; the override is merged with the plugin schema using better-auth's `mergeSchema`

- [#29](https://github.com/pradel/sign-in-with-stacks/pull/29) [`1c780df`](https://github.com/pradel/sign-in-with-stacks/commit/1c780df57172dcffa7d0792f3d833542d8a1ff51) Thanks [@pradel](https://github.com/pradel)! - Harden email provisioning in the better-auth plugin.

  - Generate placeholder emails at `siws.placeholder.invalid` instead of embedding the base URL origin
  - Bind a caller-supplied email only when it is unclaimed and atomically reserved, falling back to the placeholder email instead of failing

- [#30](https://github.com/pradel/sign-in-with-stacks/pull/30) [`7cb037b`](https://github.com/pradel/sign-in-with-stacks/commit/7cb037b8c71c3bd424b1af66ab0fe8371827d6d9) Thanks [@pradel](https://github.com/pradel)! - Polish better-auth plugin metadata.

  - Rename the plugin id from `sign-in-with-stacks` to `siws`, matching the client plugin
  - Expose the plugin `version` and `options`, and register the plugin in `BetterAuthPluginRegistry`
  - Add an index on `walletAddress.userId` and declare the client `pathMethods`

- [#27](https://github.com/pradel/sign-in-with-stacks/pull/27) [`7524a69`](https://github.com/pradel/sign-in-with-stacks/commit/7524a69ac3dca9a48083c3985f1efeb8fb5ae7aa) Thanks [@pradel](https://github.com/pradel)! - Add a `resolveProfile` option to the better-auth plugin.

  - New wallet users can be created with a display name and avatar resolved from the wallet address (for example from BNS)

- [#22](https://github.com/pradel/sign-in-with-stacks/pull/22) [`1bc5acc`](https://github.com/pradel/sign-in-with-stacks/commit/1bc5acccf88205565663494ba337acec1e745a98) Thanks [@pradel](https://github.com/pradel)! - Upgrade the better-auth plugin to better-auth 1.7.

  - Bump the `better-auth` peer dependency to `^1.7.0` (`deleteVerificationValue` was removed in better-auth 1.6, and `consumeVerificationValue` was added in 1.7)

- [#24](https://github.com/pradel/sign-in-with-stacks/pull/24) [`3827e85`](https://github.com/pradel/sign-in-with-stacks/commit/3827e85bed7a9486492d6a33617f0a9fcee4bc29) Thanks [@pradel](https://github.com/pradel)! - Read the SIWS wallet identity from the signed message.

  - `POST /siws/verify` now takes `{ message, signature, email? }`; the wallet address, chain ID, nonce, and time bounds are read from the signed message instead of the request body

- [#24](https://github.com/pradel/sign-in-with-stacks/pull/24) [`3827e85`](https://github.com/pradel/sign-in-with-stacks/commit/3827e85bed7a9486492d6a33617f0a9fcee4bc29) Thanks [@pradel](https://github.com/pradel)! - Add a `verifyMessage` option to the better-auth plugin.

  - Custom signature verification for the signed message; it defaults to the built-in Stacks verifier

## 0.3.1

### Patch Changes

- [#20](https://github.com/pradel/sign-in-with-stacks/pull/20) [`c05b47f`](https://github.com/pradel/sign-in-with-stacks/commit/c05b47f429df0a6453ffaa542ff3624482fad483) Thanks [@pradel](https://github.com/pradel)! - Harden message parsing and validation with fixes ported from viem's SIWE implementation.

  - Reject unparseable `Expiration Time`, `Not Before`, and `Issued At` timestamps, and invalid `time` inputs, instead of silently skipping lifetime checks
  - Validate `message.address` in `validateSiwsMessage` when no expected `address` is passed
  - Reject commas in URI schemes in `createSiwsMessage` and `parseSiwsMessage`
  - Parse `resources` only from the `Resources:` section

## 0.3.0

### Minor Changes

- [#17](https://github.com/pradel/sign-in-with-stacks/pull/17) [`abb4a6b`](https://github.com/pradel/sign-in-with-stacks/commit/abb4a6bc9ede7f56005ed095bb1670098636f6a7) Thanks [@pradel](https://github.com/pradel)! - Fix chain ID validation to support the full SIP-005 unsigned 32-bit range, allowing `STACKS_TESTNET` chain ID (`2147483648`) to work correctly.
  - `createSiwsMessage` now validates that `chainId` is a positive 32-bit unsigned integer (1 to 4294967295)
  - Better-auth plugin zod schema updated from `.max(2147483647)` to `.max(4294967295)` on both nonce and verify endpoints
  - Better-auth plugin `walletAddress.chainId` database field now uses `bigint` to avoid PostgreSQL integer overflow

## 0.2.0

### Minor Changes

- [#15](https://github.com/pradel/sign-in-with-stacks/pull/15) [`ef736a1`](https://github.com/pradel/sign-in-with-stacks/commit/ef736a1e59bef2140fa6256508ffeddb210232c4) Thanks [@pradel](https://github.com/pradel)! - Add better-auth plugin

- [`650d3f7`](https://github.com/pradel/sign-in-with-stacks/commit/650d3f716145cd361b512d4e350eefd75692dfc8) Thanks [@pradel](https://github.com/pradel)! - Add documentation website.

### Patch Changes

- [#13](https://github.com/pradel/sign-in-with-stacks/pull/13) [`5c5816f`](https://github.com/pradel/sign-in-with-stacks/commit/5c5816f3940cf5be0c0c27729d82d95b697a0068) Thanks [@pradel](https://github.com/pradel)! - Add Next.js + NextAuth.js example

- [#15](https://github.com/pradel/sign-in-with-stacks/pull/15) [`ef736a1`](https://github.com/pradel/sign-in-with-stacks/commit/ef736a1e59bef2140fa6256508ffeddb210232c4) Thanks [@pradel](https://github.com/pradel)! - Add Next.js + better-auth example

## 0.1.6

### Patch Changes

- [`ab45405`](https://github.com/pradel/sign-in-with-stacks/commit/ab454051935ef419be668217e86dcbcfc797bb45) Thanks [@pradel](https://github.com/pradel)! - Add docs README.md to npm

## 0.1.5

### Patch Changes

- [#10](https://github.com/pradel/sign-in-with-stacks/pull/10) [`83a8f5f`](https://github.com/pradel/sign-in-with-stacks/commit/83a8f5fed63744cf61c3fe4ed4ecf68479d17572) Thanks [@pradel](https://github.com/pradel)! - Setup monorepo

## 0.1.4

### Patch Changes

- c534d23: Setup trusted publishing for npm

## 0.1.3

### Patch Changes

- a0d333f: Setup trusted publishing for npm
- e5d774b: Setup publint when building

## 0.1.2

### Patch Changes

- 2e1912e: Isolated declarations in build.

## 0.1.1

### Patch Changes

- 76b4cf2: Fix release files.

## 0.1.0

### Minor Changes

- 6848a46: First release.
