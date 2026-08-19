import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  providers: [],
  pages: {
    signIn: "/login",
    error: "/dang-nhap-phu-huynh",
  },
  session: {
    strategy: "jwt",
  },
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  callbacks: {
    authorized({ auth, request }) {
      const path = request.nextUrl.pathname;
      if (path.startsWith("/admin") || path.startsWith("/phu-huynh")) {
        return !!auth?.user;
      }
      return true;
    },
  },
} satisfies NextAuthConfig;
