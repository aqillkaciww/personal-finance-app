"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";

export async function createCategory(formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  const type = String(formData.get("type"));

  if (!name) return;
  if (type !== "INCOME" && type !== "EXPENSE") return;

  await prisma.category.create({ data: { userId: user.id, name, type } });
  revalidatePath("/categories");
}

export async function deleteCategory(id: string) {
  const user = await requireUser();
  await prisma.category.deleteMany({
    where: { id, userId: user.id, transactions: { none: {} } },
  });
  revalidatePath("/categories");
}