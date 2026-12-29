import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { CategoriesView } from "@/components/categories-view";

const zero = BigInt(0);

async function CategoriesContent() {
  const user = await requireUser();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const start = new Date(`${today.slice(0, 7)}-01`);
  const end = new Date(start);
  end.setUTCMonth(end.getUTCMonth() + 1);

  const [categories, monthSums] = await Promise.all([
    prisma.category.findMany({
      where: { userId: user.id },
      include: { _count: { select: { transactions: true } } },
      orderBy: [{ type: "asc" }, { name: "asc" }],
    }),
    prisma.transaction.groupBy({
      by: ["categoryId"],
      where: {
        userId: user.id,
        categoryId: { not: null },
        date: { gte: start, lt: end },
      },
      _sum: { amount: true },
    }),
  ]);

  const spentMap = new Map<string, bigint>();
  for (const row of monthSums) {
    if (row.categoryId) {
      spentMap.set(row.categoryId, row._sum.amount ?? zero);
    }
  }

  const totalBudget = categories.reduce(
    (sum, category) => (category.type === "EXPENSE" && category.budget ? sum + category.budget : sum),
    zero,
  );

  return (
    <CategoriesView
      totalBudget={totalBudget.toString()}
      categories={categories.map((category) => ({
        id: category.id,
        name: category.name,
        type: category.type,
        budget: category.budget ? category.budget.toString() : null,
        icon: category.icon,
        spent: (spentMap.get(category.id) ?? zero).toString(),
        txCount: category._count.transactions,
      }))}
    />
  );
}

export default function CategoriesPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto min-h-screen w-full max-w-[390px] bg-[#0f0f11] px-5 py-8 text-[#a0a0a8]">
          Memuat kategori...
        </main>
      }
    >
      <CategoriesContent />
    </Suspense>
  );
}
