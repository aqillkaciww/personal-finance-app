import { Suspense } from "react";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { updateWallet } from "../../actions";

async function EditForm({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const wallet = await prisma.wallet.findFirst({ where: { id, userId: user.id } });
  if (!wallet) notFound();

  const input = "w-full rounded border p-2";

  return (
    <form action={updateWallet.bind(null, wallet.id)} className="space-y-2">
      <input name="name" defaultValue={wallet.name} required className={input} />
      <select name="type" defaultValue={wallet.type} className={input}>
        <option>Tunai</option>
        <option>Bank</option>
        <option>E-Wallet</option>
      </select>
      <input name="balance" type="number" min="0" step="1" defaultValue={String(wallet.initialBalance)} className={input} />
      <button className="rounded bg-blue-600 px-4 py-2 text-white">Simpan</button>
    </form>
  );
}

export default function EditWalletPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto max-w-lg space-y-6 p-8">
      <h1 className="text-2xl font-bold">Edit Dompet</h1>
      <Suspense fallback={<p>Memuat...</p>}>
        <EditForm params={params} />
      </Suspense>
    </main>
  );
}