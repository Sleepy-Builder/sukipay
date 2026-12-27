import Link from "next/link";
import { peso, type Customer } from "@/lib/debts";
import Search from "./Search";

function Card({ c }: { c: Customer }) {
  return (
    <Link href={`/customers/${c.id}`} className="card row">
      <span className="avatar">{c.name[0].toUpperCase()}</span>
      <span className="min-w-0 flex-1">
        <b className="block truncate">{c.name}</b>
        <span className="muted">{c.debts.length} utang · {peso(c.paid)} paid</span>
      </span>
      <b className={c.balance > 0 ? "text-owed" : "text-paid"}>{c.balance > 0 ? peso(c.balance) : "Paid"}</b>
    </Link>
  );
}

export default function DebtList({ customers, search }: { customers: Customer[]; search?: boolean }) {
  if (!customers.length) return <p className="card muted">No utang yet. Press the + button to add one.</p>;
  if (search) return <Search items={customers.map((c) => ({ id: c.id, text: `${c.name} ${c.phone ?? ""}`, card: <Card c={c} /> }))} />;
  return <div className="grid gap-3 sm:grid-cols-2">{customers.map((c) => <Card key={c.id} c={c} />)}</div>;
}
