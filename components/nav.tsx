import Link from "next/link";

const menu = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/transactions", label: "Transaksi" },
  { href: "/wallets", label: "Dompet" },
  { href: "/categories", label: "Kategori" },
];

export function Nav() {
  return (
    <nav className="mx-auto flex max-w-lg justify-between border-b p-4">
      {menu.map((m) => (
        <Link key={m.href} href={m.href}>{m.label}</Link>
      ))}
    </nav>
  );
}