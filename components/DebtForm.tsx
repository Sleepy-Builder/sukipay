import { addDebt } from "@/app/actions/debts";
import SubmitButton from "./SubmitButton";

export default function DebtForm({ name }: { name?: string }) {
  return (
    <form action={addDebt} className="grid gap-4 sm:grid-cols-2">
      <label>Customer name<input name="name" defaultValue={name} required className="field" /></label>
      <label>Amount (₱)<input name="amount" type="number" min="0.01" step="0.01" required className="field" /></label>
      <label>Category
        <select name="category" className="field">
          {["Groceries", "Drinks", "Load", "Household", "Other"].map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>Due date<input name="due_date" type="date" className="field" /></label>
      <label>Phone<input name="phone" type="tel" className="field" /></label>
      <label>Comment<input name="comment" className="field" /></label>
      <SubmitButton className="btn sm:col-span-2">Save utang</SubmitButton>
    </form>
  );
}
