import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

// oxlint-disable-next-line typescript/no-unsafe-assignment -- next-auth 4 types its route handler as `any`.
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
