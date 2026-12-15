"use client";

import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function LogOutButton() {
  const router = useRouter();

  async function logOut() {
    await createClient().auth.signOut({ scope: "local" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button type="button" onClick={logOut} className="cursor-pointer hover:underline">
      Log out
    </button>
  );
}
