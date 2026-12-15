import Link from "next/link";

// Also replaces Next.js's built-in page, whose dark background leaks into later pages.
export default function NotFound() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-12">
      <h1 className="text-3xl font-bold">We can&apos;t find that page</h1>
      <p className="mt-3 max-w-xl">
        The link may be wrong, or the proposal may belong to another account.
      </p>
      <Link href="/" className="button mt-6">
        Go to the home page
      </Link>
    </main>
  );
}
