"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/supabase";

const read = (form: FormData) => ({ email: String(form.get("email")).trim(), password: String(form.get("password")) });
const nameOf = (form: FormData) => ({ name: String(form.get("name")).trim().slice(0, 40) });

function enter() {
  revalidatePath("/", "layout"); // forget pages saved for the last user
  redirect("/");
}

export async function login(form: FormData) {
  const { error } = await (await db()).auth.signInWithPassword(read(form));
  if (error) redirect(`/login?msg=${error.code}`);
  enter();
}

export async function signup(form: FormData) {
  const { data, error } = await (await db()).auth.signUp({ ...read(form), options: { data: nameOf(form) } });
  if (error) redirect(`/login?new=1&msg=${error.code}`);
  if (!data.session) redirect("/login?msg=check_email");
  enter();
}

export async function saveName(form: FormData) {
  const { auth } = await db();
  const { error } = await auth.updateUser({ data: nameOf(form) });
  if (error) throw new Error(error.message);
  await auth.refreshSession(); // the login token keeps the old name until it is renewed
  enter();
}

export async function logout() {
  await (await db()).auth.signOut({ scope: "local" }); // only this device
  revalidatePath("/", "layout");
  redirect("/login");
}
