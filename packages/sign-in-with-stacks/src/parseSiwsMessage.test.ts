import { expect, test } from "vite-plus/test";
import { parseSiwsMessage } from "./parseSiwsMessage.js";

test("default", () => {
  const message = `example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

I accept the ExampleOrg Terms of Service: https://example.com/tos

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z`;
  const parsed = parseSiwsMessage(message);
  expect(parsed).toMatchInlineSnapshot(`
    {
      "address": "SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173",
      "chainId": 1,
      "domain": "example.com",
      "issuedAt": 2023-02-01T00:00:00.000Z,
      "nonce": "foobarbaz",
      "statement": "I accept the ExampleOrg Terms of Service: https://example.com/tos",
      "uri": "https://example.com/path",
      "version": "1",
    }
  `);
});

test("behavior: with scheme", () => {
  const message = `https://example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.scheme).toMatchInlineSnapshot(`"https"`);
});

test("behavior: scheme with a comma is not a scheme", () => {
  // `[a-zA-Z0-9+-.]` reads `+-.` as a range (+ , - .), which also matches `,`.
  // RFC 3986 §3.1 allows only `+`, `-` and `.` after the leading letter.
  const message = `ht,tps://example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.scheme).toBeUndefined();
  expect(parsed.domain).toBeUndefined();
});

test("behavior: domain with a comma is not a domain", () => {
  // `[a-zA-Z0-9+-.]` reads `+-.` as a range (+ , - .), which also matches `,`.
  const message = `ex,ample.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.domain).toBeUndefined();
  expect(parsed.address).toBeUndefined();
});

test("behavior: RFC 3986 authority domains", () => {
  // `domain` is an RFC 3986 authority, which allows userinfo and IP-literal
  // hosts.
  const domains = [
    "test@127.0.0.1",
    "test@127.0.0.1:8080",
    "user:p%40ss@example.com",
    "[::cafe]",
    "https://[2001:db8::1]:8080",
  ];

  const parsed = domains.map((domain) => {
    const { address, domain: parsedDomain } =
      parseSiwsMessage(`${domain} wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z`);
    return { address, domain: parsedDomain };
  });

  expect(parsed).toMatchInlineSnapshot(`
    [
      {
        "address": "SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173",
        "domain": "test@127.0.0.1",
      },
      {
        "address": "SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173",
        "domain": "test@127.0.0.1:8080",
      },
      {
        "address": "SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173",
        "domain": "user:p%40ss@example.com",
      },
      {
        "address": "SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173",
        "domain": "[::cafe]",
      },
      {
        "address": "SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173",
        "domain": "[2001:db8::1]:8080",
      },
    ]
  `);
});

test("behavior: empty statement and requestId", () => {
  // SIWS allows an empty statement line and an empty Request ID.
  const message = `example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173



URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z
Request ID: `;
  const parsed = parseSiwsMessage(message);
  expect(parsed.statement).toBe("");
  expect(parsed.requestId).toBe("");
});

test("behavior: schemes using the punctuation RFC 3986 does allow", () => {
  for (const scheme of ["https", "a+b", "a-b", "a.b"]) {
    const message = `${scheme}://example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z`;
    expect(parseSiwsMessage(message).scheme).toBe(scheme);
  }
});

test("behavior: domain with port", () => {
  const message = `example.com:8080 wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.domain).toMatchInlineSnapshot(`"example.com:8080"`);
});

test("behavior: with statement", () => {
  const message = `example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

I accept the ExampleOrg Terms of Service: https://example.com/tos

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.statement).toMatchInlineSnapshot(
    `"I accept the ExampleOrg Terms of Service: https://example.com/tos"`,
  );
});

test("behavior: statement with a line break", () => {
  // The statement must be one line, or the parsed fields omit text the user
  // signed. The last two cases end the statement with one line break instead
  // of a blank line.
  const statements = [
    "foo\nURI: https://evil.example\n",
    "foo\rURI: https://evil.example\n",
    "foo\u2028URI: https://evil.example\n",
    "foo\u2029URI: https://evil.example\n",
    "foo\n\nbar\n",
    "foo\u2028URI: https://evil.example",
    "foo\rURI: https://evil.example",
  ];

  const parsed = statements.map((statement) =>
    parseSiwsMessage(`example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

${statement}
URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z`),
  );

  expect(parsed).toMatchInlineSnapshot(`
    [
      {},
      {},
      {},
      {},
      {},
      {},
      {},
    ]
  `);
});

test("behavior: fields written in the statement", () => {
  // Without the line-break check, these fields were parsed in place of the
  // real ones below them.
  const message = `example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

Hi
URI: https://evil.example
Version: 1
Chain ID: 2147483648
Nonce: attackernonce
Issued At: 2023-02-01T00:00:00.000Z

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z`;
  expect(parseSiwsMessage(message)).toMatchInlineSnapshot("{}");
});

test("behavior: text after the suffix", () => {
  // Out-of-order or unknown lines would otherwise be dropped from the parsed
  // fields, so a signed `Expiration Time` after `Not Before` was ignored.
  const suffixes = [
    "Not Before: 2022-03-17T12:45:13.610Z\nExpiration Time: 2023-03-17T12:45:13.610Z",
    "Resources:\n- https://example.com/foo\nRequest ID: some_id",
    "Request ID: some_id\nFoo: bar",
    "Request ID: some_id\n",
  ];

  const parsed = suffixes.map((suffix) =>
    parseSiwsMessage(`example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2022-03-17T12:45:13.610Z
${suffix}`),
  );

  expect(parsed).toMatchInlineSnapshot(`
    [
      {},
      {},
      {},
      {},
    ]
  `);
});

test("behavior: long input without a suffix parses in linear time", () => {
  // Unanchored, each `URI: ` restarted the match and scanned to the end of the
  // line, so this input took seconds.
  const message = "URI: aaaaa ".repeat(20_000);
  const start = performance.now();
  expect(parseSiwsMessage(message)).toMatchInlineSnapshot("{}");
  expect(performance.now() - start).toBeLessThan(1000);
});

test("behavior: with expirationTime", () => {
  const message = `https://example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z
Expiration Time: 2022-02-04T00:00:00.000Z`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.expirationTime).toMatchInlineSnapshot(
    "2022-02-04T00:00:00.000Z",
  );
});

test("behavior: with notBefore", () => {
  const message = `https://example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z
Not Before: 2022-02-04T00:00:00.000Z`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.notBefore).toMatchInlineSnapshot("2022-02-04T00:00:00.000Z");
});

test("behavior: with requestId", () => {
  const message = `https://example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z
Request ID: 123e4567-e89b-12d3-a456-426614174000`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.requestId).toMatchInlineSnapshot(
    `"123e4567-e89b-12d3-a456-426614174000"`,
  );
});

test("behavior: with resources", () => {
  const message = `https://example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z
Resources:
- https://example.com/foo
- https://example.com/bar
- https://example.com/baz`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.resources).toMatchInlineSnapshot(`
    [
      "https://example.com/foo",
      "https://example.com/bar",
      "https://example.com/baz",
    ]
  `);
});

test("behavior: non-RFC3339 expirationTime yields Invalid Date", () => {
  const message = `https://example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z
Expiration Time: never`;
  const parsed = parseSiwsMessage(message);
  expect(Number.isNaN(parsed.expirationTime?.getTime())).toBeTruthy();
});

test("behavior: out-of-range date parts yield Invalid Date", () => {
  // RFC 3339 dates JS Date would roll over into another day.
  for (const value of [
    "2023-02-30T00:00:00Z",
    "2023-02-01T24:00:00Z",
    "2023-02-01T00:60:00Z",
    "2023-02-01T00:00:60Z",
  ]) {
    const parsed =
      parseSiwsMessage(`https://example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: ${value}
Expiration Time: ${value}
Not Before: ${value}`);
    expect(Number.isNaN(parsed.issuedAt?.getTime())).toBeTruthy();
    expect(Number.isNaN(parsed.expirationTime?.getTime())).toBeTruthy();
    expect(Number.isNaN(parsed.notBefore?.getTime())).toBeTruthy();
  }
});

test("behavior: in-range dates with offsets and fractions", () => {
  const parsed =
    parseSiwsMessage(`https://example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2024-02-29T23:59:59.999+02:00
Expiration Time: 2023-12-31T23:59:59Z`);
  expect(parsed.issuedAt).toStrictEqual(new Date("2024-02-29T21:59:59.999Z"));
  expect(parsed.expirationTime).toStrictEqual(new Date("2023-12-31T23:59:59Z"));
});

test('behavior: "Resources:" in statement', () => {
  const message = `example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

See the Resources: list below.

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z
Resources:
- https://example.com/foo
- https://example.com/bar`;
  const parsed = parseSiwsMessage(message);
  expect(parsed).toMatchInlineSnapshot(`
    {
      "address": "SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173",
      "chainId": 1,
      "domain": "example.com",
      "issuedAt": 2023-02-01T00:00:00.000Z,
      "nonce": "foobarbaz",
      "resources": [
        "https://example.com/foo",
        "https://example.com/bar",
      ],
      "statement": "See the Resources: list below.",
      "uri": "https://example.com/path",
      "version": "1",
    }
  `);
});

test('behavior: "Resources:" in statement without resources', () => {
  const message = `example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

See the Resources: page.

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.resources).toBeUndefined();
});

test('behavior: "Resources:" in uri', () => {
  const message = `example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


URI: https://example.com/Resources:path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z
Resources:
- https://example.com/foo`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.resources).toMatchInlineSnapshot(`
    [
      "https://example.com/foo",
    ]
  `);
});

test('behavior: "Resources:" in requestId', () => {
  const message = `example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z
Request ID: Resources:123
Resources:
- https://example.com/foo`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.resources).toMatchInlineSnapshot(`
    [
      "https://example.com/foo",
    ]
  `);
});

test('behavior: "Resources:" in a resource', () => {
  const message = `example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z
Resources:
- https://example.com/Resources:foo
- https://example.com/bar`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.resources).toMatchInlineSnapshot(`
    [
      "https://example.com/Resources:foo",
      "https://example.com/bar",
    ]
  `);
});

test("behavior: empty requestId with resources", () => {
  // SIP-X allows an empty Request ID (`request-id = *pchar`).
  const message = `example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173


URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z
Request ID: \nResources:
- https://example.com/foo`;
  const parsed = parseSiwsMessage(message);
  expect(parsed.resources).toMatchInlineSnapshot(`
    [
      "https://example.com/foo",
    ]
  `);
});

test("behavior: no suffix", () => {
  const message = `https://example.com wants you to sign in with your Stacks account:
SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173

`;
  const parsed = parseSiwsMessage(message);
  expect(parsed).toMatchInlineSnapshot(`
    {
      "address": "SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173",
      "domain": "example.com",
      "scheme": "https",
    }
  `);
});

test("behavior: addresses shorter than 40 characters", () => {
  // c32check addresses get shorter when their hash starts with zero bits:
  // about 1 in 256 addresses has 39 characters, and the burn addresses 29.
  const addresses = [
    "STX4E0VZD1M4TKS53P5D8XPTQC6152KTTX9K68C",
    "SP000000000000000000002Q6VF78",
    "ST000000000000000000002AMW42H",
  ];
  const parsed = addresses.map(
    (address) =>
      parseSiwsMessage(`example.com wants you to sign in with your Stacks account:
${address}

URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z`).address,
  );
  expect(parsed).toStrictEqual(addresses);
});

test("behavior: no prefix", () => {
  const message = `URI: https://example.com/path
Version: 1
Chain ID: 1
Nonce: foobarbaz
Issued At: 2023-02-01T00:00:00.000Z
Request ID: 123e4567-e89b-12d3-a456-426614174000`;
  const parsed = parseSiwsMessage(message);
  expect(parsed).toMatchInlineSnapshot(`
    {
      "chainId": 1,
      "issuedAt": 2023-02-01T00:00:00.000Z,
      "nonce": "foobarbaz",
      "requestId": "123e4567-e89b-12d3-a456-426614174000",
      "uri": "https://example.com/path",
      "version": "1",
    }
  `);
});

test("behavior: bogus message", () => {
  const message = "foobarbaz";
  const parsed = parseSiwsMessage(message);
  expect(parsed).toMatchInlineSnapshot("{}");
});
