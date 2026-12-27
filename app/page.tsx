import Link from "next/link";
import DebtList from "@/components/DebtList";
import DebtForm from "@/components/DebtForm";
import Icon from "@/components/Icon";
import Install from "@/components/Install";
import Modal from "@/components/Modal";
import Shell from "@/components/Shell";
import SubmitButton from "@/components/SubmitButton";
import { saveName } from "@/app/actions/auth";
import { requireLogin } from "@/lib/auth";
import { getCustomers, lastMonths, month, peso, sum } from "@/lib/debts";

function Stat({ label, now, before, good }: { label: string; now: number; before: number; good?: boolean }) {
  const change = before ? Math.round(((now - before) / before) * 100) : null;
  return (
    <div className="card">
      <p className="label">{label}</p>
      <p className="money mt-3 text-2xl">{peso(now)}</p>
      <div className="mt-3 flex items-end justify-between gap-2">
        <span className="muted">{change === null ? "None last month" : `${change > 0 ? "+" : ""}${change}% vs last month`}</span>
        <svg width="34" height="34" viewBox="0 0 34 34" className={`shrink-0 ${good ? "text-paid rotate-180" : "text-owed"}`} fill="currentColor" aria-hidden>
          {[[17, 4], [11, 10], [17, 10], [23, 10], [5, 16], [17, 16], [29, 16], [17, 22], [17, 28]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2" />)}
        </svg>
      </div>
    </div>
  );
}

async function Dashboard() {
  const name = await requireLogin();
  const customers = await getCustomers();
  const total = sum(customers.map((c) => c.total));
  const paid = sum(customers.map((c) => c.paid));
  const owing = customers.filter((c) => c.balance > 0);
  const percent = total ? Math.floor((paid / total) * 100) : 0;

  const [before, now] = lastMonths(2);
  const lent = (m: string) => sum(customers.flatMap((c) => c.debts).filter((d) => month(d.created_at) === m).map((d) => d.amount));
  const got = (m: string) => sum(customers.flatMap((c) => c.payments).filter((p) => month(p.at) === m).map((p) => p.amount));
  const hour = Number(new Date().toLocaleString("en-US", { timeZone: "Asia/Manila", hour: "numeric", hourCycle: "h23" }));

  return (
    <>
      <header className="mb-6 flex items-center gap-3">
        <span className="avatar"><Icon name="store" /></span>
        <div className="min-w-0 flex-1">
          <h1 className="text-lg font-bold">Good {hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"}!</h1>
          <Modal title="Your name" className="muted block max-w-full truncate" label={name}>
            <form action={saveName} className="grid gap-4">
              <label>Name<input name="name" defaultValue={name.includes("@") ? "" : name} maxLength={40} required className="field" /></label>
              <SubmitButton>Save name</SubmitButton>
            </form>
          </Modal>
        </div>
        <Install />
      </header>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-lg font-bold">Total balance</h2>
          <div className="relative grid gap-2">
            <div className="card hero">
              <div className="flex justify-between"><p className="label">Still owed</p><span className="rings" aria-hidden /></div>
              <p key={total - paid} className="money pop mt-4 text-4xl">{peso(sum([total, -paid]))}</p>
              <p className="muted mt-2">{owing.length} {owing.length === 1 ? "customer" : "customers"} owing</p>
            </div>
            <div className="card">
              <p className="label">Collected</p>
              <p key={paid} className="money pop mt-4 text-3xl">{peso(paid)}</p>
              <div className="segments" role="img" aria-label={`${percent}% collected`}>
                {Array.from({ length: 24 }, (_, i) => <i key={i} className={i < (percent * 24) / 100 ? "on" : ""} style={{ animationDelay: `${i * 30}ms` }} />)}
              </div>
              <p className="muted">{percent}% of {peso(total)} total utang</p>
            </div>
            <Modal title="Add utang" className="fab" label={<Icon name="plus" size={26} />}><DebtForm /></Modal>
          </div>
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">Statistics</h2>
            <span className="chip"><Icon name="calendar" size={15} />{new Date(`${now}-01T00:00Z`).toLocaleDateString("en-PH", { month: "long", year: "numeric", timeZone: "UTC" })}</span>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Stat label="New utang" now={lent(now)} before={lent(before)} />
            <Stat label="Payments" now={got(now)} before={got(before)} good />
          </div>
          <Link href="/payments" className="btn outline mt-3">See all payments</Link>
        </section>
      </div>

      <div className="mt-8 mb-3 flex justify-between">
        <h2 className="text-lg font-bold">Who owes you</h2><Link href="/customers" className="link">See all</Link>
      </div>
      <DebtList customers={owing.length ? owing.slice(0, 6) : customers.slice(0, 6)} />
    </>
  );
}

export default function Page() {
  return <Shell><Dashboard /></Shell>;
}
