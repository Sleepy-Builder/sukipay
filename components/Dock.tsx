"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from "@/app/actions/auth";
import Icon, { type IconName } from "./Icon";
import "./Install"; // starts listening for the install pop-up on every page
import Modal from "./Modal";
import SubmitButton from "./SubmitButton";

const links: [string, string, IconName][] = [
  ["/", "Dashboard", "home"], ["/payments", "Payments", "history"], ["/customers", "Customers", "users"],
];

/** Bottom menu. It lives in layout.tsx so it stays on screen between pages and the white circle can slide */
export default function Dock() {
  const path = usePathname();
  const active = links.findIndex(([href]) => (href === "/" ? path === "/" : path.startsWith(href)));
  if (active < 0) return null; // login and forgot password have no menu
  return (
    <nav className="dock" aria-label="Main">
      <span className="dot" style={{ translate: `${active * 58}px` }} />
      {links.map(([href, label, icon], i) => (
        <Link key={href} href={href} aria-label={label} title={label} aria-current={i === active ? "page" : undefined}><Icon name={icon} /></Link>
      ))}
      <Modal title="Log out?" className="" label={<Icon name="logout" />}>
        <p className="mb-5">You will need your email and password to log in again.</p>
        <div className="flex gap-3">
          <form action={logout}><SubmitButton>Log out</SubmitButton></form>
          <form method="dialog"><button className="btn outline">Stay</button></form>
        </div>
      </Modal>
    </nav>
  );
}
