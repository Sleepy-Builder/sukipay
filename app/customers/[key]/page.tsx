import { redirect } from "next/navigation";
import { deleteDebt } from "@/app/actions/debts";
import DebtForm from "@/components/DebtForm";
import Header from "@/components/Header";
import Modal from "@/components/Modal";
import PayForm from "@/components/PayForm";
import Shell from "@/components/Shell";
import SubmitButton from "@/components/SubmitButton";
import { requireLogin } from "@/lib/auth";
import { day, getCustomers, peso, time } from "@/lib/debts";

type Params = { params: Promise<{ key: string }> };

async function Details({ params }: Params) {
  await requireLogin();
  const key = decodeURIComponent((await params).key);
  const c = (await getCustomers()).find((x) => x.key === key);
  if (!c) redirect("/customers");

  return (
    <>
      <Header title={c.name} back="/customers" />
      <div className="card hero">
        <p className="label">Balance</p>
        <p key={c.balance} className="money pop mt-3 text-4xl">{c.balance > 0 ? peso(c.balance) : "Fully paid"}</p>
        <p className="muted mt-2">{peso(c.paid)} paid of {peso(c.total)}{c.phone && ` · ${c.phone}`}</p>
      </div>
      <div className="mt-3 flex flex-wrap gap-3">
        {c.balance > 0 && <Modal title="Add payment" label="Add payment"><PayForm name={c.name} balance={c.balance} /></Modal>}
        <Modal title="Add utang" label="Add utang" className="btn outline"><DebtForm name={c.name} /></Modal>
      </div>

      <h2 className="mt-8 mb-3 text-lg font-bold">History</h2>
      <div className="table-card">
        <table>
          <thead><tr><th>Date</th><th>Time</th><th>Type</th><th>Details</th><th className="num">Amount</th><th className="num">Balance</th><th /></tr></thead>
          <tbody>
            {c.history.map(({ id, at, debt, amount, comment, balance }) => {
              const type = debt ? "Utang" : balance > 0 ? "Partial payment" : "Fully paid";
              const details = [debt?.category, comment, debt?.due_date && `due ${day(debt.due_date)}`].filter(Boolean).join(" · ");
              return (
                <tr key={id}>
                  <td>{day(at)}</td><td>{time(at)}</td>
                  <td><span className={`status ${debt ? "Unpaid" : balance > 0 ? "Partial" : "Paid"}`}>{type}</span></td>
                  <td className="wrap">{details || "–"}</td>
                  <td className={`num ${debt ? "text-owed" : "text-paid"}`}>{debt ? "+" : "−"}{peso(Math.abs(amount))}</td>
                  <td className="num">{peso(balance)}</td>
                  <td>
                    {debt && (
                      <Modal title="Delete utang" className="link" label="Delete">
                        <p className="mb-4">Delete this {peso(amount)} utang and any payments applied to it? You can&apos;t undo this.</p>
                        <form action={deleteDebt.bind(null, debt.id)}><SubmitButton className="btn danger">Delete</SubmitButton></form>
                      </Modal>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

export default function Page({ params }: Params) {
  return <Shell><Details params={params} /></Shell>;
}
