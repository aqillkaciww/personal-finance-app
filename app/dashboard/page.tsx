import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { LogoutButton } from "@/components/logout-button";

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const zero = BigInt(0);

async function DashboardContent() {
  const user = await requireUser();

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const start = new Date(`${today.slice(0, 7)}-01`);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);

  const [wallets, allTime, thisMonth] = await Promise.all([
    prisma.wallet.aggregate({ where: { userId: user.id }, _sum: { initialBalance: true } }),
    prisma.transaction.groupBy({ by: ["type"], where: { userId: user.id }, _sum: { amount: true } }),
    prisma.transaction.groupBy({
      by: ["type"],
      where: { userId: user.id, date: { gte: start, lt: end } },
      _sum: { amount: true },
    }),
  ]);

  const sum = (rows: typeof allTime, type: string) =>
    rows.find((r) => r.type === type)?._sum.amount ?? zero;

  const total = (wallets._sum.initialBalance ?? zero) + sum(allTime, "INCOME") - sum(allTime, "EXPENSE");

  const cards = [
    { title: "Total saldo", value: total },
    { title: "Pemasukan bulan ini", value: sum(thisMonth, "INCOME") },
    { title: "Pengeluaran bulan ini", value: sum(thisMonth, "EXPENSE") },
  ];

  return (
    <>
      <h1 className="text-2xl font-bold">Halo, {user.name}</h1>
      {cards.map((c) => (
        <div key={c.title} className="rounded border p-4">
          <p className="text-sm text-gray-500">{c.title}</p>
          <p className="text-2xl font-bold">{rupiah.format(c.value)}</p>
        </div>
      ))}
      <LogoutButton />
    </>
  );
}

export default function DashboardPage() {
  return (
    <main className="mx-auto max-w-lg space-y-4 p-4">
      <Suspense fallback={<p>Memuat...</p>}>
        <DashboardContent />
      </Suspense>
    </main>
  );
}