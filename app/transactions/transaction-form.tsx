"use client";

import { useState } from "react";
import { Field } from "@/components/field";
import { createTransaction } from "./actions";

type Props = {
  today: string;
  wallets: { id: string; name: string }[];
  categories: { id: string; name: string; type: string }[];
  action?: (formData: FormData) => Promise<void>;
  initial?: {
    type: string;
    amount: string;
    walletId: string;
    toWalletId: string;
    categoryId: string;
    date: string;
    note: string;
  };
};

export function TransactionForm({ today, wallets, categories, action = createTransaction, initial }: Props) {
  const [type, setType] = useState(initial?.type ?? "EXPENSE");
  const input = "w-full rounded border p-3";

  return (
    <form action={action} onReset={() => setType(initial?.type ?? "EXPENSE")} className="space-y-4">
      <Field label="Jenis" hint="Transfer = pindah uang antar dompetmu">
        <select name="type" value={type} onChange={(e) => setType(e.target.value)} className={input}>
          <option value="EXPENSE">Pengeluaran</option>
          <option value="INCOME">Pemasukan</option>
          <option value="TRANSFER">Transfer</option>
        </select>
      </Field>

      <Field label="Nominal" hint="Tanpa titik. Contoh: 20000">
        <input name="amount" type="number" inputMode="numeric" min="1" step="1" defaultValue={initial?.amount} required className={input} />
      </Field>

      <Field label="Dompet" hint={type === "INCOME" ? "Uang masuk ke dompet ini" : "Uang keluar dari dompet ini"}>
        <select name="walletId" defaultValue={initial?.walletId} required className={input}>
          {wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </Field>

      {type === "TRANSFER" ? (
        <Field label="Dompet tujuan" hint="Harus berbeda dari dompet asal">
          <select name="toWalletId" defaultValue={initial?.toWalletId ?? ""} required className={input}>
            <option value="">Pilih dompet...</option>
            {wallets.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </Field>
      ) : (
        <Field label="Kategori" hint="Belum ada pilihan? Buat dulu di halaman Kategori">
          <select key={type} name="categoryId" defaultValue={initial?.categoryId ?? ""} required className={input}>
            <option value="">Pilih kategori...</option>
            {categories.filter((c) => c.type === type).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </Field>
      )}

      <Field label="Tanggal" hint="Tanggal transaksi terjadi">
        <input name="date" type="date" defaultValue={initial?.date ?? today} required className={input} />
      </Field>

      <Field label="Catatan" hint="Opsional. Contoh: makan siang">
        <input name="note" defaultValue={initial?.note} className={input} />
      </Field>

      <button className="w-full rounded bg-blue-600 p-3 text-white">Simpan</button>
    </form>
  );
}