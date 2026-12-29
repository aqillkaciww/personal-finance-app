"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { createCategory, deleteCategory, updateCategory } from "@/app/categories/actions";
import {
  CategoryIcon,
  EXPENSE_CATEGORY_ICONS,
  inferCategoryIconKey,
  isCategoryIconKey,
  type CategoryIconKey,
} from "@/lib/category-icons";

type CategoryType = "EXPENSE" | "INCOME";

export type CategoryItem = {
  id: string;
  name: string;
  type: CategoryType;
  budget: string | null;
  icon: string | null;
  spent: string;
  txCount: number;
};

type CategoriesViewProps = {
  totalBudget: string;
  categories: CategoryItem[];
};

const numberFormat = new Intl.NumberFormat("id-ID", {
  maximumFractionDigits: 0,
});

function formatRupiah(amount: bigint) {
  const abs = amount < BigInt(0) ? -amount : amount;
  return `Rp ${numberFormat.format(abs)}`;
}

function formatDigits(raw: string) {
  if (!raw) return "";
  return numberFormat.format(BigInt(raw));
}

function IconPicker({
  value,
  onChange,
  tabIndex = 0,
}: {
  value: CategoryIconKey;
  onChange: (next: CategoryIconKey) => void;
  tabIndex?: number;
}) {
  return (
    <div role="group" aria-label="Pilih ikon kategori" className="grid grid-cols-7 gap-2">
      {EXPENSE_CATEGORY_ICONS.map((option) => {
        const active = value === option.key;

        return (
          <button
            key={option.key}
            type="button"
            aria-label={option.label}
            aria-pressed={active}
            title={option.label}
            tabIndex={tabIndex}
            onClick={() => onChange(option.key)}
            className={`flex aspect-square items-center justify-center rounded-full transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] ${
              active
                ? "bg-[#f4f4f6] text-[#121214]"
                : "bg-[#25252b] text-[#a0a0a8] hover:bg-[#303038] hover:text-[#f4f4f6]"
            }`}
          >
            <CategoryIcon icon={option.key} className="size-4 shrink-0" />
          </button>
        );
      })}
    </div>
  );
}

export function CategoriesView({ totalBudget, categories }: CategoriesViewProps) {
  const [tab, setTab] = useState<CategoryType>("EXPENSE");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editBudget, setEditBudget] = useState("");
  const [editIcon, setEditIcon] = useState<CategoryIconKey>("utensils");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [cardError, setCardError] = useState<string | null>(null);

  const [addOpen, setAddOpen] = useState(false);
  const [addType, setAddType] = useState<CategoryType>("EXPENSE");
  const [addName, setAddName] = useState("");
  const [addBudget, setAddBudget] = useState("");
  const [addIcon, setAddIcon] = useState<CategoryIconKey>("utensils");
  const [addError, setAddError] = useState<string | null>(null);

  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!addOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setAddOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [addOpen]);

  const expenseCount = useMemo(
    () => categories.filter((c) => c.type === "EXPENSE").length,
    [categories],
  );
  const incomeCount = useMemo(
    () => categories.filter((c) => c.type === "INCOME").length,
    [categories],
  );

  const visibleCategories = useMemo(() => {
    const search = query.trim().toLocaleLowerCase("id-ID");
    return categories.filter((category) => {
      if (category.type !== tab) return false;
      if (!search) return true;
      return category.name.toLocaleLowerCase("id-ID").includes(search);
    });
  }, [categories, query, tab]);

  const openAddModal = () => {
    setAddType(tab);
    setAddName("");
    setAddBudget("");
    setAddIcon("utensils");
    setAddError(null);
    setAddOpen(true);
  };

  const toggleExpanded = (category: CategoryItem) => {
    setExpandedId((current) => (current === category.id ? null : category.id));
    setEditingId(null);
    setConfirmDeleteId(null);
    setCardError(null);
  };

  const startEditing = (category: CategoryItem) => {
    setEditingId(category.id);
    setEditName(category.name);
    setEditBudget(category.budget ?? "");
    setEditIcon(
      category.icon && isCategoryIconKey(category.icon)
        ? category.icon
        : inferCategoryIconKey(category.name, category.type),
    );
    setConfirmDeleteId(null);
    setCardError(null);
  };

  const handleCreate = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAddError(null);
    const formData = new FormData();
    formData.set("name", addName);
    formData.set("type", addType);
    formData.set("budget", addBudget);
    if (addType === "EXPENSE") formData.set("icon", addIcon);

    startTransition(async () => {
      const result = await createCategory(formData);
      if (!result.ok) {
        setAddError(result.error);
        return;
      }
      setTab(addType);
      setAddOpen(false);
    });
  };

  const handleUpdate = (event: React.FormEvent<HTMLFormElement>, category: CategoryItem) => {
    event.preventDefault();
    setCardError(null);
    const formData = new FormData();
    formData.set("name", editName);
    formData.set("budget", editBudget);
    if (category.type === "EXPENSE") formData.set("icon", editIcon);

    startTransition(async () => {
      const result = await updateCategory(category.id, formData);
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
      const result = await deleteCategory(id);
      if (!result.ok) {
        setCardError(result.error);
        setConfirmDeleteId(null);
        return;
      }
      setExpandedId(null);
      setConfirmDeleteId(null);
    });
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-[390px] bg-[#0f0f11] px-5 pb-32 pt-5 text-[#f4f4f6]">
      <header className="pb-5">
        <h1 className="text-[20px] font-semibold leading-tight tracking-tight">
          Pengaturan Kategori
        </h1>
        <p className="mt-1 text-xs text-[#a0a0a8]">Kelola kategori & batas budget</p>
      </header>

      <div className="flex flex-col gap-4">
        <section
          aria-labelledby="total-budget-heading"
          className="rounded-[26px] border border-[#2e2e34]/70 bg-[#1f1f24] p-5"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="total-budget-heading" className="text-xs text-[#a0a0a8]">
                Total Budget Bulanan
              </h2>
              <p className="mt-1 truncate text-[28px] font-semibold leading-tight tracking-tight tabular-nums text-[#f4f4f6]">
                {formatRupiah(BigInt(totalBudget))}
              </p>
              <p className="mt-1 text-xs text-[#a0a0a8]">
                {expenseCount} Pengeluaran · {incomeCount} Pemasukan
              </p>
            </div>
            <div
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[#2b2b31] text-[#f4f4f6]"
            >
              <CategoryIcon icon="shapes" className="size-5" />
            </div>
          </div>

          <button
            type="button"
            onClick={openAddModal}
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
            Tambah Kategori
          </button>
        </section>

        <section aria-label="Pencarian dan filter kategori" className="flex flex-col gap-3">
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
              aria-label="Cari kategori"
              placeholder="Cari kategori..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs text-[#f4f4f6] placeholder:text-[#777780] focus:outline-none focus:ring-0"
            />
          </div>

          <div
            role="group"
            aria-label="Filter jenis kategori"
            className="grid grid-cols-2 rounded-full bg-[#1a1a1e] p-1"
          >
            <button
              type="button"
              aria-pressed={tab === "EXPENSE"}
              onClick={() => {
                setTab("EXPENSE");
                setExpandedId(null);
                setEditingId(null);
                setConfirmDeleteId(null);
                setCardError(null);
              }}
              className={`rounded-full py-2.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] ${
                tab === "EXPENSE"
                  ? "bg-[#f4f4f6] text-[#121214]"
                  : "text-[#a0a0a8] hover:text-[#f4f4f6]"
              }`}
            >
              Pengeluaran ({expenseCount})
            </button>
            <button
              type="button"
              aria-pressed={tab === "INCOME"}
              onClick={() => {
                setTab("INCOME");
                setExpandedId(null);
                setEditingId(null);
                setConfirmDeleteId(null);
                setCardError(null);
              }}
              className={`rounded-full py-2.5 text-xs font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] ${
                tab === "INCOME"
                  ? "bg-[#f4f4f6] text-[#121214]"
                  : "text-[#a0a0a8] hover:text-[#f4f4f6]"
              }`}
            >
              Pemasukan ({incomeCount})
            </button>
          </div>
        </section>

        <section aria-label="Daftar kategori" className="flex flex-col gap-3">
          {visibleCategories.length > 0 ? (
            visibleCategories.map((category) => {
              const spent = BigInt(category.spent);
              const budget = category.budget ? BigInt(category.budget) : null;
              const hasBudget = category.type === "EXPENSE" && budget !== null && budget > BigInt(0);
              const percent = hasBudget ? Number((spent * BigInt(100)) / budget) : 0;
              const progress = Math.min(percent, 100);

              const badgeClass =
                percent >= 80
                  ? "bg-[#3c1f21] text-[#ffb4ab]"
                  : percent < 50
                    ? "bg-[#122e1a] text-[#62df7d]"
                    : "bg-[#1e2a4a] text-[#9cb5ff]";

              const barClass = percent >= 80 ? "bg-[#ffb4ab]" : "bg-[#f4f4f6]";

              const isExpanded = expandedId === category.id;
              const isEditing = editingId === category.id;
              const isConfirmingDelete = confirmDeleteId === category.id;
              const detailId = `cat-detail-${category.id}`;

              return (
                <article
                  key={category.id}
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
                    onClick={() => toggleExpanded(category)}
                    className="w-full rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        aria-hidden="true"
                        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#26262c] text-[#f4f4f6]"
                      >
                        <CategoryIcon
                          icon={category.icon}
                          name={category.name}
                          type={category.type}
                          className="size-5 shrink-0"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-[#f4f4f6]">
                          {category.name}
                        </p>
                        <p className="mt-0.5 truncate text-xs tabular-nums text-[#a0a0a8]">
                          {hasBudget
                            ? `${formatRupiah(spent)} / ${formatRupiah(budget)}`
                            : category.type === "INCOME"
                              ? spent > BigInt(0)
                                ? `${formatRupiah(spent)} masuk bulan ini`
                                : "Belum ada pemasukan bulan ini"
                              : spent > BigInt(0)
                                ? `${formatRupiah(spent)} terpakai · tanpa batas`
                                : "Belum ada batas budget"}
                        </p>
                      </div>

                      {hasBudget && (
                        <span
                          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold tabular-nums ${badgeClass}`}
                        >
                          {percent}%
                        </span>
                      )}
                    </div>

                    {hasBudget && (
                      <div
                        role="progressbar"
                        aria-label={`Penggunaan budget ${category.name}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={progress}
                        className="mt-3.5 h-1.5 overflow-hidden rounded-full bg-[#2e2e34]"
                      >
                        <div
                          className={`h-full rounded-full transition-[width] ${barClass}`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    )}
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
                            onSubmit={(event) => handleUpdate(event, category)}
                            className="space-y-3"
                          >
                            {category.type === "EXPENSE" && (
                              <div className="space-y-1.5">
                                <span className="block text-[11px] text-[#a0a0a8]">Ikon</span>
                                <IconPicker
                                  value={editIcon}
                                  onChange={setEditIcon}
                                  tabIndex={isExpanded ? 0 : -1}
                                />
                              </div>
                            )}

                            <div className="space-y-1">
                              <label
                                htmlFor={`edit-name-${category.id}`}
                                className="block text-[11px] text-[#a0a0a8]"
                              >
                                Nama Kategori
                              </label>
                              <input
                                id={`edit-name-${category.id}`}
                                type="text"
                                required
                                tabIndex={isExpanded ? 0 : -1}
                                value={editName}
                                onChange={(event) => setEditName(event.target.value)}
                                className="w-full rounded-xl border border-[#2e2e34] bg-[#141417] px-3 py-2.5 text-xs text-[#f4f4f6] focus:border-[#b4c5ff] focus:outline-none"
                              />
                            </div>

                            {category.type === "EXPENSE" && (
                              <div className="space-y-1">
                                <label
                                  htmlFor={`edit-budget-${category.id}`}
                                  className="block text-[11px] text-[#a0a0a8]"
                                >
                                  Budget Bulanan (opsional)
                                </label>
                                <div className="flex items-center gap-2 rounded-xl border border-[#2e2e34] bg-[#141417] px-3 py-2.5 focus-within:border-[#b4c5ff]">
                                  <span className="text-xs text-[#a0a0a8]">Rp</span>
                                  <input
                                    id={`edit-budget-${category.id}`}
                                    type="text"
                                    inputMode="numeric"
                                    placeholder="0"
                                    tabIndex={isExpanded ? 0 : -1}
                                    value={formatDigits(editBudget)}
                                    onChange={(event) =>
                                      setEditBudget(
                                        event.target.value.replace(/\D/g, "").replace(/^0+/, ""),
                                      )
                                    }
                                    className="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs tabular-nums text-[#f4f4f6] placeholder:text-[#6f6f78] focus:outline-none"
                                  />
                                </div>
                              </div>
                            )}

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
                              {hasBudget && (
                                <div className="flex items-center justify-between gap-3">
                                  <span className="text-[#a0a0a8]">
                                    {spent > budget ? "Melebihi budget" : "Sisa budget"}
                                  </span>
                                  <span
                                    className={`font-medium tabular-nums ${
                                      spent > budget ? "text-[#ffb4ab]" : "text-[#f4f4f6]"
                                    }`}
                                  >
                                    {formatRupiah(spent > budget ? spent - budget : budget - spent)}
                                  </span>
                                </div>
                              )}
                              <div className="flex items-center justify-between gap-3">
                                <span className="text-[#a0a0a8]">Transaksi terhubung</span>
                                <span className="tabular-nums text-[#f4f4f6]">
                                  {category.txCount} transaksi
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
                                  onClick={() => handleDelete(category.id)}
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
                                  onClick={() => startEditing(category)}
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
                                  disabled={category.txCount > 0}
                                  title={
                                    category.txCount > 0
                                      ? "Kategori masih dipakai transaksi"
                                      : undefined
                                  }
                                  tabIndex={isExpanded ? 0 : -1}
                                  onClick={() => {
                                    setCardError(null);
                                    setConfirmDeleteId(category.id);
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
            })
          ) : (
            <div className="rounded-[24px] bg-[#1a1a1e] p-5 text-xs leading-relaxed text-[#a0a0a8]">
              {query.trim()
                ? "Tidak ada kategori yang cocok dengan pencarian ini."
                : tab === "EXPENSE"
                  ? "Belum ada kategori pengeluaran. Tekan Tambah Kategori untuk membuatnya."
                  : "Belum ada kategori pemasukan. Tekan Tambah Kategori untuk membuatnya."}
            </div>
          )}
        </section>
      </div>

      {addOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-category-title"
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-4 backdrop-blur-sm sm:items-center"
          onClick={(event) => {
            if (event.target === event.currentTarget) setAddOpen(false);
          }}
        >
          <div className="w-full max-w-[358px] rounded-[28px] border border-[#2e2e34] bg-[#1a1a1e] p-5 shadow-2xl">
            <div className="flex items-center justify-between gap-3">
              <h2 id="add-category-title" className="text-base font-semibold">
                Tambah Kategori
              </h2>
              <button
                type="button"
                aria-label="Tutup"
                onClick={() => setAddOpen(false)}
                className="flex size-8 items-center justify-center rounded-full bg-[#2b2b31] text-[#a0a0a8] transition hover:text-[#f4f4f6]"
              >
                <svg aria-hidden="true" className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div
                role="group"
                aria-label="Jenis kategori"
                className="grid grid-cols-2 rounded-full bg-[#121215] p-1"
              >
                <button
                  type="button"
                  aria-pressed={addType === "EXPENSE"}
                  onClick={() => setAddType("EXPENSE")}
                  className={`rounded-full py-2 text-xs font-medium transition ${
                    addType === "EXPENSE"
                      ? "bg-[#f4f4f6] text-[#121214]"
                      : "text-[#a0a0a8] hover:text-[#f4f4f6]"
                  }`}
                >
                  Pengeluaran
                </button>
                <button
                  type="button"
                  aria-pressed={addType === "INCOME"}
                  onClick={() => setAddType("INCOME")}
                  className={`rounded-full py-2 text-xs font-medium transition ${
                    addType === "INCOME"
                      ? "bg-[#f4f4f6] text-[#121214]"
                      : "text-[#a0a0a8] hover:text-[#f4f4f6]"
                  }`}
                >
                  Pemasukan
                </button>
              </div>

              {addType === "EXPENSE" && (
                <div className="space-y-1.5">
                  <span className="block text-xs text-[#a0a0a8]">Pilih Ikon</span>
                  <IconPicker value={addIcon} onChange={setAddIcon} />
                </div>
              )}

              <div className="space-y-1.5">
                <label htmlFor="add-category-name" className="block text-xs text-[#a0a0a8]">
                  Nama Kategori
                </label>
                <input
                  id="add-category-name"
                  type="text"
                  required
                  placeholder={addType === "EXPENSE" ? "Misal: Makan & Kebutuhan" : "Misal: Gaji"}
                  value={addName}
                  onChange={(event) => setAddName(event.target.value)}
                  className="w-full rounded-xl border border-[#2e2e34] bg-[#141417] px-3.5 py-3 text-xs text-[#f4f4f6] placeholder:text-[#6f6f78] focus:border-[#b4c5ff] focus:outline-none"
                />
              </div>

              {addType === "EXPENSE" && (
                <div className="space-y-1.5">
                  <label htmlFor="add-category-budget" className="block text-xs text-[#a0a0a8]">
                    Budget Bulanan (opsional)
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-[#2e2e34] bg-[#141417] px-3.5 py-3 focus-within:border-[#b4c5ff]">
                    <span className="text-xs font-medium text-[#a0a0a8]">Rp</span>
                    <input
                      id="add-category-budget"
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={formatDigits(addBudget)}
                      onChange={(event) =>
                        setAddBudget(event.target.value.replace(/\D/g, "").replace(/^0+/, ""))
                      }
                      className="min-w-0 flex-1 border-0 bg-transparent p-0 text-xs tabular-nums text-[#f4f4f6] placeholder:text-[#6f6f78] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {addError && <p className="text-xs text-[#ffb4ab]">{addError}</p>}

              <button
                type="submit"
                disabled={isPending}
                className="min-h-12 w-full rounded-full bg-[#f4f4f6] px-5 text-xs font-semibold text-[#121214] transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff] disabled:opacity-50"
              >
                {isPending ? "Menyimpan..." : "Simpan Kategori"}
              </button>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
