import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { deleteTransaction } from "./actions";
import { TransactionForm } from "./transaction-form";
import Link from "next/link";

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

async function Content() {
    const user = await requireUser();
    const where = { userId: user.id };

    const [wallets, categories, transactions] = await Promise.all([
        prisma.wallet.findMany({ where, select: { id: true, name: true } }),
        prisma.category.findMany({ where, select: { id: true, name: true, type: true } }),
        prisma.transaction.findMany({
            where,
            include: { wallet: true, toWallet: true, category: true },
            orderBy: [{ date: "desc" }, { createdAt: "desc" }],
            take: 50,
        }),
    ]);

    const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

    return (
        <>
            <TransactionForm today={today} wallets={wallets} categories={categories} />

            <ul className="space-y-2">
                {transactions.map((t) => (
                    <li key={t.id} className="flex justify-between gap-3 rounded border p-3">
                        <div>
                            <p>{t.type === "TRANSFER" ? `${t.wallet.name} → ${t.toWallet?.name}` : `${t.category?.name} (${t.wallet.name})`}</p>
                            <p className="text-sm text-gray-500">{t.date.toLocaleDateString("id-ID", { timeZone: "UTC" })} {t.note}</p>
                        </div>
                        <div className="text-right">
                            <p className={t.type === "INCOME" ? "text-green-600" : t.type === "EXPENSE" ? "text-red-500" : ""}>
                                {rupiah.format(t.amount)}
                            </p>
                            <div className="flex justify-end gap-3">
                                <Link href={`/transactions/${t.id}/edit`} className="text-sm text-blue-500">Edit</Link>
                                <form action={deleteTransaction.bind(null, t.id)}>
                                    <button className="text-sm text-red-500">Hapus</button>
                                </form>
                            </div>
                        </div>
                    </li>
                ))}
            </ul>
        </>
    );
}

export default function TransactionsPage() {
    return (
        <main className="mx-auto max-w-lg space-y-6 p-4">
            <h1 className="text-2xl font-bold">Transaksi</h1>
            <Suspense fallback={<p>Memuat...</p>}>
                <Content />
            </Suspense>
        </main>
    );
}