import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { getWalletsWithBalance } from "@/lib/wallets";
import { TransactionForm } from "../transaction-form";

async function Content() {
  const user = await requireUser();
  const [wallets, categories] = await Promise.all([
    getWalletsWithBalance(user.id),
    prisma.category.findMany({
      where: { userId: user.id },
      select: { id: true, name: true, type: true, icon: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

  return <TransactionForm today={today} wallets={wallets} categories={categories} />;
}

export default function NewTransactionPage() {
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
        <h1 className="text-base font-semibold">Catat Transaksi</h1>
        <div aria-hidden="true" className="size-10 shrink-0" />
      </header>
      <Suspense fallback={<p className="text-xs text-[#a0a0a8]">Memuat...</p>}>
        <Content />
      </Suspense>
    </main>
  );
}
