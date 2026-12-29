import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getWalletsWithBalance } from "@/lib/wallets";
import { deleteTransaction, updateTransaction } from "../../actions";
import { TransactionForm } from "../../transaction-form";

async function Content({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();

  const [t, wallets, categories] = await Promise.all([
    prisma.transaction.findFirst({ where: { id, userId: user.id } }),
    getWalletsWithBalance(user.id),
    prisma.category.findMany({
      where: { userId: user.id },
      select: { id: true, name: true, type: true, icon: true },
      orderBy: { name: "asc" },
    }),
  ]);
  if (!t) notFound();

  const date = t.date.toISOString().slice(0, 10);

  return (
    <div className="space-y-3">
      <TransactionForm
        today={date}
        wallets={wallets}
        categories={categories}
        action={updateTransaction.bind(null, t.id)}
        submitLabel="Simpan Perubahan"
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
      <form action={deleteTransaction.bind(null, t.id)}>
        <button className="min-h-12 w-full rounded-full border border-[#ffb4ab]/30 bg-transparent px-5 text-xs font-medium text-[#ffb4ab] transition hover:bg-[#ffb4ab]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb4ab]">
          Hapus Transaksi
        </button>
      </form>
    </div>
  );
}

export default function EditTransactionPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-[390px] bg-[#0f0f11] px-5 pb-10 pt-5 text-[#f4f4f6]">
      <header className="mb-5 flex items-center justify-between gap-3">
        <Link
          href="/transactions"
          aria-label="Kembali"
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1a1a1e] text-[#f4f4f6] transition hover:bg-[#232328] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
        >
          <svg
            aria-hidden="true"
            className="size-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
          >
            <path d="M19 12H5M12 19l-7-7 7-7" />
          </svg>
        </Link>
        <h1 className="text-base font-semibold">Edit Transaksi</h1>
        <div aria-hidden="true" className="size-10 shrink-0" />
      </header>
      <Suspense fallback={<p className="text-xs text-[#a0a0a8]">Memuat...</p>}>
        <Content params={params} />
      </Suspense>
    </main>
  );
}
