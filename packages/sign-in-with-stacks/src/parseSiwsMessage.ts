import type { ExactPartial, Prettify, SiwsMessage } from "./types.js";

const siwsDateTimeRegex =
  /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

function isValidSiwsDateTime(value: string): boolean {
  const match = value.match(siwsDateTimeRegex);
  if (!match) {
    return false;
  }
  if (Number.isNaN(new Date(value).getTime())) {
    return false;
  }
  // JS Date rolls over out-of-range parts (`2023-02-30` becomes March 2), so
  // check that each part survives a round trip.
  const [year, month, day, hour, minute, second] = match
    .slice(1, 7)
    .map(Number);
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  date.setUTCHours(hour, minute, second);
  return (
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day &&
    date.getUTCHours() === hour &&
    date.getUTCMinutes() === minute &&
    date.getUTCSeconds() === second
  );
}

function parseSiwsDateTime(value: string): Date {
  // Reject non-RFC-3339 datetime strings before Date coercion
  // (JS Date accepts many non-SIWS forms that would otherwise look "valid").
  if (!isValidSiwsDateTime(value)) {
    return new Date(Number.NaN);
  }
  return new Date(value);
}

/**
 * @description Parses SIP-X formatted message into message fields object.
 *
 * @see https://github.com/stacksgov/sips/pull/70
 *
 * @returns SIP-X fields object
 */
export function parseSiwsMessage(
  message: string,
): Prettify<ExactPartial<SiwsMessage>> {
  const prefixMatch = message.match(prefixRegex);
  const suffixMatch = suffixRegex.exec(message);
  // A statement with a line break skips the optional `statement` group, so
  // check the text between the blank line after the address and the suffix.
  // Otherwise fields written in the statement would be parsed in place of the
  // real ones.
  if (prefixMatch && suffixMatch) {
    const section = message
      .slice(message.indexOf("\n\n") + 2, suffixMatch.index)
      .replace(/\n\n?$/, "");
    if (/[\r\n\u2028\u2029]/.test(section)) {
      return {};
    }
  }
  // Text after the suffix is out of order or not part of SIWS (such as an
  // `Expiration Time` after `Not Before`), so the parsed fields would omit it.
  if (
    suffixMatch &&
    suffixMatch.index + suffixMatch[0].length !== message.length
  ) {
    return {};
  }
  // The patterns define these named groups; TypeScript types `groups` as a
  // plain string record, so the assertions name them.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- see above
  const { scheme, statement, ...prefix } = (prefixMatch?.groups ?? {}) as {
    address: string;
    domain: string;
    scheme?: string;
    statement?: string;
  };
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- see above
  const suffixGroups = (suffixMatch?.groups ?? {}) as {
    chainId: string;
    expirationTime?: string;
    issuedAt?: string;
    nonce: string;
    notBefore?: string;
    requestId?: string;
    resources?: string;
    uri: string;
    version: "1";
  };
  const {
    chainId,
    expirationTime,
    issuedAt,
    notBefore,
    requestId,
    resources: resources_,
    ...suffix
  } = suffixGroups;
  const parsed: Prettify<ExactPartial<SiwsMessage>> = { ...prefix, ...suffix };
  if (chainId) {
    parsed.chainId = Number(chainId);
  }
  if (expirationTime) {
    parsed.expirationTime = parseSiwsDateTime(expirationTime);
  }
  if (issuedAt) {
    parsed.issuedAt = parseSiwsDateTime(issuedAt);
  }
  if (notBefore) {
    parsed.notBefore = parseSiwsDateTime(notBefore);
  }
  if (requestId !== undefined) {
    parsed.requestId = requestId;
  }
  if (resources_ !== undefined) {
    parsed.resources = resources_.split("\n- ").slice(1);
  }
  if (scheme) {
    parsed.scheme = scheme;
  }
  if (statement !== undefined) {
    parsed.statement = statement;
  }
  return parsed;
}

// https://regexr.com/80gdj
// The address has no fixed length: c32check addresses are shorter when their
// hash starts with zero bits (39 characters for about 1 in 256, 29 for the
// burn addresses). Callers check it with `isAddress`.
// The domain is an RFC 3986 authority: optional userinfo, then an IP-literal
// or a host name allowing `+`, `-` and `.` as punctuation (unescaped, `+-.` is
// a range that also matches `,`), then an optional port.
const prefixRegex =
  /^(?:(?<scheme>[a-zA-Z][a-zA-Z0-9+\-.]*):\/\/)?(?<domain>(?:(?:[a-zA-Z0-9\-._~!$&'()*+,;=:]|%[0-9a-fA-F]{2})*@)?(?:\[[a-zA-Z0-9\-._~!$&'()*+,;=:]+\]|[a-zA-Z0-9+\-.]*)(?::[0-9]{1,5})?) (?:wants you to sign in with your Stacks account:\n)(?<address>S[A-Z0-9]+)\n\n(?:(?<statement>.*)\n\n)?/;

// https://regexr.com/80gf9
// Anchored to a line start so that a long input without a match takes linear,
// not quadratic, time.
const suffixRegex =
  /^(?:URI: (?<uri>.+))\n(?:Version: (?<version>.+))\n(?:Chain ID: (?<chainId>\d+))\n(?:Nonce: (?<nonce>[a-zA-Z0-9]+))\n(?:Issued At: (?<issuedAt>.+))(?:\nExpiration Time: (?<expirationTime>.+))?(?:\nNot Before: (?<notBefore>.+))?(?:\nRequest ID: (?<requestId>.*))?(?:\nResources:(?<resources>(?:\n- .+)*))?/m;
