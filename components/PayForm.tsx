import { payCustomer } from "@/app/actions/debts";
import { peso } from "@/lib/debts";
import SubmitButton from "./SubmitButton";

export default function PayForm({ id, name, balance }: { id: string; name: string; balance: number }) {
  return (
    <form action={payCustomer.bind(null, id, name)} className="grid gap-4">
      <p className="muted">Balance {peso(balance)}. The oldest utang is paid first.</p>
      <label>Amount (₱)<input name="amount" type="number" min="0.01" max={balance} step="0.01" required className="field" /></label>
      <label>Comment<input name="comment" className="field" /></label>
      <SubmitButton>Save payment</SubmitButton>
    </form>
  );
}
