// As of Next.js 16, `middleware.ts` was renamed to `proxy.ts`.
export { auth as proxy } from "@/auth";

export const config = {
  // Keep the session cookie fresh, skip static assets and the auth API routes.
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico).*)"],
};
