import Link from "next/link";
import Icon from "./Icon";

export default function Header({ title, back = "/" }: { title: string; back?: string }) {
  return (
    <header className="mb-6 grid grid-cols-[44px_1fr_44px] items-center">
      <Link href={back} className="round" aria-label="Back"><Icon name="back" /></Link>
      <h1 className="truncate text-center text-xl font-bold">{title}</h1>
    </header>
  );
}
