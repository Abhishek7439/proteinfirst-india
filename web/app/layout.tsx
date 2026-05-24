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
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 shadow-lg backdrop-blur-md overflow-hidden group-hover:border-saffron-500/50 transition-all duration-300">
              {/* Dynamic glow effect */}
              <div className="absolute inset-0 bg-saffron-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-md"></div>
              
              {/* Protein Molecule SVG Logo */}
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="transform group-hover:scale-110 transition-transform duration-300">
                {/* Amino acid peptide chain connecting lines */}
                <path d="M12 4.5L6.5 10L9.5 17.5H15.5L18.5 9.5L12 4.5Z" stroke="url(#saffron-grad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M6.5 10L12 13.5L18.5 9.5" stroke="url(#saffron-grad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M12 13.5V18.5" stroke="url(#saffron-grad)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                
                {/* Protein nodes */}
                <circle cx="12" cy="4.5" r="2.5" fill="url(#saffron-grad)" />
                <circle cx="6.5" cy="10" r="2.5" fill="url(#saffron-grad)" />
                <circle cx="18.5" cy="9.5" r="2.5" fill="url(#saffron-grad)" />
                <circle cx="9.5" cy="17.5" r="2.5" fill="url(#saffron-grad)" />
                <circle cx="15.5" cy="17.5" r="2.5" fill="url(#saffron-grad)" />
                
                {/* Center node */}
                <circle cx="12" cy="13.5" r="2.5" fill="#0F172A" stroke="url(#saffron-grad)" strokeWidth="1.5" />
                
                <defs>
                  <linearGradient id="saffron-grad" x1="4" y1="4" x2="20" y2="20" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#F97316" />
                    <stop offset="1" stopColor="#FDBA74" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span className="font-nunito text-xl font-black tracking-tight text-white hidden sm:block">
              Protein<span className="text-transparent bg-clip-text bg-gradient-to-r from-saffron-400 to-orange-300">First</span>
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
