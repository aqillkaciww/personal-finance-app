"use client";

import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await authClient.signOut();
    router.push("/login");
  }

  return (
    <button
      type="button"
      aria-label="Keluar"
      title="Keluar"
      onClick={logout}
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[#1a1a1e] text-[#a0a0a8] transition hover:bg-[#232328] hover:text-[#f4f4f6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#b4c5ff]"
    >
      <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M10 17l5-5-5-5M15 12H3" />
        <path d="M12 3h6a2 2 0 012 2v14a2 2 0 01-2 2h-6" />
      </svg>
    </button>
  );
}