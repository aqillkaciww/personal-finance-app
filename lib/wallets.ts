import { prisma } from "@/lib/prisma";

const zero = BigInt(0);

export type WalletWithBalance = {
  id: string;
  name: string;
  balance: string;
};

export async function getWalletsWithBalance(userId: string): Promise<WalletWithBalance[]> {
  const where = { userId };

  const [wallets, byWallet, incomingTransfers] = await Promise.all([
    prisma.wallet.findMany({
      where,
      select: { id: true, name: true, initialBalance: true },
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

  return wallets.map((wallet) => {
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
      balance: balance.toString(),
    };
  });
}
