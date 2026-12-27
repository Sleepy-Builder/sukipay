import Link from "next/link";
import { Suspense } from "react";
import Icon, { type IconName } from "@/components/Icon";
import SubmitButton from "@/components/SubmitButton";
import { message } from "@/lib/messages";
import { login, signup } from "../actions/auth";

type Search = { searchParams: Promise<{ new?: string; msg?: string }> };

async function LoginForm({ searchParams }: Search) {
  const { new: isNew, msg } = await searchParams;
  return (
    <form key={isNew} action={isNew ? signup : login} className="grid gap-3 text-left">
      {isNew && <label>Name<input name="name" autoComplete="name" maxLength={40} required className="field" /></label>}
      <label>Email<input name="email" type="email" autoComplete="email" required className="field" /></label>
      <label>Password{isNew && " (8 or more characters)"}
        <input name="password" type="password" autoComplete={isNew ? "new-password" : "current-password"} minLength={isNew ? 8 : undefined} required className="field" />
      </label>
      {msg && <p role="alert" className="font-bold">{message(msg)}</p>}
      <SubmitButton>{isNew ? "Create account" : "Log in"}</SubmitButton>
      <div className="flex py-1">
        {!isNew && <Link href="/forgot" className="link">Forgot password?</Link>}
        <Link href={isNew ? "/login" : "/login?new=1"} className="link ml-auto">{isNew ? "I already have an account" : "Create an account"}</Link>
      </div>
    </form>
  );
}

const badges: [IconName, string][] = [["users", "top-[4%] left-[22%]"], ["calendar", "top-[38%] right-0"], ["history", "bottom-[2%] left-[56%]"], ["check", "top-[60%] left-[2%]"]];

export default function Login({ searchParams }: Search) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm overflow-x-clip flex-col justify-center gap-8 p-6 text-center">
      <div className="orbit" aria-hidden>
        <i /><i /><i />
        <span className="center"><Icon name="store" size={40} /></span>
        <div className="turning">
          {badges.map(([icon, place]) => <span key={icon} className={`badge ${place}`}><Icon name={icon} /></span>)}
        </div>
      </div>
      <div>
        <h1 className="text-3xl font-extrabold">Know who owes you</h1>
        <p className="muted mt-3">Record utang, take payments, and see every balance in one place.</p>
      </div>
      <Suspense fallback={<div className="h-72" />}><LoginForm searchParams={searchParams} /></Suspense>
    </main>
  );
}
