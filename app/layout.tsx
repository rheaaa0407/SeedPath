import type { Metadata } from "next";
import { Bitter, Figtree } from "next/font/google";
import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";

const figtree = Figtree({ variable: "--font-figtree", subsets: ["latin"] });
const bitter = Bitter({ variable: "--font-bitter", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "SeedPath", template: "%s | SeedPath" },
  description:
    "Turn a business idea into a funding-ready proposal, scored for impact investors.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${figtree.variable} ${bitter.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Suspense fallback={<div className="h-16" />}>
          <SiteHeader />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
