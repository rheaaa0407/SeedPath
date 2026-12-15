"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Role } from "@/lib/types";

const ROLES: { value: Role; title: string; detail: string }[] = [
  { value: "founder", title: "Founder", detail: "I have a business idea" },
  { value: "investor", title: "Investor", detail: "I want to fund ventures" },
];

const ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "That email and password don't match an account.",
  email_not_confirmed: "Open the link in your confirmation email, then log in.",
  user_already_exists: "That email already has an account. Log in instead.",
  weak_password: "Choose a longer password, with at least 6 characters.",
  over_email_send_rate_limit:
    "Too many confirmation emails were sent. Wait an hour, then try again.",
};

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [signingUp, setSigningUp] = useState(params.get("mode") === "signup");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));
    setError("");
    setNotice("");
    setPending(true);

    try {
      const { auth } = createClient();
      const { data, error } = signingUp
        ? await auth.signUp({
            email,
            password,
            options: {
              data: { role: form.get("role"), full_name: form.get("fullName") },
              emailRedirectTo: `${location.origin}/login`,
            },
          })
        : await auth.signInWithPassword({ email, password });

      if (error) {
        setError(ERROR_MESSAGES[error.code ?? ""] ?? error.message);
      } else if (!data.session) {
        setSigningUp(false);
        setNotice(`We sent a link to ${email}. Open it, then log in here.`);
      } else {
        // The apply page sends investors on to their own dashboard.
        router.push("/apply");
        router.refresh();
      }
    } catch (error) {
      console.error(error);
      setError("We couldn't reach the login service. Check your connection and try again.");
    }
    setPending(false);
  }

  return (
    <>
      <h1 className="text-3xl font-bold">{signingUp ? "Create your account" : "Log in"}</h1>
      <form onSubmit={submit} className="mt-8 grid gap-5">
        {signingUp && (
          <>
            <fieldset>
              <legend className="mb-2 font-semibold">What brings you here?</legend>
              <div className="grid grid-cols-2 gap-3">
                {ROLES.map(({ value, title, detail }) => (
                  <label
                    key={value}
                    className="cursor-pointer rounded-lg border border-line bg-white p-4 has-checked:border-leaf has-checked:ring-1 has-checked:ring-leaf has-focus-visible:outline-3 has-focus-visible:outline-marigold"
                  >
                    <input
                      type="radio"
                      name="role"
                      value={value}
                      defaultChecked={value === (params.get("role") ?? "founder")}
                      className="mr-2 accent-leaf"
                    />
                    <span className="font-semibold">{title}</span>
                    <span className="mt-1 block text-sm text-muted">{detail}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="grid gap-1.5 font-semibold">
              Your name
              <input name="fullName" required autoComplete="name" className="field font-normal" />
            </label>
          </>
        )}
        <label className="grid gap-1.5 font-semibold">
          Email
          <input name="email" type="email" required autoComplete="email" className="field font-normal" />
        </label>
        <label className="grid gap-1.5 font-semibold">
          Password
          <input
            name="password"
            type="password"
            required
            minLength={6}
            autoComplete={signingUp ? "new-password" : "current-password"}
            className="field font-normal"
          />
        </label>
        <div aria-live="polite">
          {error && <p className="text-error">{error}</p>}
          {notice && <p>{notice}</p>}
        </div>
        <button className="button" disabled={pending}>
          {signingUp
            ? pending ? "Creating account…" : "Create account"
            : pending ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="mt-6">
        {signingUp ? "Already have an account?" : "New to SeedPath?"}{" "}
        <button
          type="button"
          onClick={() => {
            setSigningUp(!signingUp);
            setError("");
            setNotice("");
          }}
          className="cursor-pointer font-semibold text-leaf underline"
        >
          {signingUp ? "Log in" : "Create an account"}
        </button>
      </p>
    </>
  );
}
