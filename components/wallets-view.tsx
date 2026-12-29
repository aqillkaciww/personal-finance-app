"use client";

import { useEffect, useState, useTransition } from "react";
import {
  createTransfer,
  createWallet,
  deleteWallet,
  updateWalletInline,
} from "@/app/wallets/actions";

export type WalletItem = {
  id: string;
  name: string;
  type: string;
  initialBalance: string;
  balance: string;
  txCount: number;
};

type WalletsViewProps = {
  monthLabel: string;
  today: string;
  totalBalance: string;
  wallets: WalletItem[];
};

const walletTypes = ["Bank", "E-Wallet", "Tunai"] as const;

const numberFormat = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

function formatRupiah(amount: bigint) {
  if (amount < BigInt(0)) return `-Rp ${numberFormat.format(-amount)}`;
  return `Rp ${numberFormat.format(amount)}`;
}

function formatDigits(raw: string) {
  if (!raw) return "";
  const cleaned = raw.replace(/\D/g, "").replace(/^0+/, "");
  if (!cleaned) return "";
  return numberFormat.format(BigInt(cleaned));
}

function WalletTypeIcon({ type }: { type: string }) {
  if (type === "Bank") {
    return (
      <svg
        aria-hidden="true"
        className="size-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      >
        <path d="m3 10 9-6 9 6" />
        <path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 18h18M2 21h20" />
      </svg>
    );
  }

  if (type === "E-Wallet") {
    return (
      <svg
        aria-hidden="true"
        className="size-5 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.8"
      >
        <rect x="6" y="3" width="12" height="18" rx="2" />
        <path d="M11 18h2" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      className="size-5 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      <rect x="3" y="6" width="18" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M7 12h.01M17 12h.01" />
    </svg>
  );
}

function getTypeBadgeClass(type: string) {
  if (type === "Bank") return "bg-[#1e2a4a] text-[#9cb5ff]";
  if (type === "Tunai") return "bg-[#122e1a] text-[#62df7d]";
  return "bg-[#2b2b31] text-[#d4d4dc]";
}

function getTypeSubtitle(type: string, txCount: number) {
  const prefix =
    type === "Bank" ? "Rekening Bank" : type === "E-Wallet" ? "E-Wallet" : "Dompet Tunai";
  return `${prefix} · ${txCount} transaksi`;
}

export function WalletsView({ monthLabel, today, totalBalance, wallets }: WalletsViewProps) {
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editType, setEditType] = useState("Bank");
  const [editBalance, setEditBalance] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [cardError, setCardError] = useState<string | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [addName, setAddName] = useState("");
  const [addType, setAddType] = useState<string>("Bank");
  const [addBalance, setAddBalance] = useState("");
  const [addError, setAddError] = useState<string | null>(null);

  const [transferOpen, setTransferOpen] = useState(false);
  const [fromWalletId, setFromWalletId] = useState(wallets[0]?.id ?? "");
  const [toWalletId, setToWalletId] = useState(wallets[1]?.id ?? "");
  const [transferAmount, setTransferAmount] = useState("");
  const [transferDate, setTransferDate] = useState(today);
  const [transferNote, setTransferNote] = useState("");
  const [transferError, setTransferError] = useState<string | null>(null);

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!addOpen && !transferOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAddOpen(false);
        setTransferOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [addOpen, transferOpen]);

  const openAddModal = () => {
    setAddName("");
    setAddType("Bank");
    setAddBalance("");
    setAddError(null);
    setAddOpen(true);
  };

  const openTransferModal = () => {
    setFromWalletId(wallets[0]?.id ?? "");
    setToWalletId(wallets[1]?.id ?? "");
    setTransferAmount("");
    setTransferDate(today);
    setTransferNote("");
    setTransferError(null);
    setTransferOpen(true);
  };

  const toggleExpanded = (wallet: WalletItem) => {
    setExpandedId((current) => (current === wallet.id ? null : wallet.id));
    setEditingId(null);
    setConfirmDeleteId(null);
    setCardError(null);
  };

  const startEditing = (wallet: WalletItem) => {
    setEditingId(wallet.id);
    setEditName(wallet.name);
    setEditType(wallet.type);
    setEditBalance(wallet.initialBalance === "0" ? "" : wallet.initialBalance);
    setConfirmDeleteId(null);
    setCardError(null);
  };

  const handleCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAddError(null);
    const formData = new FormData();
    formData.set("name", addName);
    formData.set("type", addType);
    formData.set("balance", addBalance);

    startTransition(async () => {
      const result = await createWallet(formData);
      if (!result.ok) {
        setAddError(result.error);
        return;
      }
      setAddOpen(false);
    });
  };

  const handleUpdate = (event: React.FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    setCardError(null);
    const formData = new FormData();
    formData.set("name", editName);
    formData.set("type", editType);
    formData.set("balance", editBalance);

    startTransition(async () => {
      const result = await updateWalletInline(id, formData);
      if (!result.ok) {
        setCardError(result.error);
        return;
      }
      setEditingId(null);
    });
  };

  const handleDelete = (id: string) => {
    setCardError(null);
    startTransition(async () => {
      const result = await deleteWallet(id);
      if (!result.ok) {
        setCardError(result.error);
        setConfirmDeleteId(null);
        return;
      }
      setExpandedId(null);
      setConfirmDeleteId(null);
    });
  };

  const handleTransfer = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTransferError(null);
    const formData = new FormData();
    formData.set("walletId", fromWalletId);
    formData.set("toWalletId", toWalletId);
    formData.set("amount", transferAmount);
    formData.set("date", transferDate);
    formData.set("note", transferNote);

    startTransition(async () => {
      const result = await createTransfer(formData);
      if (!result.ok) {
        setTransferError(result.error);
        return;
      }
      setTransferOpen(false);
    });
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-[390px] bg-[#0f0f11] px-5 pb-32 pt-5 text-[#f4f4f6]">
      <header className="pb-5">
        <h1 className="text-[20px] font-semibold leading-tight tracking-tight">Dompet Saya</h1>
        <p className="mt-1 text-xs text-[#a0a0a8]">
          {wallets.length} Dompet aktif · {monthLabel}
        </p>
      </header>

      <div className="flex flex-col gap-5">
        <section
          aria-labelledby="total-wallets-heading"
          className="rounded-[26px] border border-[#2e2e34]/70 bg-[#1f1f24] p-5"
        >
          <p id="total-wallets-heading" className="text-xs text-[#a0a0a8]">
            Total Semua Dompet
          </p>
          <div className="mt-1 flex items-center gap-2.5">
            <p className="min-w-0 truncate text-[28px] font-semibold leading-tight tracking-tight tabular-nums text-[#f4f4f6]">
              {balanceHidden ? "Rp •••••••" : formatRupiah(BigInt(totalBalance))}
            </p>
            <button
              type="button"
              aria-label={balanceHidden ? "Tampilkan saldo" : "Sembunyikan saldo"}
              aria-pressed={balanceHidden}
              onClick={() => setBalanceHidden((hidden) => !hidden)}
              className="flex size-8 shrink-0 items-center justify-center rounded-full text-[#a0a0a8] transition hover:bg-white/5 hover:text-[#f4f4f6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
            >
              {balanceHidden ? (
                <svg
                  aria-hidden="true"
                  className="size-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" />
                  <path d="M9.9 5.2A10.7 10.7 0 0112 5c5.5 0 9 7 9 7a15 15 0 01-3 3.8M6.2 6.2C3.9 7.7 3 12 3 12s3.5 7 9 7a9.9 9.9 0 004.1-.9" />
                </svg>
              ) : (
                <svg
                  aria-hidden="true"
                  className="size-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7z" />
                  <circle cx="12" cy="12" r="2.5" />
                </svg>
              )}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={wallets.length < 2}
              title={wallets.length < 2 ? "Tambahkan minimal 2 dompet untuk transfer" : undefined}
              onClick={openTransferModal}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#2b2b31] px-3 text-xs font-medium text-[#f4f4f6] transition hover:bg-[#34343b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] disabled:cursor-not-allowed disabled:opacity-45"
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
                <path d="M7 7h12l-3-3M17 17H5l3 3" />
              </svg>
              Transfer Saldo
            </button>

            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[#2b2b31] px-3 text-xs font-medium text-[#f4f4f6] transition hover:bg-[#34343b] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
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
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="M3 9h18M12 12v4M10 14h4" />
              </svg>
              Tambah Dompet
            </button>
          </div>
        </section>

        <section aria-labelledby="wallets-list-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 id="wallets-list-heading" className="text-base font-semibold">
              Daftar Dompet
            </h2>
            <span className="text-xs text-[#a0a0a8]">{wallets.length} Akun</span>
          </div>

          {wallets.length > 0 ? (
            <div className="flex flex-col gap-3">
              {wallets.map((wallet) => {
                const balanceAmount = BigInt(wallet.balance);
                const isExpanded = expandedId === wallet.id;
                const isEditing = editingId === wallet.id;
                const isConfirmingDelete = confirmDeleteId === wallet.id;
                const detailId = `wallet-detail-${wallet.id}`;

                return (
                  <article
                    key={wallet.id}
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
                      onClick={() => toggleExpanded(wallet)}
                      className="w-full rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          aria-hidden="true"
                          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#26262c] text-[#f4f4f6]"
                        >
                          <WalletTypeIcon type={wallet.type} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-[#f4f4f6]">
                            {wallet.name}
                          </p>
                          <p className="mt-0.5 truncate text-xs text-[#a0a0a8]">
                            {getTypeSubtitle(wallet.type, wallet.txCount)}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-medium ${getTypeBadgeClass(wallet.type)}`}
                        >
                          {wallet.type}
                        </span>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-[#2e2e34] pt-3">
                        <span className="text-xs text-[#a0a0a8]">Saldo saat ini</span>
                        <span
                          className={`text-sm font-semibold tabular-nums ${
                            !balanceHidden && balanceAmount < BigInt(0)
                              ? "text-[#ffb4ab]"
                              : "text-[#f4f4f6]"
                          }`}
                        >
                          {balanceHidden ? "Rp ••••••" : formatRupiah(balanceAmount)}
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
                          {isEditing ? (
                            <form
                              onSubmit={(event) => handleUpdate(event, wallet.id)}
                              className="space-y-3"
                            >
                              <div className="space-y-1">
                                <label
                                  htmlFor={`edit-wallet-name-${wallet.id}`}
                                  className="block text-[11px] text-[#a0a0a8]"
                                >
                                  Nama Dompet
                                </label>
                                <input
                                  id={`edit-wallet-name-${wallet.id}`}
                                  type="text"
                                  required
                                  tabIndex={isExpanded ? 0 : -1}
                                  value={editName}
                                  onChange={(event) => setEditName(event.target.value)}
                                  className="w-full rounded-xl border border-[#2e2e34] bg-[#141417] px-3 py-2.5 text-xs text-[#f4f4f6] focus:border-[#b4c5ff] focus:outline-none"
                                />
                              </div>

                              <div className="space-y-1">
                                <span className="block text-[11px] text-[#a0a0a8]">Jenis</span>
                                <div className="grid grid-cols-3 rounded-full bg-[#121215] p-1">
                                  {walletTypes.map((option) => (
                                    <button
                                      key={option}
                                      type="button"
                                      aria-pressed={editType === option}
                                      tabIndex={isExpanded ? 0 : -1}
                                      onClick={() => setEditType(option)}
                                      className={`rounded-full py-1.5 text-[11px] font-medium transition ${
                                        editType === option
                                          ? "bg-[#f4f4f6] text-[#121214]"
                                          : "text-[#a0a0a8] hover:text-[#f4f4f6]"
                                      }`}
                                    >
                                      {option}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label
                                  htmlFor={`edit-wallet-balance-${wallet.id}`}
                                  className="block text-[11px] text-[#a0a0a8]"
                                >
                                  Saldo Awal
                                </label>
                                <div className="flex items-center gap-2 rounded-xl border border-[#2e2e34] bg-[#141417] px-3 py-2.5 focus-within:border-[#b4c5ff]">
                                  <span className="text-xs text-[#a0a0a8]">Rp</span>
                                  <input
                                    id={`edit-wallet-balance-${wallet.id}`}
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="0"
                                    tabIndex={isExpanded ? 0 : -1}
                                    value={formatDigits(editBalance)}
                                    onChange={(event) =>
                                      setEditBalance(
                                        event.target.value.replace(/\D/g, "").replace(/^0+/, ""),
                                      )
                                    }
                                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs tabular-nums text-[#f4f4f6] placeholder:text-[#6f6f78] focus:outline-none"
                                  />
                                </div>
                              </div>

                              {cardError && <p className="text-[11px] text-[#ffb4ab]">{cardError}</p>}

                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  tabIndex={isExpanded ? 0 : -1}
                                  onClick={() => {
                                    setEditingId(null);
                                    setCardError(null);
                                  }}
                                  className="inline-flex min-h-9 flex-1 items-center justify-center rounded-full bg-[#2b2b31] px-3 text-xs font-medium text-[#f4f4f6] transition hover:bg-[#36363e]"
                                >
                                  Batal
                                </button>
                                <button
                                  type="submit"
                                  disabled={isPending}
                                  tabIndex={isExpanded ? 0 : -1}
                                  className="inline-flex min-h-9 flex-1 items-center justify-center rounded-full bg-[#f4f4f6] px-3 text-xs font-semibold text-[#121214] transition hover:bg-white disabled:opacity-50"
                                >
                                  {isPending ? "Menyimpan..." : "Simpan"}
                                </button>
                              </div>
                            </form>
                          ) : (
                            <>
                              <div className="space-y-1.5 text-xs">
                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-[#a0a0a8]">Saldo awal</span>
                                  <span className="tabular-nums text-[#f4f4f6]">
                                    {balanceHidden
                                      ? "Rp ••••••"
                                      : formatRupiah(BigInt(wallet.initialBalance))}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-[#a0a0a8]">Transaksi terhubung</span>
                                  <span className="tabular-nums text-[#f4f4f6]">
                                    {wallet.txCount} transaksi
                                  </span>
                                </div>
                              </div>

                              {cardError && <p className="text-[11px] text-[#ffb4ab]">{cardError}</p>}

                              {isConfirmingDelete ? (
                                <div className="flex items-center gap-2 pt-1">
                                  <button
                                    type="button"
                                    tabIndex={isExpanded ? 0 : -1}
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="inline-flex min-h-9 flex-1 items-center justify-center rounded-full bg-[#2b2b31] px-3 text-xs font-medium text-[#f4f4f6] transition hover:bg-[#36363e]"
                                  >
                                    Batal
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isPending}
                                    tabIndex={isExpanded ? 0 : -1}
                                    onClick={() => handleDelete(wallet.id)}
                                    className="inline-flex min-h-9 flex-1 items-center justify-center rounded-full bg-[#ffb4ab] px-3 text-xs font-semibold text-[#121214] transition hover:opacity-90 disabled:opacity-50"
                                  >
                                    {isPending ? "Menghapus..." : "Ya, Hapus"}
                                  </button>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2 pt-1">
                                  <button
                                    type="button"
                                    tabIndex={isExpanded ? 0 : -1}
                                    onClick={() => startEditing(wallet)}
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
                                  </button>
                                  <button
                                    type="button"
                                    disabled={wallet.txCount > 0}
                                    title={
                                      wallet.txCount > 0
                                        ? "Dompet masih memiliki transaksi"
                                        : undefined
                                    }
                                    tabIndex={isExpanded ? 0 : -1}
                                    onClick={() => {
                                      setCardError(null);
                                      setConfirmDeleteId(wallet.id);
                                    }}
                                    className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#ffb4ab]/10 px-3 text-xs font-medium text-[#ffb4ab] transition hover:bg-[#ffb4ab]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb4ab] disabled:cursor-not-allowed disabled:opacity-40"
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
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="rounded-[24px] bg-[#1a1a1e] p-5 text-xs leading-relaxed text-[#a0a0a8]">
              Belum ada dompet. Tekan <span className="font-medium text-[#f4f4f6]">Tambah Dompet</span>{" "}
              untuk menambahkan akun pertamamu.
            </div>
          )}
        </section>
      </div>

      {addOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-wallet-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 backdrop-blur-sm sm:items-center"
          onClick={(event) => {
            if (event.target === event.currentTarget) setAddOpen(false);
          }}
        >
          <div className="w-full max-w-[358px] rounded-[28px] border border-[#2e2e34] bg-[#1a1a1e] p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <h2 id="add-wallet-title" className="text-base font-semibold">
                Tambah Dompet
              </h2>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setAddOpen(false)}
                className="flex size-8 items-center justify-center rounded-full bg-[#2b2b31] text-[#a0a0a8] transition hover:text-[#f4f4f6]"
              >
                <svg
                  aria-hidden="true"
                  className="size-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <span className="block text-xs text-[#a0a0a8]">Jenis Dompet</span>
                <div
                  role="group"
                  aria-label="Pilih jenis dompet"
                  className="grid grid-cols-3 rounded-full bg-[#121215] p-1"
                >
                  {walletTypes.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={addType === option}
                      onClick={() => setAddType(option)}
                      className={`rounded-full py-2 text-xs font-medium transition ${
                        addType === option
                          ? "bg-[#f4f4f6] text-[#121214]"
                          : "text-[#a0a0a8] hover:text-[#f4f4f6]"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="add-wallet-name" className="block text-xs text-[#a0a0a8]">
                  Nama Dompet
                </label>
                <input
                  id="add-wallet-name"
                  type="text"
                  required
                  placeholder={
                    addType === "Bank"
                      ? "Misal: BCA"
                      : addType === "E-Wallet"
                        ? "Misal: GoPay"
                        : "Misal: Dompet Tunai"
                  }
                  value={addName}
                  onChange={(event) => setAddName(event.target.value)}
                  className="w-full rounded-xl border border-[#2e2e34] bg-[#141417] px-3.5 py-3 text-xs text-[#f4f4f6] placeholder:text-[#6f6f78] focus:border-[#b4c5ff] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="add-wallet-balance" className="block text-xs text-[#a0a0a8]">
                  Saldo Awal (opsional)
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-[#2e2e34] bg-[#141417] px-3.5 py-3 focus-within:border-[#b4c5ff]">
                  <span className="text-xs font-medium text-[#a0a0a8]">Rp</span>
                  <input
                    id="add-wallet-balance"
                    type="text"
                    inputMode="numeric"
                    placeholder="0"
                    value={formatDigits(addBalance)}
                    onChange={(event) =>
                      setAddBalance(event.target.value.replace(/\D/g, "").replace(/^0+/, ""))
                    }
                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs tabular-nums text-[#f4f4f6] placeholder:text-[#6f6f78] focus:outline-none"
                  />
                </div>
              </div>

              {addError && <p className="text-xs text-[#ffb4ab]">{addError}</p>}

              <button
                type="submit"
                disabled={isPending}
                className="min-h-12 w-full rounded-full bg-[#f4f4f6] px-5 text-xs font-semibold text-[#121214] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] disabled:opacity-50"
              >
                {isPending ? "Menyimpan..." : "Simpan Dompet"}
              </button>
            </form>
          </div>
        </div>
      )}

      {transferOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="transfer-wallet-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 backdrop-blur-sm sm:items-center"
          onClick={(event) => {
            if (event.target === event.currentTarget) setTransferOpen(false);
          }}
        >
          <div className="w-full max-w-[358px] rounded-[28px] border border-[#2e2e34] bg-[#1a1a1e] p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <h2 id="transfer-wallet-title" className="text-base font-semibold">
                Transfer Saldo
              </h2>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setTransferOpen(false)}
                className="flex size-8 items-center justify-center rounded-full bg-[#2b2b31] text-[#a0a0a8] transition hover:text-[#f4f4f6]"
              >
                <svg
                  aria-hidden="true"
                  className="size-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleTransfer} className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="transfer-from" className="block text-xs text-[#a0a0a8]">
                  Dari Dompet
                </label>
                <div className="relative">
                  <select
                    id="transfer-from"
                    value={fromWalletId}
                    onChange={(event) => setFromWalletId(event.target.value)}
                    required
                    className="w-full appearance-none rounded-xl border border-[#2e2e34] bg-[#141417] py-3 pl-3.5 pr-10 text-xs text-[#f4f4f6] focus:border-[#b4c5ff] focus:outline-none"
                  >
                    {wallets.map((wallet) => (
                      <option key={wallet.id} value={wallet.id} className="bg-[#141417]">
                        {wallet.name} — {formatRupiah(BigInt(wallet.balance))}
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

              <div className="space-y-1.5">
                <label htmlFor="transfer-to" className="block text-xs text-[#a0a0a8]">
                  Ke Dompet
                </label>
                <div className="relative">
                  <select
                    id="transfer-to"
                    value={toWalletId}
                    onChange={(event) => setToWalletId(event.target.value)}
                    required
                    className="w-full appearance-none rounded-xl border border-[#2e2e34] bg-[#141417] py-3 pl-3.5 pr-10 text-xs text-[#f4f4f6] focus:border-[#b4c5ff] focus:outline-none"
                  >
                    {wallets.map((wallet) => (
                      <option key={wallet.id} value={wallet.id} className="bg-[#141417]">
                        {wallet.name} — {formatRupiah(BigInt(wallet.balance))}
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

              <div className="space-y-1.5">
                <label htmlFor="transfer-amount" className="block text-xs text-[#a0a0a8]">
                  Nominal Transfer
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-[#2e2e34] bg-[#141417] px-3.5 py-3 focus-within:border-[#b4c5ff]">
                  <span className="text-xs font-medium text-[#a0a0a8]">Rp</span>
                  <input
                    id="transfer-amount"
                    type="text"
                    inputMode="numeric"
                    required
                    placeholder="0"
                    value={formatDigits(transferAmount)}
                    onChange={(event) =>
                      setTransferAmount(event.target.value.replace(/\D/g, "").replace(/^0+/, ""))
                    }
                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm font-semibold tabular-nums text-[#f4f4f6] placeholder:text-[#6f6f78] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="space-y-1.5">
                  <label htmlFor="transfer-date" className="block text-xs text-[#a0a0a8]">
                    Tanggal
                  </label>
                  <input
                    id="transfer-date"
                    type="date"
                    required
                    value={transferDate}
                    onChange={(event) => setTransferDate(event.target.value)}
                    className="w-full rounded-xl border border-[#2e2e34] bg-[#141417] px-3 py-2.5 text-xs text-[#f4f4f6] [color-scheme:dark] focus:border-[#b4c5ff] focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="transfer-note" className="block text-xs text-[#a0a0a8]">
                    Catatan (opsional)
                  </label>
                  <input
                    id="transfer-note"
                    type="text"
                    placeholder="Misal: Top up"
                    value={transferNote}
                    onChange={(event) => setTransferNote(event.target.value)}
                    className="w-full rounded-xl border border-[#2e2e34] bg-[#141417] px-3 py-2.5 text-xs text-[#f4f4f6] placeholder:text-[#6f6f78] focus:border-[#b4c5ff] focus:outline-none"
                  />
                </div>
              </div>

              {transferError && <p className="text-xs text-[#ffb4ab]">{transferError}</p>}

              <button
                type="submit"
                disabled={isPending}
                className="min-h-12 w-full rounded-full bg-[#f4f4f6] px-5 text-xs font-semibold text-[#121214] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] disabled:opacity-50"
              >
                {isPending ? "Memproses..." : "Kirim Transfer"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
