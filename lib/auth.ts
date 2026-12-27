import { redirect } from "next/navigation";
import { connection } from "next/server";
import { db } from "./supabase";

/** Sends visitors to the login page. Returns the user's name, or email if they have no name yet. */
export async function requireLogin() {
  await connection(); // wait for a real visitor before checking if the login expired
  const { data } = await (await db()).auth.getClaims();
  if (!data) redirect("/login");
  return String(data.claims.user_metadata?.name || data.claims.email);
}
