import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { Suspense } from "react";
import { NavLabel, NavMagicButton } from "@/components/NavMagicButton";
import { hasJevKey } from "@/lib/jev";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JEVinyl",
  description: "A small vinyl record store showcase.",
  icons: { icon: "https://canvasreply.com/favicon.ico" },
};

/** Every demo page, for quick navigation from the footer. */
const FOOTER_LINKS = [
  { href: "/", label: "Home" },
  { href: "/ai", label: "AI" },
  { href: "/ai-with-magic", label: "AI with magic" },
  { href: "/thank-you", label: "Thank you" },
] as const;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        {!hasJevKey() && (
          <div role="alert" className="bg-amber-400 px-4 py-2 text-center text-sm font-medium text-black">
            <strong>Jev AI key is missing.</strong> Set <code className="font-mono">TYPESAFE_API_KEY</code> in{" "}
            <code className="font-mono">.env.local</code> (see <code className="font-mono">.env.example</code>) and
            restart the server. Until then, AI sorting falls back to the default order.
          </div>
        )}
        <header className="sticky top-0 z-50 border-b border-foreground/10 bg-surface">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
            <Link href="/" aria-label="Home">
              <Image
                src="/logo.png"
                alt=""
                width={598}
                height={187}
                priority
                className="h-10 w-auto"
              />
            </Link>
            <Suspense fallback={<NavLabel />}>
              <NavMagicButton />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10">
          {children}
        </main>
        <footer className="border-t border-foreground/10 py-6 text-center text-sm text-foreground/50">
          <nav aria-label="Demo pages">
            <ul className="mb-3 flex flex-wrap justify-center gap-x-6 gap-y-2">
              {FOOTER_LINKS.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="text-foreground/70 transition hover:text-reply">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          Groove Shelf — a showcase store. Nothing here is for sale.
        </footer>
      </body>
    </html>
  );
}
