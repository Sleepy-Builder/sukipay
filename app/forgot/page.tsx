import Link from "next/link";
import { Suspense } from "react";
import Icon from "@/components/Icon";
import SubmitButton from "@/components/SubmitButton";
import { message } from "@/lib/messages";
import { checkCode, savePassword, sendCode } from "../actions/password";

type Search = { searchParams: Promise<{ step?: string; msg?: string }> };

const steps = {
  email: { action: sendCode, title: "Forgot your password?", hint: "Enter your email and we'll send you a code.", label: "Email", button: "Send code",
    input: { name: "email", type: "email", autoComplete: "email" } },
  code: { action: checkCode, title: "Check your email", hint: "If that email has an account, we sent it a code. Check spam too.", label: "Code", button: "Continue",
    input: { name: "code", inputMode: "numeric", autoComplete: "one-time-code" } },
  password: { action: savePassword, title: "Choose a new password", hint: "Your other devices will be logged out.", label: "New password (8 or more characters)", button: "Save password",
    input: { name: "password", type: "password", autoComplete: "new-password", minLength: 8 } },
} as const;

async function Step({ searchParams }: Search) {
  const { step = "email", msg } = await searchParams;
  const s = steps[step as keyof typeof steps] ?? steps.email;
  return (
    <form key={step} action={s.action} className="card enter grid gap-4">
      <span className="avatar"><Icon name="store" /></span>
      <h1 className="text-2xl font-extrabold">{s.title}</h1>
      <p className="muted">{s.hint}</p>
      <label>{s.label}<input {...s.input} required className="field" /></label>
      {msg && <p role="alert" className="font-bold">{message(msg)}</p>}
      <SubmitButton>{s.button}</SubmitButton>
      {step === "code" && <Link href="/forgot" className="link text-center">Send a new code</Link>}
      <Link href="/login" className="link text-center">Back to login</Link>
    </form>
  );
}

export default function Forgot({ searchParams }: Search) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center p-6">
      <Suspense fallback={<div className="bone h-96" />}><Step searchParams={searchParams} /></Suspense>
    </main>
  );
}
