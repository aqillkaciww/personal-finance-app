"use server";

import { revalidatePath } from "next/cache";
import { isCategoryIconKey } from "@/lib/category-icons";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

function parseBudget(raw: FormDataEntryValue | null, type: string): bigint | null {
  if (type !== "EXPENSE") return null;
  const digits = String(raw ?? "").replace(/\D/g, "").replace(/^0+/, "");
  if (!digits) return null;
  return BigInt(digits);
}

function parseIcon(raw: FormDataEntryValue | null, type: string): string | null {
  if (type !== "EXPENSE") return null;
  const value = String(raw ?? "").trim();
  return value && isCategoryIconKey(value) ? value : null;
}

export async function createCategory(formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type"));

  if (!name) return { ok: false as const, error: "Nama kategori wajib diisi." };
  if (type !== "INCOME" && type !== "EXPENSE") {
    return { ok: false as const, error: "Jenis kategori tidak valid." };
  }

  const budget = parseBudget(formData.get("budget"), type);
  const icon = parseIcon(formData.get("icon"), type);

  await prisma.category.create({
    data: { userId: user.id, name, type, budget, icon },
  });

  revalidatePath("/categories");
  revalidatePath("/transactions/new");
  revalidatePath("/transactions");
  return { ok: true as const };
}

export async function updateCategory(id: string, formData: FormData) {
  const user = await requireUser();
  const existing = await prisma.category.findFirst({
    where: { id, userId: user.id },
    select: { id: true, type: true },
  });
  if (!existing) return { ok: false as const, error: "Kategori tidak ditemukan." };

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { ok: false as const, error: "Nama kategori wajib diisi." };

  const budget = parseBudget(formData.get("budget"), existing.type);
  const icon = parseIcon(formData.get("icon"), existing.type);

  await prisma.category.update({
    where: { id: existing.id },
    data: { name, budget, icon },
  });

  revalidatePath("/categories");
  revalidatePath("/transactions/new");
  revalidatePath("/transactions");
  return { ok: true as const };
}

export async function deleteCategory(id: string) {
  const user = await requireUser();
  const result = await prisma.category.deleteMany({
    where: { id, userId: user.id, transactions: { none: {} } },
  });

  if (result.count === 0) {
    return {
      ok: false as const,
      error: "Kategori masih digunakan oleh transaksi dan tidak bisa dihapus.",
    };
  }

  revalidatePath("/categories");
  revalidatePath("/transactions/new");
  revalidatePath("/transactions");
  return { ok: true as const };
}
