import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <main className="mx-auto w-full max-w-md flex-1 px-5 py-12">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
