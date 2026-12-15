import Link from "next/link";
import { getViewer, HOME_FOR_ROLE } from "@/lib/auth";
import { LogOutButton } from "./log-out-button";

export async function SiteHeader() {
  const viewer = await getViewer();
  return (
    <header className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-4 px-5">
      <Link href="/" className="font-display text-xl font-bold text-leaf">
        SeedPath
      </Link>
      <nav className="flex items-center gap-5 text-sm font-semibold">
        {viewer ? (
          <>
            <Link href={HOME_FOR_ROLE[viewer.role]} className="hover:underline">
              {viewer.role === "founder" ? "My proposals" : "Ventures"}
            </Link>
            {viewer.role === "investor" && (
              <Link
                href="/investor/preferences"
                className="hover:underline"
              >
                Preferences
              </Link>
            )}
            <LogOutButton />
          </>
        ) : (
          <Link href="/login" className="hover:underline">
            Log in
          </Link>
        )}
      </nav>
    </header>
  );
}
