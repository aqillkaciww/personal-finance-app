import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { DashboardView } from "@/components/dashboard-view";

const zero = BigInt(0);

async function DashboardContent() {
  const user = await requireUser();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const start = new Date(`${today.slice(0, 7)}-01`);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);
  const month = new Date().toLocaleDateString("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });

  const where = { userId: user.id };
  const [wallets, allTime, thisMonth, transactions] = await Promise.all([
    prisma.wallet.findMany({ where, select: { initialBalance: true } }),
    prisma.transaction.groupBy({
      by: ["type"],
      where,
      _sum: { amount: true },
    }),
    prisma.transaction.groupBy({
      by: ["type"],
      where: { ...where, date: { gte: start, lt: end } },
      _sum: { amount: true },
    }),
    prisma.transaction.findMany({
      where,
      include: { wallet: true, toWallet: true, category: true },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: 8,
    }),
  ]);

  const sum = (rows: typeof allTime, type: string) =>
    rows.find((row) => row.type === type)?._sum.amount ?? zero;
  const initialBalance = wallets.reduce((total, wallet) => total + wallet.initialBalance, zero);
  const balance = initialBalance + sum(allTime, "INCOME") - sum(allTime, "EXPENSE");

  return (
    <DashboardView
      name={user.name}
      walletCount={wallets.length}
      month={month}
      balance={balance.toString()}
      income={sum(thisMonth, "INCOME").toString()}
      expense={sum(thisMonth, "EXPENSE").toString()}
      transactions={transactions.map((transaction) => ({
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amount.toString(),
        date: transaction.date.toISOString(),
        category: transaction.category?.name ?? (transaction.type === "TRANSFER" ? "Transfer" : "Tanpa kategori"),
        wallet:
          transaction.type === "TRANSFER"
            ? `${transaction.wallet.name} → ${transaction.toWallet?.name ?? "Dompet lain"}`
            : transaction.wallet.name,
        note: transaction.note,
      }))}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-screen w-full max-w-[390px] bg-[#0f0f11] px-5 py-8 text-[#a0a0a8]">
          Memuat dashboard...
        </main>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
