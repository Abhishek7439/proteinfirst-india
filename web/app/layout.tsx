import type { Metadata } from "next";
import { Inter, Nunito } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const nunito = Nunito({
  subsets: ["latin"],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ProteinFirst India",
  description:
    "Indians are protein deficient. You don't have to be. Track your daily protein intake with 100+ Indian foods database.",
  keywords: [
    "protein tracker",
    "Indian food",
    "nutrition",
    "health",
    "protein deficiency",
    "India",
  ],
};

function Navbar() {
  const links = [
    { href: "/", label: "Home" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/foods", label: "Foods" },
    { href: "/analytics", label: "Analytics" },
    { href: "/family", label: "Family" },
    { href: "/settings", label: "Settings" },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-navy/80 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl gradient-saffron shadow-lg shadow-saffron-500/20 transition-transform duration-200 group-hover:scale-110">
              <span className="text-lg font-bold text-white">P</span>
            </div>
            <span className="font-nunito text-lg font-bold text-white hidden sm:block">
              Protein<span className="text-saffron-400">First</span>
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="nav-link">
                {link.label}
              </Link>
            ))}
          </div>

          {/* Mobile menu button */}
          <div className="flex md:hidden items-center gap-2">
            {links.slice(1).map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-xs text-navy-400 hover:text-white transition-colors px-2 py-1"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${nunito.variable} min-h-screen bg-navy text-white`}
      >
        <Navbar />
        <main className="pt-16">{children}</main>
      </body>
    </html>
  );
}
