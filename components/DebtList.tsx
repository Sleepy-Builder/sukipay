import Link from "next/link";
import { peso, type Customer } from "@/lib/debts";

export default function DebtList({ customers }: { customers: Customer[] }) {
  if (!customers.length) return <p className="card muted">No utang yet. Press the + button to add one.</p>;
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {customers.map((c) => (
        <Link key={c.key} href={`/customers/${encodeURIComponent(c.key)}`} className="card row">
          <span className="avatar">{c.name[0].toUpperCase()}</span>
          <span className="min-w-0 flex-1">
            <b className="block truncate">{c.name}</b>
            <span className="muted">{c.debts.length} utang · {peso(c.paid)} paid</span>
          </span>
          <b className={c.balance > 0 ? "text-owed" : "text-paid"}>{c.balance > 0 ? peso(c.balance) : "Paid"}</b>
        </Link>
      ))}
    </div>
  );
}
