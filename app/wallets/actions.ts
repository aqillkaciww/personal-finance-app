"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { redirect } from "next/navigation";

export async function createWallet(formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type"));
  const balance = String(formData.get("balance") || "0");

  if (!name || !["Tunai", "Bank", "E-Wallet"].includes(type) || !/^\d+$/.test(balance)) return;

  await prisma.wallet.create({
    data: { userId: user.id, name, type, initialBalance: BigInt(balance) },
  });
  revalidatePath("/wallets");
}

export async function deleteWallet(id: string) {
  const user = await requireUser();
  await prisma.wallet.deleteMany({
    where: { id, userId: user.id, outgoing: { none: {} }, incoming: { none: {} } },
  });
  revalidatePath("/wallets");
}

export async function updateWallet(id: string, formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type"));
  const balance = String(formData.get("balance") || "0");

  if (!name || !["Tunai", "Bank", "E-Wallet"].includes(type) || !/^\d+$/.test(balance)) return;

  await prisma.wallet.updateMany({
    where: { id, userId: user.id },
    data: { name, type, initialBalance: BigInt(balance) },
  });
  revalidatePath("/wallets");
  redirect("/wallets");
}