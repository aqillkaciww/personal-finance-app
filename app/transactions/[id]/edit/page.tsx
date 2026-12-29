import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { updateTransaction } from "../../actions";
import { TransactionForm } from "../../transaction-form";


async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const where = { userId: user.id };

  const [t, wallets, categories] = await Promise.all([
    prisma.transaction.findFirst({ where: { id, userId: user.id } }),
    prisma.wallet.findMany({ where, select: { id: true, name: true } }),
    prisma.category.findMany({ where, select: { id: true, name: true, type: true } }),
  ]);
  if (!t) notFound();

  const date = t.date.toISOString().slice(0, 10);

  return (
    <TransactionForm
      today={date}
      wallets={wallets}
      categories={categories}
      action={updateTransaction.bind(null, t.id)}
      initial={{
        type: t.type,
        amount: String(t.amount),
        walletId: t.walletId,
        toWalletId: t.toWalletId ?? "",
        categoryId: t.categoryId ?? "",
        date,
        note: t.note ?? "",
      }}
    />
  );
}

export default function EditTransactionPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-lg space-y-6 p-4">
      <h1 className="text-2xl font-bold">Edit Transaksi</h1>
      <Suspense fallback={<p>Memuat...</p>}>
        <Content params={params} />
      </Suspense>
    </main>
  );
}