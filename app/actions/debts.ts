"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireLogin } from "@/lib/auth";
import { customerId } from "@/lib/debts";
import { db } from "@/lib/supabase";

const text = (form: FormData, k: string) => String(form.get(k) ?? "").trim() || null;

function done(error: { message: string } | null, path: string) {
  if (error) throw new Error(error.message);
  revalidatePath("/", "layout");
  redirect(path);
}

export async function addDebt(form: FormData) {
  await requireLogin();
  const row = Object.fromEntries(["name", "phone", "category", "comment", "due_date"].map((k) => [k, text(form, k)]));
  const { data, error } = await (await db()).from("debts").insert({ ...row, amount: Number(form.get("amount")) }).select("owner_id, name").single();
  done(error, data ? `/customers/${customerId(data.owner_id, data.name)}` : "/");
}

export async function payCustomer(id: string, name: string, form: FormData) {
  await requireLogin();
  const { error } = await (await db()).rpc("pay_customer_oldest", {
    p_name: name, p_amount: Number(form.get("amount")), p_comment: text(form, "comment"),
  });
  done(error, `/customers/${encodeURIComponent(id)}`);
}

export async function deleteDebt(id: number) {
  await requireLogin();
  const { error } = await (await db()).from("debts").delete().eq("id", id);
  done(error, "/customers");
}
