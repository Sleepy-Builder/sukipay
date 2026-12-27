import DebtList from "@/components/DebtList";
import DebtForm from "@/components/DebtForm";
import Header from "@/components/Header";
import Modal from "@/components/Modal";
import Shell from "@/components/Shell";
import { requireLogin } from "@/lib/auth";
import { getCustomers } from "@/lib/debts";

async function Customers() {
  await requireLogin();
  return (
    <>
      <Header title="Customers" />
      <div className="mb-4"><Modal title="Add utang" label="Add utang"><DebtForm /></Modal></div>
      <DebtList customers={await getCustomers()} search />
    </>
  );
}

export default function Page() {
  return <Shell><Customers /></Shell>;
}
