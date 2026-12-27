import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

type Jar = Parameters<typeof createServerClient>[2]["cookies"];

/** Uses the publishable key, so the database's RLS rules apply to every request */
export const connect = (jar: Jar) =>
  createServerClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    cookieOptions: { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" },
    cookies: jar,
  });

/** Supabase as the logged-in user. Call it inside each request, never share it. */
export async function db() {
  const jar = await cookies();
  return connect({
    getAll: () => jar.getAll(),
    setAll: (list) => {
      try { list.forEach((c) => jar.set(c.name, c.value, c.options)); } catch { /* pages can't save cookies, proxy.ts does it */ }
    },
  });
}
