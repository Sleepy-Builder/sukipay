"use server";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/supabase";

/** Step 1: email a code. The page says the same thing even when the email has no account. */
export async function sendCode(form: FormData) {
  const email = String(form.get("email")).trim();
  const { error } = await (await db()).auth.resetPasswordForEmail(email);
  if (error) redirect(`/forgot?msg=${error.code}`);
  (await cookies()).set("reset_email", email, { httpOnly: true, sameSite: "lax", maxAge: 3600, secure: process.env.NODE_ENV === "production" });
  redirect("/forgot?step=code");
}

/** Step 2: the right code logs the user in */
export async function checkCode(form: FormData) {
  const email = (await cookies()).get("reset_email")?.value;
  if (!email) redirect("/forgot");
  const { error } = await (await db()).auth.verifyOtp({ email, token: String(form.get("code")).trim(), type: "recovery" });
  if (error) redirect(`/forgot?step=code&msg=${error.code}`);
  (await cookies()).delete("reset_email");
  redirect("/forgot?step=password");
}

/** Step 3: save the new password and log out every other device */
export async function savePassword(form: FormData) {
  const { auth } = await db();
  const { error } = await auth.updateUser({ password: String(form.get("password")) });
  if (error) redirect(`/forgot?step=password&msg=${error.code}`);
  await auth.signOut({ scope: "others" });
  revalidatePath("/", "layout");
  redirect("/");
}
