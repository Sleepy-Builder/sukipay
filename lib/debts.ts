import { createHash } from "crypto";
import { db } from "./supabase";

type Row = { id: number; amount: number; comment: string | null; created_at: string };
export type Debt = {
  id: number; owner_id: string; name: string; phone: string | null; category: string; comment: string | null;
  amount: number; paid: number; due_date: string | null; created_at: string; payments: Row[];
};
export type Payment = { at: string; amount: number; comment: string | null };
/** One line of the customer's history. Utang adds to the balance, payments subtract. */
export type Entry = { id: string; at: string; debt?: Debt; amount: number; comment: string | null; balance: number };
export type Customer = {
  id: string; name: string; phone: string | null; debts: Debt[]; payments: Payment[]; history: Entry[];
  total: number; paid: number; balance: number;
};

export const sum = (list: number[]) => list.reduce((a, b) => a + Math.round(b * 100), 0) / 100;
export const peso = (n: number) => "₱" + n.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const ph = { timeZone: "Asia/Manila" } as const;
export const day = (d: string) => new Date(d).toLocaleDateString("en-PH", { ...ph, dateStyle: "medium" });
export const time = (d: string) => new Date(d).toLocaleTimeString("en-PH", { ...ph, timeStyle: "short" });
export const month = (d: string | Date) => new Date(d).toLocaleDateString("en-CA", { ...ph, year: "numeric", month: "2-digit" });

/** Last n months as "2026-12", oldest first */
export function lastMonths(n: number) {
  const [y, m] = month(new Date()).split("-").map(Number);
  return Array.from({ length: n }, (_, i) => new Date(Date.UTC(y, m - n + i, 1)).toISOString().slice(0, 7));
}

/** Private link for a customer: a code made from the owner and the name, so the name never shows in the address bar */
export const customerId = (owner: string, name: string) =>
  createHash("sha256").update(`${owner}:${name.trim().toLowerCase()}`).digest("base64url").slice(0, 16);

function toCustomer(debts: Debt[]): Customer {
  const total = sum(debts.map((d) => d.amount));
  const paid = sum(debts.map((d) => d.paid));
  // rows saved at the same moment are one payment split over several utang
  const byTime = new Map<string, Payment>();
  for (const p of debts.flatMap((d) => d.payments)) {
    const old = byTime.get(p.created_at);
    byTime.set(p.created_at, { at: p.created_at, comment: p.comment, amount: sum([old?.amount ?? 0, p.amount]) });
  }
  const payments = [...byTime.values()].sort((a, b) => a.at.localeCompare(b.at));

  let balance = 0;
  const history = [
    ...debts.flatMap((d) => {
      const undated = sum([d.paid, ...d.payments.map((p) => -p.amount)]); // paid before dates were saved
      const old = { id: `old${d.id}`, at: d.created_at, amount: -undated, comment: "Earlier payment, date not saved" };
      return [{ id: `debt${d.id}`, at: d.created_at, debt: d, amount: d.amount, comment: d.comment }, ...(undated > 0 ? [old] : [])];
    }),
    ...payments.map((p) => ({ id: p.at, at: p.at, amount: -p.amount, comment: p.comment })),
  ].sort((a, b) => a.at.localeCompare(b.at)).map((e) => ({ ...e, balance: (balance = sum([balance, e.amount])) }));

  const phone = debts.findLast((d) => d.phone)?.phone ?? null;
  return { id: customerId(debts[0].owner_id, debts[0].name), name: debts[0].name, phone, debts, payments, history, total, paid, balance };
}

export async function getCustomers() {
  const { data, error } = await (await db()).from("debts").select("*, payments(*)").order("id");
  if (error) throw new Error(error.message);
  const groups = Map.groupBy(data as Debt[], (d) => d.name.trim().toLowerCase());
  return [...groups.values()].map(toCustomer).sort((a, b) => b.balance - a.balance);
}
