"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menu = [
  { href: "/dashboard", label: "Dashboard", icon: "home" },
  { href: "/transactions", label: "Transaksi", icon: "transactions" },
  { href: "/wallets", label: "Dompet", icon: "wallets" },
  { href: "/categories", label: "Kategori", icon: "categories" },
] as const;

function NavigationIcon({ icon }: { icon: (typeof menu)[number]["icon"] }) {
  const paths = {
    home: <path d="m3 10 9-7 9 7v10a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z" />,
    transactions: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h4" />
      </>
    ),
    wallets: (
      <>
        <rect x="3" y="5" width="18" height="15" rx="2" />
        <path d="M3 9h18M16 14h2" />
      </>
    ),
    categories: (
      <>
        <path d="m12 4 3.5 6h-7z" />
        <rect x="4.5" y="13.5" width="5.5" height="5.5" rx="1" />
        <circle cx="16.8" cy="16.2" r="2.8" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="size-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      {paths[icon]}
    </svg>
  );
}

export function Nav() {
  const pathname = usePathname();

  if (
    pathname === "/dashboard" ||
    pathname === "/transactions" ||
    pathname === "/wallets" ||
    pathname === "/categories"
  ) {
    return <DashboardDock activePath={pathname} />;
  }

  if (
    pathname === "/transactions/new" ||
    /^\/transactions\/[^/]+\/edit$/.test(pathname) ||
    /^\/wallets\/[^/]+\/edit$/.test(pathname)
  ) {
    return null;
  }

  return (
    <nav aria-label="Navigasi utama" className="mx-auto flex max-w-lg justify-between border-b p-4">
      {menu.map((item) => (
        <Link key={item.href} href={item.href}>
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

export function DashboardDock({ activePath = "/dashboard" }: { activePath?: string }) {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-4 left-1/2 z-30 flex w-[calc(100%-32px)] max-w-[358px] -translate-x-1/2 items-center justify-between gap-1 rounded-full border border-white/[0.08] bg-[#141417]/95 p-1.5 shadow-lg backdrop-blur"
    >
      {menu.map((item) => {
        const active = item.href === activePath;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            aria-label={active ? undefined : item.label}
            className={`inline-flex min-w-0 items-center justify-center gap-1.5 rounded-full py-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] ${
              active
                ? "bg-[#f4f4f6] px-4 text-[#121214]"
                : "px-3 text-[#a0a0a8] hover:bg-[#1a1a1e] hover:text-[#f4f4f6]"
            }`}
          >
            <NavigationIcon icon={item.icon} />
            <span className={active ? "text-xs font-medium" : "sr-only"}>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
