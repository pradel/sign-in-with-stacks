import { expect, test, vi } from "vite-plus/test";
import type { SiwsMessage } from "./types.js";
import { validateSiwsMessage } from "./validateSiwsMessage.js";

const message = {
  address: "SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ173",
  chainId: 1,
  domain: "example.com",
  nonce: "foobarbaz",
  uri: "https://example.com/path",
  version: "1",
} satisfies SiwsMessage;

test("default", () => {
  expect(
    validateSiwsMessage({
      message,
    }),
  ).toBeTruthy();
});

test("behavior: invalid address", () => {
  expect(
    validateSiwsMessage({
      message: {
        ...message,
        address: undefined,
      },
    }),
  ).toBeFalsy();
});

test("behavior: address mismatch", () => {
  expect(
    validateSiwsMessage({
      address: "SP2X0TZ59D5SZ8ACQ6YMCHHNR2ZN51Z32E2CJ172",
      message,
    }),
  ).toBeFalsy();
});

test("behavior: invalid address", () => {
  expect(
    validateSiwsMessage({
      address: "0xfoobarbaz",
      message,
    }),
  ).toBeFalsy();
});

test("behavior: equivalent address spelling matches expected address", () => {
  expect(
    validateSiwsMessage({
      address: message.address,
      message: {
        ...message,
        address: message.address.replaceAll("0", "O"),
      },
    }),
  ).toBeTruthy();
});

test("behavior: domain mismatch", () => {
  expect(
    validateSiwsMessage({
      domain: "viem.sh",
      message,
    }),
  ).toBeFalsy();
});

test("behavior: nonce mismatch", () => {
  expect(
    validateSiwsMessage({
      nonce: "f0obarbaz",
      message,
    }),
  ).toBeFalsy();
});

test("behavior: scheme mismatch", () => {
  expect(
    validateSiwsMessage({
      scheme: "http",
      message: {
        ...message,
        scheme: "https",
      },
    }),
  ).toBeFalsy();
});

test("behavior: message without scheme matches https", () => {
  expect(
    validateSiwsMessage({
      scheme: "https",
      message,
    }),
  ).toBeTruthy();
});

test("behavior: message without scheme does not match http", () => {
  expect(
    validateSiwsMessage({
      scheme: "http",
      message,
    }),
  ).toBeFalsy();
});

test("behavior: nonce shorter than 8 characters", () => {
  expect(
    validateSiwsMessage({
      message: {
        ...message,
        nonce: "foobar",
      },
    }),
  ).toBeFalsy();
});

test("behavior: non-alphanumeric nonce", () => {
  expect(
    validateSiwsMessage({
      message: {
        ...message,
        nonce: "foobar-baz",
      },
    }),
  ).toBeFalsy();
});

test("behavior: version other than 1", () => {
  expect(
    validateSiwsMessage({
      message: {
        ...message,
        version: "2" as "1",
      },
    }),
  ).toBeFalsy();
});

test("behavior: invalid uri", () => {
  expect(
    validateSiwsMessage({
      message: {
        ...message,
        uri: "not a uri",
      },
    }),
  ).toBeFalsy();
});

test("behavior: invalid resource", () => {
  expect(
    validateSiwsMessage({
      message: {
        ...message,
        resources: ["https://example.com/terms", "not a uri"],
      },
    }),
  ).toBeFalsy();
});

test("behavior: unparseable issuedAt", () => {
  expect(
    validateSiwsMessage({
      message: {
        ...message,
        issuedAt: new Date("garbage"),
      },
    }),
  ).toBeFalsy();
});

test("behavior: time is after expirationTime", () => {
  expect(
    validateSiwsMessage({
      message: {
        ...message,
        expirationTime: new Date(Date.UTC(2024, 1, 1)),
      },
      time: new Date(Date.UTC(2025, 1, 1)),
    }),
  ).toBeFalsy();
});

test("behavior: invalid message address", () => {
  expect(
    validateSiwsMessage({
      message: {
        ...message,
        address: "not-a-stacks-address",
      },
    }),
  ).toBeFalsy();
});

test("behavior: unparseable expirationTime", () => {
  expect(
    validateSiwsMessage({
      message: {
        ...message,
        expirationTime: new Date("never"),
      },
      time: new Date(Date.UTC(2020, 1, 1)),
    }),
  ).toBeFalsy();
});

test("behavior: unparseable notBefore", () => {
  expect(
    validateSiwsMessage({
      message: {
        ...message,
        notBefore: new Date("not-a-date"),
      },
      time: new Date(Date.UTC(2025, 1, 1)),
    }),
  ).toBeFalsy();
});

test("behavior: invalid time rejects before lifetime checks", () => {
  expect(
    validateSiwsMessage({
      message: {
        ...message,
        expirationTime: new Date(Date.UTC(2030, 1, 1)),
      },
      time: new Date("never"),
    }),
  ).toBeFalsy();
});

test("behavior: time is before notBefore", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(Date.UTC(2023, 1, 1)));

  expect(
    validateSiwsMessage({
      message: {
        ...message,
        notBefore: new Date(Date.UTC(2024, 1, 1)),
      },
      time: new Date(Date.UTC(2023, 1, 1)),
    }),
  ).toBeFalsy();

  vi.useRealTimers();
});
