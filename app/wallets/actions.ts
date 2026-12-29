"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

const VALID_TYPES = ["Tunai", "Bank", "E-Wallet"];

function parseBalance(raw: FormDataEntryValue | null): string | null {
  const digits = String(raw ?? "").replace(/\D/g, "");
  if (!digits) return "0";
  return digits.replace(/^0+/, "") || "0";
}

function revalidateWalletRoutes() {
  revalidatePath("/wallets");
  revalidatePath("/dashboard");
  revalidatePath("/transactions");
  revalidatePath("/transactions/new");
}

export async function createWallet(formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type") ?? "");
  const balance = parseBalance(formData.get("balance"));

  if (!name) return { ok: false as const, error: "Nama dompet wajib diisi." };
  if (!VALID_TYPES.includes(type)) {
    return { ok: false as const, error: "Jenis dompet tidak valid." };
  }
  if (!balance || !/^\d+$/.test(balance)) {
    return { ok: false as const, error: "Saldo awal tidak valid." };
  }

  await prisma.wallet.create({
    data: { userId: user.id, name, type, initialBalance: BigInt(balance) },
  });

  revalidateWalletRoutes();
  return { ok: true as const };
}

export async function updateWalletInline(id: string, formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type") ?? "");
  const balance = parseBalance(formData.get("balance"));

  if (!name) return { ok: false as const, error: "Nama dompet wajib diisi." };
  if (!VALID_TYPES.includes(type)) {
    return { ok: false as const, error: "Jenis dompet tidak valid." };
  }
  if (!balance || !/^\d+$/.test(balance)) {
    return { ok: false as const, error: "Saldo awal tidak valid." };
  }

  const result = await prisma.wallet.updateMany({
    where: { id, userId: user.id },
    data: { name, type, initialBalance: BigInt(balance) },
  });

  if (result.count === 0) {
    return { ok: false as const, error: "Dompet tidak ditemukan." };
  }

  revalidateWalletRoutes();
  return { ok: true as const };
}

export async function deleteWallet(id: string) {
  const user = await requireUser();
  const result = await prisma.wallet.deleteMany({
    where: { id, userId: user.id, outgoing: { none: {} }, incoming: { none: {} } },
  });

  if (result.count === 0) {
    return {
      ok: false as const,
      error: "Dompet masih memiliki transaksi dan tidak bisa dihapus.",
    };
  }

  revalidateWalletRoutes();
  return { ok: true as const };
}

export async function updateWallet(id: string, formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type") ?? "");
  const balance = parseBalance(formData.get("balance"));

  if (!name || !VALID_TYPES.includes(type) || !balance || !/^\d+$/.test(balance)) return;

  await prisma.wallet.updateMany({
    where: { id, userId: user.id },
    data: { name, type, initialBalance: BigInt(balance) },
  });

  revalidateWalletRoutes();
  redirect("/wallets");
}

export async function createTransfer(formData: FormData) {
  const user = await requireUser();
  const walletId = String(formData.get("walletId") ?? "");
  const toWalletId = String(formData.get("toWalletId") ?? "");
  const amount = String(formData.get("amount") ?? "").replace(/\D/g, "").replace(/^0+/, "");
  const dateStr = String(formData.get("date") ?? "");
  const date = new Date(dateStr);
  const note = String(formData.get("note") ?? "").trim() || null;

  if (!/^[1-9]\d*$/.test(amount)) {
    return { ok: false as const, error: "Nominal transfer harus lebih dari Rp 0." };
  }
  if (Number.isNaN(date.getTime())) {
    return { ok: false as const, error: "Tanggal transfer tidak valid." };
  }
  if (!walletId || !toWalletId || walletId === toWalletId) {
    return { ok: false as const, error: "Dompet asal dan tujuan harus berbeda." };
  }

  const [source, target] = await Promise.all([
    prisma.wallet.findFirst({ where: { id: walletId, userId: user.id }, select: { id: true } }),
    prisma.wallet.findFirst({ where: { id: toWalletId, userId: user.id }, select: { id: true } }),
  ]);

  if (!source || !target) {
    return { ok: false as const, error: "Dompet tidak ditemukan." };
  }

  await prisma.transaction.create({
    data: {
      userId: user.id,
      type: "TRANSFER",
      walletId: source.id,
      toWalletId: target.id,
      categoryId: null,
      amount: BigInt(amount),
      date,
      note,
    },
  });

  revalidateWalletRoutes();
  return { ok: true as const };
}
