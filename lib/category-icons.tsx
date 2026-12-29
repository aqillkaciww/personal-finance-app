export type CategoryIconKey =
  | "utensils"
  | "coffee"
  | "car"
  | "bag"
  | "receipt"
  | "home"
  | "heart"
  | "gamepad"
  | "graduation"
  | "phone"
  | "plane"
  | "gift"
  | "banknote"
  | "shapes";

export const EXPENSE_CATEGORY_ICONS: { key: CategoryIconKey; label: string }[] = [
  { key: "utensils", label: "Makan" },
  { key: "coffee", label: "Kopi" },
  { key: "car", label: "Transport" },
  { key: "bag", label: "Belanja" },
  { key: "receipt", label: "Tagihan" },
  { key: "home", label: "Rumah" },
  { key: "phone", label: "Internet" },
  { key: "heart", label: "Kesehatan" },
  { key: "gamepad", label: "Hiburan" },
  { key: "graduation", label: "Edukasi" },
  { key: "plane", label: "Travel" },
  { key: "gift", label: "Hadiah" },
  { key: "shapes", label: "Lainnya" },
];

const ALL_ICON_KEYS = new Set<string>([
  ...EXPENSE_CATEGORY_ICONS.map((item) => item.key),
  "banknote",
]);

export function isCategoryIconKey(value: string): value is CategoryIconKey {
  return ALL_ICON_KEYS.has(value);
}

export function inferCategoryIconKey(name: string, type?: string): CategoryIconKey {
  const lower = name.toLocaleLowerCase("id-ID");

  if (lower.includes("kopi") || lower.includes("cafe") || lower.includes("coffee") || lower.includes("teh") || lower.includes("nescafe")) {
    return "coffee";
  }
  if (lower.includes("makan") || lower.includes("minum") || lower.includes("kuliner") || lower.includes("food") || lower.includes("kebutuhan")) {
    return "utensils";
  }
  if (lower.includes("transport") || lower.includes("bensin") || lower.includes("ojek") || lower.includes("grab") || lower.includes("gojek") || lower.includes("mobil") || lower.includes("motor") || lower.includes("parkir") || lower.includes("tol")) {
    return "car";
  }
  if (lower.includes("belanja") || lower.includes("shop") || lower.includes("mart") || lower.includes("baju")) {
    return "bag";
  }
  if (lower.includes("tagihan") || lower.includes("utilitas") || lower.includes("listrik") || lower.includes("air") || lower.includes("cicilan") || lower.includes("langganan")) {
    return "receipt";
  }
  if (lower.includes("rumah") || lower.includes("sewa") || lower.includes("kost") || lower.includes("kos")) {
    return "home";
  }
  if (lower.includes("internet") || lower.includes("wifi") || lower.includes("pulsa") || lower.includes("kuota") || lower.includes("hp")) {
    return "phone";
  }
  if (lower.includes("sehat") || lower.includes("obat") || lower.includes("dokter") || lower.includes("klinik") || lower.includes("gym")) {
    return "heart";
  }
  if (lower.includes("hiburan") || lower.includes("game") || lower.includes("nonton") || lower.includes("bioskop") || lower.includes("musik")) {
    return "gamepad";
  }
  if (lower.includes("edukasi") || lower.includes("buku") || lower.includes("kursus") || lower.includes("kuliah") || lower.includes("sekolah")) {
    return "graduation";
  }
  if (lower.includes("travel") || lower.includes("liburan") || lower.includes("wisata") || lower.includes("tiket") || lower.includes("hotel")) {
    return "plane";
  }
  if (lower.includes("hadiah") || lower.includes("kado") || lower.includes("donasi") || lower.includes("amal") || lower.includes("sedekah")) {
    return "gift";
  }
  if (
    type === "INCOME" ||
    lower.includes("gaji") ||
    lower.includes("honor") ||
    lower.includes("bonus") ||
    lower.includes("proyek") ||
    lower.includes("freelance") ||
    lower.includes("dividen") ||
    lower.includes("invest")
  ) {
    return "banknote";
  }

  return "shapes";
}

export function CategoryIcon({
  icon,
  name = "",
  type,
  className = "size-5 shrink-0",
}: {
  icon?: string | null;
  name?: string;
  type?: string;
  className?: string;
}) {
  const key = icon && isCategoryIconKey(icon) ? icon : inferCategoryIconKey(name, type);

  const paths: Record<CategoryIconKey, React.ReactNode> = {
    utensils: (
      <path d="M7 3v7M4 3v5a3 3 0 006 0V3M7 10v11M18 3v18M18 3c-2.2 0-3.5 2-3.5 5.5S15.8 14 18 14" />
    ),
    coffee: (
      <>
        <path d="M17 8h1a3 3 0 010 6h-1" />
        <path d="M4 8h13v6a5 5 0 01-5 5H9a5 5 0 01-5-5V8z" />
        <path d="M7 4v1M10.5 4v1M14 4v1" />
      </>
    ),
    car: (
      <>
        <path d="M5 13l2-5a2 2 0 011.9-1.3h6.2A2 2 0 0117 8l2 5" />
        <rect x="4" y="13" width="16" height="5" rx="2" />
        <path d="M7 18v1.5M17 18v1.5M8 15.5h.01M16 15.5h.01" />
      </>
    ),
    bag: (
      <>
        <path d="M6 8h12l1 12H5L6 8z" />
        <path d="M9 8a3 3 0 016 0" />
      </>
    ),
    receipt: (
      <>
        <rect x="5" y="3" width="14" height="18" rx="2" />
        <path d="M8.5 8h7M8.5 12h7M8.5 16h4" />
      </>
    ),
    home: <path d="m3 10.5 9-7 9 7V19a2 2 0 01-2 2h-4v-6H9v6H5a2 2 0 01-2-2z" />,
    phone: (
      <>
        <rect x="6" y="3" width="12" height="18" rx="2" />
        <path d="M11 18h2" />
      </>
    ),
    heart: (
      <path d="M12 20s-7-4.6-9-8.7C1.5 8.1 3.7 4.5 7.4 4.5c2 0 3.5 1 4.6 2.6 1.1-1.6 2.6-2.6 4.6-2.6 3.7 0 5.9 3.6 4.4 6.8C19 15.4 12 20 12 20z" />
    ),
    gamepad: (
      <>
        <rect x="3" y="7" width="18" height="10" rx="5" />
        <path d="M8 10v4M6 12h4M15.5 11h.01M17.5 13h.01" />
      </>
    ),
    graduation: (
      <>
        <path d="m3 9 9-4 9 4-9 4-9-4z" />
        <path d="M7 11v4.5c0 1.4 2.2 2.5 5 2.5s5-1.1 5-2.5V11" />
      </>
    ),
    plane: (
      <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
    ),
    gift: (
      <>
        <rect x="3" y="8" width="18" height="4" rx="1" />
        <path d="M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7M12 8v13" />
        <path d="M12 8H8.5a2 2 0 110-4C11 4 12 8 12 8zM12 8h3.5a2 2 0 100-4C13 4 12 8 12 8z" />
      </>
    ),
    banknote: (
      <>
        <rect x="3" y="6" width="18" height="12" rx="2" />
        <circle cx="12" cy="12" r="2.5" />
        <path d="M7 12h.01M17 12h.01" />
      </>
    ),
    shapes: (
      <>
        <path d="m12 4 3.5 6h-7z" />
        <rect x="4.5" y="13.5" width="5.5" height="5.5" rx="1" />
        <circle cx="16.8" cy="16.2" r="2.8" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
    >
      {paths[key]}
    </svg>
  );
}
