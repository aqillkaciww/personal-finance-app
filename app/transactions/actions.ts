"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

async function readForm(userId: string, formData: FormData) {
  const type = String(formData.get("type"));
  const walletId = String(formData.get("walletId") ?? "");
  const toWalletId = String(formData.get("toWalletId") ?? "");
  const categoryId = String(formData.get("categoryId") ?? "");
  const amount = String(formData.get("amount") ?? "");
  const date = new Date(String(formData.get("date")));
  const note = String(formData.get("note") ?? "").trim() || null;

  if (type !== "INCOME" && type !== "EXPENSE" && type !== "TRANSFER") return null;
  if (!/^[1-9]\d*$/.test(amount) || Number.isNaN(date.getTime())) return null;

  const wallet = await prisma.wallet.findFirst({ where: { id: walletId, userId } });
  if (!wallet) return null;

  if (type === "TRANSFER") {
    const target = await prisma.wallet.findFirst({ where: { id: toWalletId, userId } });
    if (!target || target.id === wallet.id) return null;
  } else {
    const category = await prisma.category.findFirst({ where: { id: categoryId, userId, type } });
    if (!category) return null;
  }

  return {
    type: type as "INCOME" | "EXPENSE" | "TRANSFER",
    walletId,
    toWalletId: type === "TRANSFER" ? toWalletId : null,
    categoryId: type === "TRANSFER" ? null : categoryId,
    amount: BigInt(amount),
    date,
    note,
  };
}

export async function createTransaction(formData: FormData) {
  const user = await requireUser();
  const data = await readForm(user.id, formData);
  if (!data) return;

  await prisma.transaction.create({ data: { ...data, userId: user.id } });
  revalidatePath("/transactions");
  redirect("/transactions");
}

export async function updateTransaction(id: string, formData: FormData) {
  const user = await requireUser();
  const data = await readForm(user.id, formData);
  if (!data) return;

  await prisma.transaction.updateMany({ where: { id, userId: user.id }, data });
  revalidatePath("/transactions");
  redirect("/transactions");
}

export async function deleteTransaction(id: string) {
  const user = await requireUser();
  await prisma.transaction.deleteMany({ where: { id, userId: user.id } });
  revalidatePath("/transactions");
  redirect("/transactions");
}