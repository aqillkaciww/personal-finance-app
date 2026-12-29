import { Suspense } from "react";
import { Field } from "@/components/field";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/session";
import { createCategory, deleteCategory } from "./actions";

async function CategoryList() {
  const user = await requireUser();
  const categories = await prisma.category.findMany({
    where: { userId: user.id },
    orderBy: [{ type: "asc" }, { name: "asc" }],
  });

  if (categories.length === 0) return <p>Belum ada kategori.</p>;

  return (
    <ul className="space-y-2">
      {categories.map((c) => (
        <li key={c.id} className="flex justify-between rounded border p-3">
          <span>{c.name} ({c.type === "INCOME" ? "Pemasukan" : "Pengeluaran"})</span>
          <form action={deleteCategory.bind(null, c.id)}>
            <button className="text-red-500">Hapus</button>
          </form>
        </li>
      ))}
    </ul>
  );
}

export default function CategoriesPage() {
  const input = "w-full rounded border p-2";

  return (
    <main className="mx-auto max-w-lg space-y-6 p-4">
      <h1 className="text-2xl font-bold">Kategori</h1>

      <form action={createCategory} className="space-y-4">
        <Field label="Nama kategori" hint="Contoh: Makan, Transport, Gaji">
          <input name="name" required className={input} />
        </Field>
        <Field label="Jenis" hint="Uang keluar atau uang masuk">
          <select name="type" className={input}>
            <option value="EXPENSE">Pengeluaran</option>
            <option value="INCOME">Pemasukan</option>
          </select>
        </Field>
        <button className="rounded bg-blue-600 px-4 py-2 text-white">Tambah</button>
      </form>

      <Suspense fallback={<p>Memuat...</p>}>
        <CategoryList />
      </Suspense>
    </main>
  );
}