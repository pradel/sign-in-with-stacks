import type { BetterAuthClientPlugin } from "better-auth";
import { PACKAGE_VERSION } from "../../version.js";
import type { siws } from "./plugin.js";

export const siwsClient = () => {
  return {
    id: "siws",
    version: PACKAGE_VERSION,
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- Better Auth reads the server plugin's type from this placeholder.
    $InferServerPlugin: {} as ReturnType<typeof siws>,
    pathMethods: {
      "/siws/nonce": "POST",
      "/siws/verify": "POST",
    },
  } satisfies BetterAuthClientPlugin;
};
