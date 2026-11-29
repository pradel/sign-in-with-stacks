import { STACKS_MAINNET, STACKS_TESTNET } from "@stacks/network";
import { expect, test, vi } from "vite-plus/test";
import { createSiwsMessage } from "./createSiwsMessage.js";
import { parseSiwsMessage } from "./parseSiwsMessage.js";
import type { SiwsMessage } from "./types.js";

const message = {
  address: "SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173",
  chainId: STACKS_MAINNET.chainId,
  domain: "example.com",
  nonce: "foobarbaz",
  uri: "https://example.com/path",
  version: "1",
} satisfies SiwsMessage;

test("default", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2023, 1, 1)));

  expect(createSiwsMessage(message)).toMatchInlineSnapshot(`
    "example.com wants you to sign in with your Stacks account:
    SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


    URI: https://example.com/path
    Version: 1
    Chain ID: 1
    Nonce: foobarbaz
    Issued At: 2023-02-01T00:00:00.000Z"
  `);

  vi.useRealTimers();
});

test("parameters: chainId testnet", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2023, 1, 1)));

  expect(
    createSiwsMessage({
      ...message,
      chainId: STACKS_TESTNET.chainId,
    }),
  ).toMatchInlineSnapshot(`
    "example.com wants you to sign in with your Stacks account:
    SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


    URI: https://example.com/path
    Version: 1
    Chain ID: 2147483648
    Nonce: foobarbaz
    Issued At: 2023-02-01T00:00:00.000Z"
  `);

  vi.useRealTimers();
});

test("parameters: domain", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2023, 1, 1)));

  expect(
    createSiwsMessage({
      ...message,
      domain: "foo.example.com",
    }),
  ).toMatchInlineSnapshot(`
    "foo.example.com wants you to sign in with your Stacks account:
    SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


    URI: https://example.com/path
    Version: 1
    Chain ID: 1
    Nonce: foobarbaz
    Issued At: 2023-02-01T00:00:00.000Z"
  `);

  expect(
    createSiwsMessage({
      ...message,
      domain: "example.co.uk",
    }),
  ).toMatchInlineSnapshot(`
    "example.co.uk wants you to sign in with your Stacks account:
    SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


    URI: https://example.com/path
    Version: 1
    Chain ID: 1
    Nonce: foobarbaz
    Issued At: 2023-02-01T00:00:00.000Z"
  `);

  vi.useRealTimers();
});

test("parameters: scheme", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2023, 1, 1)));

  expect(
    createSiwsMessage({
      ...message,
      scheme: "https",
    }),
  ).toMatchInlineSnapshot(`
    "https://example.com wants you to sign in with your Stacks account:
    SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


    URI: https://example.com/path
    Version: 1
    Chain ID: 1
    Nonce: foobarbaz
    Issued At: 2023-02-01T00:00:00.000Z"
  `);

  vi.useRealTimers();
});

test("parameters: statement", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2023, 1, 1)));

  expect(
    createSiwsMessage({
      ...message,
      statement:
        "I accept the ExampleOrg Terms of Service: https://example.com/tos",
    }),
  ).toMatchInlineSnapshot(`
    "example.com wants you to sign in with your Stacks account:
    SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

    I accept the ExampleOrg Terms of Service: https://example.com/tos

    URI: https://example.com/path
    Version: 1
    Chain ID: 1
    Nonce: foobarbaz
    Issued At: 2023-02-01T00:00:00.000Z"
  `);

  vi.useRealTimers();
});

test("parameters: issuedAt", () => {
  const issuedAt = new Date(Date.UTC(2022, 1, 4));
  expect(createSiwsMessage({ ...message, issuedAt })).toMatchInlineSnapshot(`
    "example.com wants you to sign in with your Stacks account:
    SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


    URI: https://example.com/path
    Version: 1
    Chain ID: 1
    Nonce: foobarbaz
    Issued At: 2022-02-04T00:00:00.000Z"
  `);
});

test("parameters: expirationTime", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2023, 1, 1)));

  expect(
    createSiwsMessage({
      ...message,
      expirationTime: new Date(Date.UTC(2022, 1, 4)),
    }),
  ).toMatchInlineSnapshot(`
    "example.com wants you to sign in with your Stacks account:
    SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


    URI: https://example.com/path
    Version: 1
    Chain ID: 1
    Nonce: foobarbaz
    Issued At: 2023-02-01T00:00:00.000Z
    Expiration Time: 2022-02-04T00:00:00.000Z"
  `);

  vi.useRealTimers();
});

test("parameters: notBefore", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2023, 1, 1)));

  expect(
    createSiwsMessage({
      ...message,
      notBefore: new Date(Date.UTC(2022, 1, 4)),
    }),
  ).toMatchInlineSnapshot(`
    "example.com wants you to sign in with your Stacks account:
    SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


    URI: https://example.com/path
    Version: 1
    Chain ID: 1
    Nonce: foobarbaz
    Issued At: 2023-02-01T00:00:00.000Z
    Not Before: 2022-02-04T00:00:00.000Z"
  `);

  vi.useRealTimers();
});

test("parameters: requestId", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2023, 1, 1)));

  expect(
    createSiwsMessage({
      ...message,
      requestId: "123e4567-e89b-12d3-a456-426614174000",
    }),
  ).toMatchInlineSnapshot(`
    "example.com wants you to sign in with your Stacks account:
    SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


    URI: https://example.com/path
    Version: 1
    Chain ID: 1
    Nonce: foobarbaz
    Issued At: 2023-02-01T00:00:00.000Z
    Request ID: 123e4567-e89b-12d3-a456-426614174000"
  `);

  vi.useRealTimers();
});

test("parameters: resources", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2023, 1, 1)));

  expect(
    createSiwsMessage({
      ...message,
      resources: [
        "https://example.com/foo",
        "https://example.com/bar",
        "https://example.com/baz",
      ],
    }),
  ).toMatchInlineSnapshot(`
    "example.com wants you to sign in with your Stacks account:
    SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


    URI: https://example.com/path
    Version: 1
    Chain ID: 1
    Nonce: foobarbaz
    Issued At: 2023-02-01T00:00:00.000Z
    Resources:
    - https://example.com/foo
    - https://example.com/bar
    - https://example.com/baz"
  `);

  vi.useRealTimers();
});

test("behavior: invalid address", () => {
  expect(() => createSiwsMessage({ ...message, address: "0xfoobarbaz" }))
    .toThrowErrorMatchingInlineSnapshot(`
    [InvalidAddressError: Address "0xfoobarbaz" is invalid.]
  `);
});

test("behavior: canonicalizes equivalent address spellings", () => {
  const variant = message.address.replaceAll("0", "O");
  expect(variant).not.toBe(message.address);

  const result = createSiwsMessage({ ...message, address: variant });
  expect(result).toContain(message.address);
  expect(result).not.toContain(variant);
});

test("behavior: invalid chainId", () => {
  expect(() => createSiwsMessage({ ...message, chainId: 1.1 }))
    .toThrowErrorMatchingInlineSnapshot(`
    [SiwsInvalidMessageFieldError: Invalid Sign-In with Stacks message field "chainId".
    - Chain ID must be a SIP-005 chain ID.
    - Chain ID must be a positive 32-bit unsigned integer.
    - See https://github.com/stacksgov/sips/blob/main/sips/sip-005/sip-005-blocks-and-transactions.md
    Provided value: 1.1]
  `);
});

test("behavior: invalid domain", () => {
  expect(() => createSiwsMessage({ ...message, domain: "#foo" }))
    .toThrowErrorMatchingInlineSnapshot(`
    [SiwsInvalidMessageFieldError: Invalid Sign-In with Stacks message field "domain".
    - Domain must be an RFC 3986 authority.
    - See https://www.rfc-editor.org/rfc/rfc3986
    Provided value: #foo]
  `);

  for (const domain of [
    "test@",
    "te st@example.com",
    "[::cafe",
    "[::1:2:3:4:5:6:7:8]",
    "[::0.0.0.256]",
  ]) {
    expect(() => createSiwsMessage({ ...message, domain })).toThrow(
      'Invalid Sign-In with Stacks message field "domain".',
    );
  }
});

test("behavior: invalid nonce", () => {
  expect(() => createSiwsMessage({ ...message, nonce: "#foo" }))
    .toThrowErrorMatchingInlineSnapshot(`
    [SiwsInvalidMessageFieldError: Invalid Sign-In with Stacks message field "nonce".
    - Nonce must be at least 8 characters.
    - Nonce must be alphanumeric.
    Provided value: #foo]
  `);
});

test("behavior: missing nonce", () => {
  expect(() => createSiwsMessage({ ...message, nonce: undefined as never }))
    .toThrowErrorMatchingInlineSnapshot(`
    [SiwsInvalidMessageFieldError: Invalid Sign-In with Stacks message field "nonce".
    - Nonce must be at least 8 characters.
    - Nonce must be alphanumeric.
    Provided value: undefined]
  `);
});

test("behavior: invalid uri", () => {
  expect(() => createSiwsMessage({ ...message, uri: "#foo" }))
    .toThrowErrorMatchingInlineSnapshot(`
    [SiwsInvalidMessageFieldError: Invalid Sign-In with Stacks message field "uri".
    - URI must be a RFC 3986 URI referring to the resource that is the subject of the signing.
    - See https://www.rfc-editor.org/rfc/rfc3986
    Provided value: #foo]
  `);
});

test("behavior: invalid version", () => {
  expect(() =>
    // @ts-expect-error -- `version` only allows "1"; the test passes "2" on purpose.
    createSiwsMessage({ ...message, version: "2" }),
  ).toThrowErrorMatchingInlineSnapshot(`
    [SiwsInvalidMessageFieldError: Invalid Sign-In with Stacks message field "version".
    - Version must be '1'.
    Provided value: 2]
  `);
});

test("behavior: invalid scheme", () => {
  expect(() => createSiwsMessage({ ...message, scheme: "foo_bar" }))
    .toThrowErrorMatchingInlineSnapshot(`
    [SiwsInvalidMessageFieldError: Invalid Sign-In with Stacks message field "scheme".
    - Scheme must be an RFC 3986 URI scheme.
    - See https://www.rfc-editor.org/rfc/rfc3986#section-3.1
    Provided value: foo_bar]
  `);
});

test("behavior: invalid scheme (comma)", () => {
  // `[a-zA-Z0-9+-.]` reads `+-.` as a range (+ , - .), so a comma slipped past the
  // scheme check. RFC 3986 §3.1 allows only `+`, `-` and `.` after the leading letter.
  expect(() => createSiwsMessage({ ...message, scheme: "ht,tps" }))
    .toThrowErrorMatchingInlineSnapshot(`
    [SiwsInvalidMessageFieldError: Invalid Sign-In with Stacks message field "scheme".
    - Scheme must be an RFC 3986 URI scheme.
    - See https://www.rfc-editor.org/rfc/rfc3986#section-3.1
    Provided value: ht,tps]
  `);
});

test.each(["https", "a+b", "a-b", "a.b"])(
  "parameters: valid scheme `%s`",
  (scheme) => {
    expect(createSiwsMessage({ ...message, scheme })).toContain(
      `${scheme}://example.com`,
    );
  },
);

test("behavior: invalid statement", () => {
  expect(() => createSiwsMessage({ ...message, statement: "foo\nbar" }))
    .toThrowErrorMatchingInlineSnapshot(`
    [SiwsInvalidMessageFieldError: Invalid Sign-In with Stacks message field "statement".
    - Statement must not include a line break.
    Provided value: foo
    bar]
  `);

  for (const statement of ["foo\rbar", "foo\u2028bar", "foo\u2029bar"]) {
    expect(() => createSiwsMessage({ ...message, statement })).toThrow(
      "Statement must not include a line break.",
    );
  }
});

test("behavior: invalid requestId", () => {
  // A line break would start a new field: this one appends a `Resources`
  // section that `parseSiwsMessage` reads back as part of the signed message.
  const requestId = "foo\nResources:\n- https://example.com/admin";
  expect(() => createSiwsMessage({ ...message, requestId }))
    .toThrowErrorMatchingInlineSnapshot(`
    [SiwsInvalidMessageFieldError: Invalid Sign-In with Stacks message field "requestId".
    - Request ID must not include a line break.
    Provided value: foo
    Resources:
    - https://example.com/admin]
  `);

  for (const requestId of ["foo\rbar", "foo\u2028bar", "foo\u2029bar"]) {
    expect(() => createSiwsMessage({ ...message, requestId })).toThrow(
      "Request ID must not include a line break.",
    );
  }
});

test("behavior: invalid resources", () => {
  expect(() =>
    createSiwsMessage({
      ...message,
      resources: ["https://example.com", "foo"],
    }),
  ).toThrowErrorMatchingInlineSnapshot(`
    [SiwsInvalidMessageFieldError: Invalid Sign-In with Stacks message field "resources".
    - Every resource must be a RFC 3986 URI.
    - See https://www.rfc-editor.org/rfc/rfc3986
    Provided value: foo]
  `);
});

const validDomains = [
  "example.com",
  "localhost",
  "127.0.0.1",
  "example.com:3000",
  "localhost:3000",
  "127.0.0.1:3000",
  "example.xN--p1ai",
  "example.xn--p1ai:443",
  "example.xn--vermgensberater-ctb",
  // 63 octets: "xn--" plus 59 LDH characters.
  `example.xn--${"a".repeat(59)}`,
  `example.${"a".repeat(63)}`,
  // RFC 3986 authorities with userinfo or an IP-literal host.
  "test@127.0.0.1",
  "test@127.0.0.1:8080",
  "user:p%40ss@example.com",
  "[::cafe]",
  "[2001:db8::192.168.0.1]:8080",
  "[v1.fe]",
];

test.each(validDomains)("valid domain `%s`", (domain) => {
  // Every domain `createSiwsMessage` accepts must parse back unchanged, or the
  // message could never be verified.
  const created = createSiwsMessage({ ...message, domain });
  expect(parseSiwsMessage(created).domain).toBe(domain);
});

test.each([
  "http://example.com",
  "http://localhost",
  "http://127.0.0.1",
  "http://example.com:3000",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "foobarbaz",
  "-example.com",
  "example.xn--",
  "example.xn--p1ai-",
  "example.xx--p1ai",
  "xn--p1ai",
  // 64 octets: one past the maximum label length.
  `example.xn--${"a".repeat(60)}`,
  `example.${"a".repeat(64)}`,
])("invalid domain `%s`", (domain) => {
  expect(() =>
    createSiwsMessage({
      ...message,
      domain,
    }),
  ).toThrowError();
});
