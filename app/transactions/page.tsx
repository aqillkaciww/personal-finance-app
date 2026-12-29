import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { TransactionsView } from "@/components/transactions-view";

const zero = BigInt(0);

async function TransactionsContent() {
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
  const [thisMonth, monthCount, transactions] = await Promise.all([
    prisma.transaction.groupBy({
      by: ["type"],
      where: { ...where, date: { gte: start, lt: end } },
      _sum: { amount: true },
    }),
    prisma.transaction.count({
      where: { ...where, date: { gte: start, lt: end } },
    }),
    prisma.transaction.findMany({
      where,
      include: { wallet: true, toWallet: true, category: true },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      take: 50,
    }),
  ]);

  const sum = (type: string) =>
    thisMonth.find((row) => row.type === type)?._sum.amount ?? zero;

  return (
    <TransactionsView
      month={month}
      monthCount={monthCount}
      income={sum("INCOME").toString()}
      expense={sum("EXPENSE").toString()}
      transactions={transactions.map((transaction) => ({
        id: transaction.id,
        type: transaction.type,
        amount: transaction.amount.toString(),
        date: transaction.date.toISOString(),
        category:
          transaction.category?.name ??
          (transaction.type === "TRANSFER" ? "Transfer" : "Tanpa kategori"),
        wallet:
          transaction.type === "TRANSFER"
            ? `${transaction.wallet.name} → ${transaction.toWallet?.name ?? "Dompet lain"}`
            : transaction.wallet.name,
        note: transaction.note,
      }))}
    />
  );
}

export default function TransactionsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-screen w-full max-w-[390px] bg-[#0f0f11] px-5 py-8 text-[#a0a0a8]">
          Memuat transaksi...
        </main>
      }
    >
      <TransactionsContent />
    </Suspense>
  );
}
