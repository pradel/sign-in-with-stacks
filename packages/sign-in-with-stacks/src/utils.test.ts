import { expect, test } from "vite-plus/test";
import { accounts } from "../test/constants.js";
import { getAddress, isAddress, isAddressEqual, isUri } from "./utils.js";

const [account, otherAccount] = accounts;

test("isUri - default", () => {
  expect(isUri("https://example.com/foo")).toMatchInlineSnapshot(
    `"https://example.com/foo"`,
  );
});

test("isUri - behavior: check for illegal characters", () => {
  expect(isUri("^")).toBeFalsy();
});

test("isUri - incomplete hex escapes", () => {
  expect(isUri("%$#")).toBeFalsy();
  expect(isUri("%0:#")).toBeFalsy();
});

test("isUri - missing scheme", () => {
  expect(isUri("example.com/foo")).toBeFalsy();
});

test("isUri - authority with missing path", () => {
  expect(isUri("1http:////foo.html")).toBeFalsy();
});

test("isUri - scheme begins with letter", () => {
  expect(isUri("$https://example.com/foo")).toBeFalsy();
});

test("isUri - IP-literal host", () => {
  const uris = [
    "uri://[::cafe]/p",
    "uri://[2001:db8::1]:8080",
    "uri://[1:2:3:4:5:6:7::]",
    "uri://[::ffff:000.000.010.001]",
    "uri://user@[v1.fe:x]",
    "uri://[::0.0.0.256]/p",
    "uri://[::.0.255.0]",
    "uri://[1:2:3:4:5:6:7:8::]",
    "uri://[1:2:3:4:5:6:7]",
    "uri://[1:2:3:4:5:6:7:8:9]",
    "uri://[1::2::3]",
    "uri://[::cafe",
  ];

  expect(Object.fromEntries(uris.map((uri) => [uri, Boolean(isUri(uri))])))
    .toMatchInlineSnapshot(`
    {
      "uri://[1:2:3:4:5:6:7:8:9]": false,
      "uri://[1:2:3:4:5:6:7:8::]": false,
      "uri://[1:2:3:4:5:6:7::]": true,
      "uri://[1:2:3:4:5:6:7]": false,
      "uri://[1::2::3]": false,
      "uri://[2001:db8::1]:8080": true,
      "uri://[::.0.255.0]": false,
      "uri://[::0.0.0.256]/p": false,
      "uri://[::cafe": false,
      "uri://[::cafe]/p": true,
      "uri://[::ffff:000.000.010.001]": true,
      "uri://user@[v1.fe:x]": true,
    }
  `);
});

test("isUri - query", () => {
  expect(isUri("https://example.com/foo?bar")).toMatchInlineSnapshot(
    `"https://example.com/foo?bar"`,
  );
});

test("isUri - fragment", () => {
  expect(isUri("https://example.com/foo#bar")).toMatchInlineSnapshot(
    `"https://example.com/foo#bar"`,
  );
});

test("isAddress - valid addresses", () => {
  expect(isAddress(account.address)).toBeTruthy();
  expect(isAddress(otherAccount.address)).toBeTruthy();
});

test("isAddress - invalid addresses", () => {
  expect(isAddress("not-an-address")).toBeFalsy();
  expect(isAddress("")).toBeFalsy();
  expect(isAddress(`0x${account.address}`)).toBeFalsy();
  expect(isAddress(account.address.toLowerCase())).toBeFalsy();
  expect(isAddress(`${account.address.slice(0, -1)}A`)).toBeFalsy();
});

test("isAddressEqual - equivalent spellings", () => {
  expect(isAddressEqual(account.address, account.address)).toBeTruthy();
  expect(
    isAddressEqual(account.address, account.address.replaceAll("0", "O")),
  ).toBeTruthy();
  expect(
    isAddressEqual(account.address, account.address.replaceAll("1", "I")),
  ).toBeTruthy();
  expect(
    isAddressEqual(account.address, account.address.replaceAll("1", "L")),
  ).toBeTruthy();
});

test("isAddressEqual - different addresses", () => {
  expect(isAddressEqual(account.address, otherAccount.address)).toBeFalsy();
});

test("isAddressEqual - invalid address", () => {
  expect(() => isAddressEqual("not-an-address", account.address))
    .toThrowErrorMatchingInlineSnapshot(`
    [InvalidAddressError: Address "not-an-address" is invalid.]
  `);
  expect(() => isAddressEqual(account.address, "not-an-address"))
    .toThrowErrorMatchingInlineSnapshot(`
    [InvalidAddressError: Address "not-an-address" is invalid.]
  `);
});

test("getAddress - returns the canonical address", () => {
  expect(getAddress(account.address)).toBe(account.address);
  expect(getAddress(account.address.replaceAll("0", "O"))).toBe(
    account.address,
  );
  expect(getAddress(account.address.replaceAll("1", "I"))).toBe(
    account.address,
  );
  expect(getAddress(account.address.replaceAll("1", "L"))).toBe(
    account.address,
  );
});

test("getAddress - invalid address", () => {
  expect(() => getAddress("not-an-address"))
    .toThrowErrorMatchingInlineSnapshot(`
    [InvalidAddressError: Address "not-an-address" is invalid.]
  `);
});
