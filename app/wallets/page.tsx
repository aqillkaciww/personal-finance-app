import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { createWallet, deleteWallet } from "./actions";
import { Field } from "@/components/field";

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

async function WalletList() {
    const user = await requireUser();
    const wallets = await prisma.wallet.findMany({
        where: { userId: user.id },
        orderBy: { name: "asc" },
    });

    if (wallets.length === 0) return <p>Belum ada dompet.</p>;

    return (
        <ul className="space-y-2">
            {wallets.map((w) => (
                <li key={w.id} className="flex items-center justify-between rounded border p-3">
                    <span>{w.name} ({w.type}): saldo awal {rupiah.format(w.initialBalance)}</span>
                    <div className="flex gap-3">
                        <Link href={`/wallets/${w.id}/edit`} className="text-blue-500">Edit</Link>
                        <form action={deleteWallet.bind(null, w.id)}>
                            <button className="text-red-500">Hapus</button>
                        </form>
                    </div>
                </li>
            ))}
        </ul>
    );
}

export default function WalletsPage() {
    const input = "w-full rounded border p-2";

    return (
        <main className="mx-auto max-w-lg space-y-6 p-4">
            <h1 className="text-2xl font-bold">Dompet</h1>

            <form action={createWallet} className="space-y-4">
                <Field label="Nama dompet" hint="Contoh: Cash, BCA, DANA">
                    <input name="name" required className={input} />
                </Field>

                <Field label="Jenis" hint="Tempat uang ini disimpan">
                    <select name="type" className={input}>
                        <option>Tunai</option>
                        <option>Bank</option>
                        <option>E-Wallet</option>
                    </select>
                </Field>

                <Field label="Saldo awal" hint="Jumlah uang saat ini, tanpa titik. Contoh: 500000">
                    <input name="balance" type="number" min="0" step="1" className={input} />
                </Field>

                <button className="rounded bg-blue-600 px-4 py-2 text-white">Tambah</button>
            </form>

            <Suspense fallback={<p>Memuat...</p>}>
                <WalletList />
            </Suspense>
        </main>
    );
}