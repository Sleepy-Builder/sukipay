import Link from "next/link";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import Shell from "@/components/Shell";
import { requireLogin } from "@/lib/auth";
import { day, getCustomers, lastMonths, month, peso, sum, time } from "@/lib/debts";

async function Payments() {
  await requireLogin();
  const customers = await getCustomers();
  const list = customers.flatMap((c) => c.payments.map((p) => ({ ...p, name: c.name, key: c.key }))).sort((a, b) => b.at.localeCompare(a.at));
  const bars = lastMonths(6).map((m) => ({ m, total: sum(list.filter((p) => month(p.at) === m).map((p) => p.amount)) }));
  const top = Math.max(...bars.map((b) => b.total), 1);
  const [before, now] = bars.slice(-2).map((b) => b.total);
  const note = now > before ? `You collected ${peso(sum([now, -before]))} more than last month. Keep it up!`
    : now < before ? `${peso(sum([before, -now]))} more to match last month.`
    : now ? "Same as last month so far." : "No payments yet this month.";

  return (
    <>
      <Header title="Payments" />
      <h2 className="text-lg font-bold">Monthly collections</h2>
      <p className="muted">{peso(now)} collected this month</p>
      <div className="bars">
        {bars.map(({ m, total }, i) => (
          <div key={m} className={i === 5 ? "bar now" : i === 0 ? "bar striped" : "bar"}>
            {i === 5 && <span className="tip">{peso(total)}</span>}
            <div className="track" title={peso(total)}><div style={{ height: total ? `${Math.max((total / top) * 100, 8)}%` : 0 }} /></div>
            <span className="muted">{new Date(`${m}-01T00:00Z`).toLocaleDateString("en-PH", { month: "short", timeZone: "UTC" })}</span>
          </div>
        ))}
      </div>

      <section className="sheet">
        <h2 className="mb-4 text-lg font-bold">Recent payments</h2>
        {!list.length && <p>No payments yet.</p>}
        <div className="grid gap-3 sm:grid-cols-2">
          {list.slice(0, 30).map((p) => (
            <Link key={p.key + p.at} href={`/customers/${encodeURIComponent(p.key)}`} className="glass row">
              <span className="avatar">{p.name[0].toUpperCase()}</span>
              <span className="min-w-0 flex-1">
                <b className="block truncate">{p.name}</b>
                <span className="block text-sm">{day(p.at)}, {time(p.at)}{p.comment && ` · ${p.comment}`}</span>
              </span>
              <b>+{peso(p.amount)}</b>
            </Link>
          ))}
        </div>
        <p className="glass row mt-3"><span className="bolt"><Icon name="bolt" size={16} /></span><span className="flex-1 text-sm">{note}</span></p>
      </section>
    </>
  );
}

export default function Page() {
  return <Shell><Payments /></Shell>;
}
