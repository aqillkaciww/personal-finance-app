"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { LogoutButton } from "@/components/logout-button";

type TransactionType = "INCOME" | "EXPENSE" | "TRANSFER";

type DashboardTransaction = {
  id: string;
  type: TransactionType;
  amount: string;
  date: string;
  category: string;
  wallet: string;
  note: string | null;
};

type DashboardViewProps = {
  name: string;
  walletCount: number;
  month: string;
  balance: string;
  income: string;
  expense: string;
  transactions: DashboardTransaction[];
};

const currency = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const filters: { label: string; value: "ALL" | TransactionType }[] = [
  { label: "Semua", value: "ALL" },
  { label: "Pemasukan", value: "INCOME" },
  { label: "Pengeluaran", value: "EXPENSE" },
  { label: "Transfer", value: "TRANSFER" },
];

export function DashboardView({
  name,
  walletCount,
  month,
  balance,
  income,
  expense,
  transactions,
}: DashboardViewProps) {
  const [balanceHidden, setBalanceHidden] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState<(typeof filters)[number]["value"]>("ALL");
  const [query, setQuery] = useState("");

  const visibleTransactions = useMemo(() => {
    const search = query.trim().toLocaleLowerCase("id-ID");

    return transactions.filter((transaction) => {
      const matchesFilter = filter === "ALL" || transaction.type === filter;
      const matchesSearch =
        search.length === 0 ||
        [transaction.category, transaction.wallet, transaction.note ?? ""].some((value) =>
          value.toLocaleLowerCase("id-ID").includes(search),
        );

      return matchesFilter && matchesSearch;
    });
  }, [filter, query, transactions]);

  const incomeAmount = BigInt(income);
  const expenseAmount = BigInt(expense);
  const expensePercent =
    incomeAmount > BigInt(0) ? Number((expenseAmount * BigInt(100)) / incomeAmount) : 0;
  const progress = Math.min(expensePercent, 100);
  const firstName = name.trim().split(/\s+/)[0] || name;
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toLocaleUpperCase("id-ID");

  return (
    <main className="mx-auto min-h-screen w-full max-w-[390px] bg-[#0f0f11] px-5 pb-32 text-[#f4f4f6]">
      <header className="flex items-center justify-between gap-3 pb-5 pt-5">
        <div className="flex min-w-0 items-center gap-3">
          <div
            aria-hidden="true"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#2b2b31] text-sm font-semibold text-[#f4f4f6]"
          >
            {initials}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-semibold leading-tight">Halo, {firstName}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#a0a0a8]">
              <svg aria-hidden="true" className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="4" y="5" width="16" height="14" rx="2" />
                <path d="M8 9h8M8 13h4" />
              </svg>
              {walletCount} Dompet · {month}
            </p>
          </div>
        </div>
        <LogoutButton />
      </header>

      <div className="flex flex-col gap-5">
        <section
          aria-labelledby="balance-heading"
          className="rounded-[26px] border border-[#2e2e34]/70 bg-[#1f1f24] p-5"
        >
          <p id="balance-heading" className="text-xs text-[#a0a0a8]">
            Total Saldo
          </p>
          <div className="mt-1 flex items-center gap-2">
            <p className="min-w-0 truncate text-[30px] font-semibold leading-9 tracking-tight tabular-nums">
              {balanceHidden ? "Rp •••••••" : currency.format(BigInt(balance))}
            </p>
            <button
              type="button"
              aria-label={balanceHidden ? "Tampilkan saldo" : "Sembunyikan saldo"}
              aria-pressed={balanceHidden}
              onClick={() => setBalanceHidden((hidden) => !hidden)}
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#a0a0a8] transition hover:bg-white/5 hover:text-[#f4f4f6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
            >
              {balanceHidden ? (
                <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                  <path d="M9.9 5.2A10.7 10.7 0 0112 5c5.5 0 9 7 9 7a15 15 0 01-3 3.8M6.2 6.2C3.9 7.7 3 12 3 12s3.5 7 9 7a9.9 9.9 0 004.1-.9" />
                </svg>
              ) : (
                <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7z" />
                  <circle cx="12" cy="12" r="2.5" />
                </svg>
              )}
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <Link
              href="/transactions"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#2b2b31] px-3 text-xs font-medium transition hover:bg-[#34343b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
            >
              <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10" />
                <path d="M15 3h6v6M10 14L21 3M7 8h5M7 12h3" />
              </svg>
              Catat Transaksi
            </Link>
            <Link
              href="/transactions"
              className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#2b2b31] px-3 text-xs font-medium transition hover:bg-[#34343b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
            >
              <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M7 7h12l-3-3M17 17H5l3 3M19 7l-4 4M5 17l4-4" />
              </svg>
              Transfer
            </Link>
          </div>
        </section>

        <section aria-label="Pencarian dan filter transaksi">
          <div className="flex min-h-11 items-center gap-3 rounded-full border border-[#2e2e34] bg-[#0f0f11] pl-4 pr-1">
            <svg aria-hidden="true" className="size-5 shrink-0 text-[#a0a0a8]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="10.8" cy="10.8" r="6.3" />
              <path d="m16 16 4 4" />
            </svg>
            <input
              type="search"
              aria-label="Cari transaksi terbaru"
              placeholder="Cari transaksi..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-[#f4f4f6] placeholder:text-[#777780] focus:outline-none focus:ring-0"
            />
            <button
              type="button"
              aria-label={filterOpen ? "Tutup filter transaksi" : "Buka filter transaksi"}
              aria-expanded={filterOpen}
              onClick={() => setFilterOpen((open) => !open)}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f4f4f6] text-[#121214] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
            >
              <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M4 7h10M18 7h2M4 17h2m4 0h10M14 4v6M8 14v6" />
                <circle cx="16" cy="7" r="2" />
                <circle cx="8" cy="17" r="2" />
              </svg>
            </button>
          </div>
          {filterOpen && (
            <div className="flex flex-wrap gap-2 pt-3">
              {filters.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={filter === option.value}
                  onClick={() => setFilter(option.value)}
                  className={`rounded-full px-3 py-1.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] ${
                    filter === option.value
                      ? "bg-[#f4f4f6] text-[#121214]"
                      : "bg-[#1a1a1e] text-[#a0a0a8] hover:bg-[#232328]"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="monthly-summary-heading">
          <div className="flex items-center justify-between gap-3">
            <h2 id="monthly-summary-heading" className="text-base font-semibold">
              Ringkasan Bulan Ini
            </h2>
            <span className="text-xs text-[#a0a0a8]">{month}</span>
          </div>
          <article className="rounded-[26px] bg-[#1a1a1e] p-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="min-w-0">
                <p className="text-xs text-[#a0a0a8]">Pemasukan</p>
                <p className="mt-1 truncate text-sm font-semibold tabular-nums text-[#62df7d]">
                  {currency.format(incomeAmount)}
                </p>
              </div>
              <div className="min-w-0 text-right">
                <p className="text-xs text-[#a0a0a8]">Pengeluaran</p>
                <p className="mt-1 truncate text-sm font-semibold tabular-nums">
                  {currency.format(expenseAmount)}
                </p>
              </div>
            </div>
            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                <span className="text-[#a0a0a8]">Pengeluaran dari pemasukan</span>
                <span className="shrink-0 text-[#f4f4f6]">
                  {incomeAmount > BigInt(0)
                    ? expensePercent > 100
                      ? "Melebihi pemasukan"
                      : `${expensePercent}% terpakai`
                    : expenseAmount > BigInt(0)
                      ? "Belum ada pemasukan"
                      : "Belum ada aktivitas"}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label="Persentase pemasukan yang digunakan untuk pengeluaran"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
                className="h-2 overflow-hidden rounded-full bg-[#34343b]"
              >
                <div
                  className={`h-full rounded-full transition-[width] ${
                    expensePercent > 100 ? "bg-[#ffb4ab]" : "bg-[#b4c5ff]"
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="mt-3 flex justify-between text-xs text-[#a0a0a8]">
                <span>Rp 0</span>
                <span className="font-medium text-[#f4f4f6]">
                  {incomeAmount > BigInt(0) ? `Dari ${currency.format(incomeAmount)}` : "Total pemasukan Rp 0"}
                </span>
              </div>
            </div>
          </article>
        </section>

        <section className="flex flex-col gap-3" aria-labelledby="recent-transactions-heading">
          <div className="flex items-center justify-between gap-3">
            <h2 id="recent-transactions-heading" className="text-base font-semibold">
              Transaksi Terbaru
            </h2>
            <Link
              href="/transactions"
              className="shrink-0 text-xs text-[#a0a0a8] transition hover:text-[#f4f4f6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
            >
              Lihat semua
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            {visibleTransactions.length > 0 ? (
              visibleTransactions.map((transaction) => {
                const amount = BigInt(transaction.amount);
                const amountLabel =
                  transaction.type === "EXPENSE"
                    ? currency.format(-amount)
                    : transaction.type === "INCOME"
                      ? `+${currency.format(amount)}`
                      : currency.format(amount);
                const status =
                  transaction.type === "INCOME"
                    ? "Dana masuk"
                    : transaction.type === "TRANSFER"
                      ? "Transfer"
                      : "Tercatat";
                const statusClass =
                  transaction.type === "INCOME"
                    ? "bg-[#1e2a4a] text-[#cdd7ff]"
                    : transaction.type === "TRANSFER"
                      ? "bg-[#2b2b31] text-[#a0a0a8]"
                      : "bg-[#122e1a] text-[#9bf6ac]";

                return (
                  <Link
                    key={transaction.id}
                    href={`/transactions/${transaction.id}/edit`}
                    className="grid grid-cols-2 gap-x-3 gap-y-3 rounded-[24px] bg-[#1a1a1e] p-4 transition hover:bg-[#232328] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
                  >
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="text-xs text-[#a0a0a8]">Kategori</span>
                      <span className="truncate text-sm font-semibold">{transaction.category}</span>
                    </div>
                    <div className="flex min-w-0 flex-col items-end gap-1 text-right">
                      <span className="text-xs text-[#a0a0a8]">Nominal</span>
                      <span
                        className={`truncate text-sm font-semibold tabular-nums ${
                          transaction.type === "INCOME" ? "text-[#62df7d]" : ""
                        }`}
                      >
                        {amountLabel}
                      </span>
                    </div>
                    <div className="flex flex-col items-start gap-1">
                      <span className="text-xs text-[#a0a0a8]">Status</span>
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-medium ${statusClass}`}>
                        <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
                        {status}
                      </span>
                    </div>
                    <div className="flex min-w-0 flex-col items-end gap-1 text-right">
                      <span className="text-xs text-[#a0a0a8]">Dompet · Tanggal</span>
                      <span className="max-w-full truncate text-xs text-[#f4f4f6]">
                        {transaction.wallet} · {dateFormat.format(new Date(transaction.date))}
                      </span>
                    </div>
                  </Link>
                );
              })
            ) : (
              <div className="rounded-[24px] bg-[#1a1a1e] p-5 text-sm text-[#a0a0a8]">
                {transactions.length === 0
                  ? "Belum ada transaksi. Catat transaksi pertamamu untuk melihat ringkasannya di sini."
                  : "Tidak ada transaksi yang cocok dengan pencarian atau filter ini."}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
