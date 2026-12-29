import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { updateWallet } from "../../actions";

async function EditForm({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireUser();
  const wallet = await prisma.wallet.findFirst({ where: { id, userId: user.id } });
  if (!wallet) notFound();

  return (
    <form
      action={updateWallet.bind(null, wallet.id)}
      className="space-y-4 rounded-[26px] border border-[#2e2e34]/70 bg-[#1a1a1e] p-5"
    >
      <div className="space-y-1.5">
        <label htmlFor="wallet-name" className="block text-xs text-[#a0a0a8]">
          Nama Dompet
        </label>
        <input
          id="wallet-name"
          name="name"
          defaultValue={wallet.name}
          required
          className="w-full rounded-xl border border-[#2e2e34] bg-[#141417] px-3.5 py-3 text-xs text-[#f4f4f6] focus:border-[#b4c5ff] focus:outline-none"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="wallet-type" className="block text-xs text-[#a0a0a8]">
          Jenis Dompet
        </label>
        <select
          id="wallet-type"
          name="type"
          defaultValue={wallet.type}
          className="w-full rounded-xl border border-[#2e2e34] bg-[#141417] px-3.5 py-3 text-xs text-[#f4f4f6] focus:border-[#b4c5ff] focus:outline-none"
        >
          <option className="bg-[#141417]">Bank</option>
          <option className="bg-[#141417]">E-Wallet</option>
          <option className="bg-[#141417]">Tunai</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="wallet-balance" className="block text-xs text-[#a0a0a8]">
          Saldo Awal
        </label>
        <input
          id="wallet-balance"
          name="balance"
          type="number"
          min="0"
          step="1"
          defaultValue={String(wallet.initialBalance)}
          className="w-full rounded-xl border border-[#2e2e34] bg-[#141417] px-3.5 py-3 text-xs tabular-nums text-[#f4f4f6] focus:border-[#b4c5ff] focus:outline-none"
        />
      </div>

      <button className="min-h-12 w-full rounded-full bg-[#f4f4f6] px-5 text-xs font-semibold text-[#121214] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]">
        Simpan Perubahan
      </button>
    </form>
  );
}

export default function EditWalletPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto min-h-screen w-full max-w-[390px] bg-[#0f0f11] px-5 pb-10 pt-5 text-[#f4f4f6]">
      <header className="mb-5 flex items-center justify-between gap-3">
        <Link
          href="/wallets"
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
        <h1 className="text-base font-semibold">Edit Dompet</h1>
        <div aria-hidden="true" className="size-10 shrink-0" />
      </header>
      <Suspense fallback={<p className="text-xs text-[#a0a0a8]">Memuat...</p>}>
        <EditForm params={params} />
      </Suspense>
    </main>
  );
}
