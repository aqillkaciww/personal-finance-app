import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { WalletsView } from "@/components/wallets-view";

const zero = BigInt(0);

async function WalletsContent() {
  const user = await requireUser();
  const where = { userId: user.id };
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const monthLabel = new Date().toLocaleDateString("id-ID", {
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  });

  const [wallets, byWallet, incomingTransfers] = await Promise.all([
    prisma.wallet.findMany({
      where,
      select: {
        id: true,
        name: true,
        type: true,
        initialBalance: true,
        _count: { select: { outgoing: true, incoming: true } },
      },
      orderBy: { name: "asc" },
    }),
    prisma.transaction.groupBy({
      by: ["walletId", "type"],
      where,
      _sum: { amount: true },
    }),
    prisma.transaction.groupBy({
      by: ["toWalletId"],
      where: { ...where, type: "TRANSFER", toWalletId: { not: null } },
      _sum: { amount: true },
    }),
  ]);

  const items = wallets.map((wallet) => {
    let balance = wallet.initialBalance;

    for (const row of byWallet) {
      if (row.walletId !== wallet.id) continue;
      const sum = row._sum.amount ?? zero;
      if (row.type === "INCOME") balance += sum;
      else balance -= sum;
    }

    for (const row of incomingTransfers) {
      if (row.toWalletId !== wallet.id) continue;
      balance += row._sum.amount ?? zero;
    }

    return {
      id: wallet.id,
      name: wallet.name,
      type: wallet.type,
      initialBalance: wallet.initialBalance.toString(),
      balance: balance.toString(),
      txCount: wallet._count.outgoing + wallet._count.incoming,
    };
  });

  const totalBalance = items.reduce((sum, item) => sum + BigInt(item.balance), zero);

  return (
    <WalletsView
      monthLabel={monthLabel}
      today={today}
      totalBalance={totalBalance.toString()}
      wallets={items}
    />
  );
}

export default function WalletsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-screen w-full max-w-[390px] bg-[#0f0f11] px-5 py-8 text-[#a0a0a8]">
          Memuat dompet...
        </main>
      }
    >
      <WalletsContent />
    </Suspense>
  );
}
