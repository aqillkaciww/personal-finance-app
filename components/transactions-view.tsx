"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { deleteTransaction } from "@/app/transactions/actions";

type TransactionType = "INCOME" | "EXPENSE" | "TRANSFER";
type FilterValue = "ALL" | "EXPENSE" | "INCOME";

export type TransactionItem = {
  id: string;
  type: TransactionType;
  amount: string;
  date: string;
  category: string;
  wallet: string;
  note: string | null;
};

type TransactionsViewProps = {
  month: string;
  monthCount: number;
  income: string;
  expense: string;
  transactions: TransactionItem[];
};

const numberFormat = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const fullDateFormat = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

const filterOptions: { label: string; value: FilterValue }[] = [
  { label: "Semua", value: "ALL" },
  { label: "Keluar", value: "EXPENSE" },
  { label: "Masuk", value: "INCOME" },
];

function formatRupiah(amount: bigint) {
  const abs = amount < BigInt(0) ? -amount : amount;
  return `Rp ${numberFormat.format(abs)}`;
}

function formatSignedRupiah(amount: bigint) {
  if (amount > BigInt(0)) return `+${formatRupiah(amount)}`;
  if (amount < BigInt(0)) return `-${formatRupiah(amount)}`;
  return "Rp 0";
}

function StatusIcon({ type }: { type: TransactionType }) {
  if (type === "INCOME") {
    return (
      <svg
        aria-hidden="true"
        className="size-3.5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      >
        <path d="M17 7 7 17M17 17H7V7" />
      </svg>
    );
  }

  if (type === "TRANSFER") {
    return (
      <svg
        aria-hidden="true"
        className="size-3.5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      >
        <path d="M7 7h12l-3-3M17 17H5l3 3" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="size-3.5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </svg>
  );
}

export function TransactionsView({
  month,
  monthCount,
  income,
  expense,
  transactions,
}: TransactionsViewProps) {
  const [filter, setFilter] = useState<FilterValue>("ALL");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const toggleExpanded = (id: string) => {
    setExpandedId((current) => (current === id ? null : id));
    setConfirmDeleteId(null);
  };

  const incomeAmount = BigInt(income);
  const expenseAmount = BigInt(expense);
  const netAmount = incomeAmount - expenseAmount;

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

  return (
    <main className="mx-auto min-h-screen w-full max-w-[390px] bg-[#0f0f11] px-5 pb-32 pt-5 text-[#f4f4f6]">
      <header className="pb-5">
        <h1 className="text-[20px] font-semibold leading-tight tracking-tight">Daftar Transaksi</h1>
        <p className="mt-1 text-xs text-[#a0a0a8]">
          {month} · {monthCount} Transaksi
        </p>
      </header>

      <div className="flex flex-col gap-4">
        <section
          aria-labelledby="cashflow-heading"
          className="rounded-[26px] border border-[#2e2e34]/70 bg-[#1f1f24] p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 id="cashflow-heading" className="text-xs text-[#a0a0a8]">
              Arus Kas {month}
            </h2>
            <span className="shrink-0 rounded-full bg-[#2b2b31] px-2.5 py-1 text-[11px] font-medium tabular-nums text-[#f4f4f6]">
              {formatSignedRupiah(netAmount)}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <div className="min-w-0">
              <p className="text-xs text-[#a0a0a8]">Pemasukan</p>
              <p className="mt-1 truncate text-base font-semibold tabular-nums text-[#f4f4f6]">
                {formatRupiah(incomeAmount)}
              </p>
            </div>
            <div className="min-w-0 text-right">
              <p className="text-xs text-[#a0a0a8]">Pengeluaran</p>
              <p className="mt-1 truncate text-base font-semibold tabular-nums text-[#f4f4f6]">
                {formatRupiah(expenseAmount)}
              </p>
            </div>
          </div>

          <Link
            href="/transactions/new"
            className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#2b2b31] px-4 text-xs font-medium text-[#f4f4f6] transition hover:bg-[#34343b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
          >
            <svg
              aria-hidden="true"
              className="size-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v8M8 12h8" />
            </svg>
            Catat Transaksi
          </Link>
        </section>

        <section aria-label="Pencarian dan filter transaksi" className="flex flex-col gap-3">
          <div className="flex min-h-11 items-center gap-2.5 rounded-full border border-[#2e2e34] bg-[#0f0f11] px-4">
            <svg
              aria-hidden="true"
              className="size-[18px] shrink-0 text-[#a0a0a8]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.8"
            >
              <circle cx="10.8" cy="10.8" r="6.3" />
              <path d="m16 16 4 4" />
            </svg>
            <input
              type="search"
              aria-label="Cari transaksi, dompet, atau kategori"
              placeholder="Cari transaksi, dompet, atau kategori..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs text-[#f4f4f6] placeholder:text-[#777780] focus:outline-none focus:ring-0"
            />
          </div>

          <div
            role="group"
            aria-label="Filter jenis transaksi"
            className="grid grid-cols-3 rounded-full bg-[#1a1a1e] p-1"
          >
            {filterOptions.map((option) => {
              const active = filter === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(option.value)}
                  className={`rounded-full py-2.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] ${
                    active
                      ? "bg-[#f4f4f6] text-[#121214]"
                      : "text-[#a0a0a8] hover:text-[#f4f4f6]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </section>

        <section aria-label="Riwayat transaksi" className="flex flex-col gap-3">
          {visibleTransactions.length > 0 ? (
            visibleTransactions.map((transaction) => {
              const amount = BigInt(transaction.amount);
              const amountLabel =
                transaction.type === "INCOME"
                  ? `+${formatRupiah(amount)}`
                  : transaction.type === "EXPENSE"
                    ? `-${formatRupiah(amount)}`
                    : formatRupiah(amount);

              const statusLabel =
                transaction.type === "INCOME"
                  ? "Dana Masuk"
                  : transaction.type === "TRANSFER"
                    ? "Transfer"
                    : "Tercatat";

              const statusClass =
                transaction.type === "INCOME"
                  ? "bg-[#1e2a4a] text-[#9cb5ff]"
                  : transaction.type === "TRANSFER"
                    ? "bg-[#2b2b31] text-[#d4d4dc]"
                    : "bg-[#122e1a] text-[#62df7d]";

              const isExpanded = expandedId === transaction.id;
              const isConfirmingDelete = confirmDeleteId === transaction.id;
              const detailId = `tx-detail-${transaction.id}`;

              return (
                <article
                  key={transaction.id}
                  className={`rounded-[24px] border p-4 transition-colors ${
                    isExpanded
                      ? "border-[#3a3a42] bg-[#202026]"
                      : "border-transparent bg-[#1a1a1e] hover:bg-[#202026]"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={detailId}
                    onClick={() => toggleExpanded(transaction.id)}
                    className="grid w-full grid-cols-2 gap-x-3 gap-y-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] rounded-xl"
                  >
                    <div className="flex min-w-0 flex-col gap-1">
                      <span className="text-[11px] text-[#a0a0a8]">Kategori:</span>
                      <span className="truncate text-sm font-semibold">{transaction.category}</span>
                    </div>

                    <div className="flex min-w-0 flex-col items-end gap-1 text-right">
                      <span className="text-[11px] text-[#a0a0a8]">Nominal:</span>
                      <span
                        className={`truncate text-sm font-semibold tabular-nums ${
                          transaction.type === "INCOME" ? "text-[#62df7d]" : "text-[#f4f4f6]"
                        }`}
                      >
                        {amountLabel}
                      </span>
                    </div>

                    <div className="flex flex-col items-start gap-1">
                      <span className="text-[11px] text-[#a0a0a8]">Status:</span>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium ${statusClass}`}
                      >
                        <StatusIcon type={transaction.type} />
                        {statusLabel}
                      </span>
                    </div>

                    <div className="flex min-w-0 flex-col items-end gap-1 text-right">
                      <span className="text-[11px] text-[#a0a0a8]">Dompet · Tanggal:</span>
                      <span className="max-w-full truncate text-xs text-[#f4f4f6]">
                        {transaction.wallet} · {dateFormat.format(new Date(transaction.date))}
                      </span>
                    </div>
                  </button>

                  <div
                    id={detailId}
                    aria-hidden={!isExpanded}
                    className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                      isExpanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="mt-3.5 space-y-3 border-t border-[#2e2e34] pt-3.5">
                        <div className="flex items-start justify-between gap-3 text-xs">
                          <span className="shrink-0 text-[#a0a0a8]">Tanggal</span>
                          <span className="text-right text-[#f4f4f6]">
                            {fullDateFormat.format(new Date(transaction.date))}
                          </span>
                        </div>

                        <div className="flex items-start justify-between gap-3 text-xs">
                          <span className="shrink-0 text-[#a0a0a8]">Catatan</span>
                          <span
                            className={`text-right break-words ${
                              transaction.note ? "text-[#f4f4f6]" : "italic text-[#6f6f78]"
                            }`}
                          >
                            {transaction.note || "Tidak ada catatan"}
                          </span>
                        </div>

                        {isConfirmingDelete ? (
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              tabIndex={isExpanded ? 0 : -1}
                              onClick={() => setConfirmDeleteId(null)}
                              className="inline-flex min-h-9 flex-1 items-center justify-center rounded-full bg-[#2b2b31] px-3 text-xs font-medium text-[#f4f4f6] transition hover:bg-[#36363e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
                            >
                              Batal
                            </button>
                            <form
                              action={deleteTransaction.bind(null, transaction.id)}
                              className="flex-1"
                            >
                              <button
                                type="submit"
                                tabIndex={isExpanded ? 0 : -1}
                                className="inline-flex min-h-9 w-full items-center justify-center rounded-full bg-[#ffb4ab] px-3 text-xs font-semibold text-[#121214] transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb4ab]"
                              >
                                Ya, Hapus
                              </button>
                            </form>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 pt-1">
                            <Link
                              href={`/transactions/${transaction.id}/edit`}
                              tabIndex={isExpanded ? 0 : -1}
                              className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#2b2b31] px-3 text-xs font-medium text-[#f4f4f6] transition hover:bg-[#36363e] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
                            >
                              <svg
                                aria-hidden="true"
                                className="size-3.5 shrink-0"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.8"
                              >
                                <path d="M12 20h9" />
                                <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                              </svg>
                              Edit
                            </Link>
                            <button
                              type="button"
                              tabIndex={isExpanded ? 0 : -1}
                              onClick={() => setConfirmDeleteId(transaction.id)}
                              className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#ffb4ab]/10 px-3 text-xs font-medium text-[#ffb4ab] transition hover:bg-[#ffb4ab]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb4ab]"
                            >
                              <svg
                                aria-hidden="true"
                                className="size-3.5 shrink-0"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="1.8"
                              >
                                <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
                              </svg>
                              Hapus
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="rounded-[24px] bg-[#1a1a1e] p-5 text-xs leading-relaxed text-[#a0a0a8]">
              {transactions.length === 0
                ? "Belum ada transaksi. Tekan Catat Transaksi untuk menambahkan yang pertama."
                : "Tidak ada transaksi yang cocok dengan pencarian atau filter ini."}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
