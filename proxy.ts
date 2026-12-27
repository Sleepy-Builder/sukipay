import { NextResponse, type NextRequest } from "next/server";
import { connect } from "@/lib/supabase";

/** Runs before each page: renews the login when it is about to expire */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = connect({
    getAll: () => request.cookies.getAll(),
    setAll: (list) => {
      list.forEach((c) => request.cookies.set(c.name, c.value));
      response = NextResponse.next({ request });
      list.forEach((c) => response.cookies.set(c.name, c.value, c.options));
    },
  });
  await supabase.auth.getClaims();
  return response;
}

export const config = { matcher: ["/((?!_next/|manifest|.*\\.(?:png|svg|ico)$).*)"] };
