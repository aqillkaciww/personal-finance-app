"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CategoryIcon } from "@/lib/category-icons";
import { createTransaction } from "./actions";

type WalletOption = {
  id: string;
  name: string;
  balance: string;
};

type CategoryOption = {
  id: string;
  name: string;
  type: string;
  icon?: string | null;
};

type Props = {
  today: string;
  wallets: WalletOption[];
  categories: CategoryOption[];
  action?: (formData: FormData) => Promise<void>;
  submitLabel?: string;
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

const numberFormat = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

const quickAmounts = [
  { label: "Rp 50 rb", value: "50000" },
  { label: "Rp 100 rb", value: "100000" },
  { label: "Rp 250 rb", value: "250000" },
];

function formatDigits(raw: string) {
  if (!raw) return "";
  return numberFormat.format(BigInt(raw));
}

function formatBalance(balance: string) {
  const amount = BigInt(balance);
  if (amount < BigInt(0)) return `-Rp ${numberFormat.format(-amount)}`;
  return `Rp ${numberFormat.format(amount)}`;
}

export function TransactionForm({
  today,
  wallets,
  categories,
  action = createTransaction,
  submitLabel = "Simpan Transaksi",
  initial,
}: Props) {
  const initialType = initial?.type ?? "EXPENSE";
  const showTransferTab = initial?.type === "TRANSFER";

  const [type, setType] = useState(initialType);
  const [rawAmount, setRawAmount] = useState(initial?.amount?.replace(/\D/g, "") ?? "");
  const [categoryId, setCategoryId] = useState(() => {
    if (initial?.categoryId) return initial.categoryId;
    return categories.find((c) => c.type === initialType)?.id ?? "";
  });

  const filteredCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type],
  );

  const handleTypeChange = (nextType: string) => {
    setType(nextType);
    if (nextType !== "TRANSFER") {
      const first = categories.find((c) => c.type === nextType);
      setCategoryId(first?.id ?? "");
    } else {
      setCategoryId("");
    }
  };

  const handleAmountChange = (value: string) => {
    const digits = value.replace(/\D/g, "").replace(/^0+/, "");
    setRawAmount(digits);
  };

  const typeTabs = showTransferTab
    ? [
        { value: "EXPENSE", label: "Pengeluaran" },
        { value: "INCOME", label: "Pemasukan" },
        { value: "TRANSFER", label: "Transfer" },
      ]
    : [
        { value: "EXPENSE", label: "Pengeluaran" },
        { value: "INCOME", label: "Pemasukan" },
      ];

  const hasValidAmount = /^[1-9]\d*$/.test(rawAmount);
  const hasValidTarget =
    type === "TRANSFER" ? wallets.length >= 2 : Boolean(categoryId) && filteredCategories.length > 0;
  const canSubmit = wallets.length > 0 && hasValidAmount && hasValidTarget;

  return (
    <form action={action} className="flex flex-col gap-5">
      <input type="hidden" name="type" value={type} />
      <input type="hidden" name="amount" value={rawAmount} />
      {type !== "TRANSFER" && <input type="hidden" name="categoryId" value={categoryId} />}

      <div
        role="group"
        aria-label="Jenis transaksi"
        className={`grid rounded-full bg-[#1a1a1e] p-1 ${showTransferTab ? "grid-cols-3" : "grid-cols-2"}`}
      >
        {typeTabs.map((tab) => {
          const active = type === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              aria-pressed={active}
              onClick={() => handleTypeChange(tab.value)}
              className={`rounded-full py-2.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] ${
                active
                  ? "bg-[#f4f4f6] text-[#121214]"
                  : "text-[#a0a0a8] hover:text-[#f4f4f6]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <section className="rounded-[26px] border border-[#2e2e34]/70 bg-[#1a1a1e] p-5">
        <label htmlFor="tx-amount" className="block text-xs text-[#a0a0a8]">
          Nominal Transaksi
        </label>
        <div className="mt-2 flex items-baseline gap-2.5 border-b border-[#2e2e34] pb-3">
          <span aria-hidden="true" className="text-2xl font-semibold text-[#a0a0a8]">
            Rp
          </span>
          <input
            id="tx-amount"
            type="text"
            inputMode="numeric"
            placeholder="0"
            value={formatDigits(rawAmount)}
            onChange={(event) => handleAmountChange(event.target.value)}
            required
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-[32px] font-semibold leading-tight tracking-tight tabular-nums text-[#f4f4f6] placeholder:text-[#56565f] focus:outline-none focus:ring-0"
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {quickAmounts.map((chip) => {
            const active = rawAmount === chip.value;

            return (
              <button
                key={chip.value}
                type="button"
                aria-pressed={active}
                onClick={() => setRawAmount(chip.value)}
                className={`rounded-full px-3.5 py-2 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] ${
                  active
                    ? "bg-[#f4f4f6] text-[#121214]"
                    : "bg-[#25252b] text-[#f4f4f6] hover:bg-[#2f2f36]"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </section>

      {type !== "TRANSFER" && (
        <section aria-labelledby="category-heading" className="space-y-3">
          <h2 id="category-heading" className="text-sm font-semibold text-[#f4f4f6]">
            Kategori
          </h2>

          {filteredCategories.length > 0 ? (
            <div role="group" aria-label="Pilih kategori" className="flex flex-wrap gap-2">
              {filteredCategories.map((category) => {
                const active = categoryId === category.id;

                return (
                  <button
                    key={category.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategoryId(category.id)}
                    className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] ${
                      active
                        ? "bg-[#f4f4f6] text-[#121214]"
                        : "border border-[#2e2e34]/70 bg-[#1a1a1e] text-[#f4f4f6] hover:bg-[#232328]"
                    }`}
                  >
                    <CategoryIcon
                      icon={category.icon}
                      name={category.name}
                      type={category.type}
                      className="size-4 shrink-0"
                    />
                    <span>{category.name}</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#2e2e34]/70 bg-[#1a1a1e] p-4 text-xs text-[#a0a0a8]">
              Belum ada kategori {type === "INCOME" ? "pemasukan" : "pengeluaran"}.{" "}
              <Link href="/categories" className="font-medium text-[#f4f4f6] underline">
                Buat kategori
              </Link>
            </div>
          )}
        </section>
      )}

      <section className="space-y-4 rounded-[26px] border border-[#2e2e34]/70 bg-[#1a1a1e] p-5">
        <div className="space-y-1.5">
          <label htmlFor="tx-wallet" className="block text-xs text-[#a0a0a8]">
            {type === "INCOME" ? "Dompet Tujuan" : "Dompet Sumber"}
          </label>
          {wallets.length > 0 ? (
            <div className="relative">
              <select
                id="tx-wallet"
                name="walletId"
                defaultValue={initial?.walletId ?? wallets[0]?.id}
                required
                className="w-full appearance-none rounded-xl border border-[#2e2e34] bg-[#141417] py-3 pl-3.5 pr-10 text-xs text-[#f4f4f6] focus:border-[#b4c5ff] focus:outline-none"
              >
                {wallets.map((wallet) => (
                  <option key={wallet.id} value={wallet.id} className="bg-[#141417] text-[#f4f4f6]">
                    {wallet.name} — {formatBalance(wallet.balance)}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[#a0a0a8]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          ) : (
            <div className="rounded-xl border border-[#2e2e34] bg-[#141417] px-3.5 py-3 text-xs text-[#a0a0a8]">
              Belum ada dompet.{" "}
              <Link href="/wallets" className="font-medium text-[#f4f4f6] underline">
                Tambah dompet
              </Link>
            </div>
          )}
        </div>

        {type === "TRANSFER" && (
          <div className="space-y-1.5">
            <label htmlFor="tx-to-wallet" className="block text-xs text-[#a0a0a8]">
              Dompet Tujuan
            </label>
            <div className="relative">
              <select
                id="tx-to-wallet"
                name="toWalletId"
                defaultValue={initial?.toWalletId ?? ""}
                required
                className="w-full appearance-none rounded-xl border border-[#2e2e34] bg-[#141417] py-3 pl-3.5 pr-10 text-xs text-[#f4f4f6] focus:border-[#b4c5ff] focus:outline-none"
              >
                <option value="" className="bg-[#141417] text-[#a0a0a8]">
                  Pilih dompet tujuan...
                </option>
                {wallets.map((wallet) => (
                  <option key={wallet.id} value={wallet.id} className="bg-[#141417] text-[#f4f4f6]">
                    {wallet.name} — {formatBalance(wallet.balance)}
                  </option>
                ))}
              </select>
              <svg
                aria-hidden="true"
                className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-[#a0a0a8]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="tx-date" className="block text-xs text-[#a0a0a8]">
            Tanggal Transaksi
          </label>
          <input
            id="tx-date"
            name="date"
            type="date"
            defaultValue={initial?.date ?? today}
            required
            className="w-full rounded-xl border border-[#2e2e34] bg-[#141417] px-3.5 py-3 text-xs text-[#f4f4f6] [color-scheme:dark] focus:border-[#b4c5ff] focus:outline-none"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tx-note" className="block text-xs text-[#a0a0a8]">
            Catatan (opsional)
          </label>
          <input
            id="tx-note"
            name="note"
            type="text"
            defaultValue={initial?.note}
            placeholder="Misal: Makan siang bareng tim"
            className="w-full rounded-xl border border-[#2e2e34] bg-[#141417] px-3.5 py-3 text-xs text-[#f4f4f6] placeholder:text-[#6f6f78] focus:border-[#b4c5ff] focus:outline-none"
          />
        </div>
      </section>

      <button
        type="submit"
        disabled={!canSubmit}
        className="min-h-13 w-full rounded-full bg-[#f4f4f6] px-5 text-sm font-semibold text-[#121214] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] disabled:cursor-not-allowed disabled:opacity-45"
      >
        {submitLabel}
      </button>
    </form>
  );
}
