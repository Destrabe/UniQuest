"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCompare } from "../context/compareContext";

export default function CompareFloatingBar() {
  const router = useRouter();
  const pathname = usePathname();
  const { selectedIds, clearCompare } = useCompare();

  if (selectedIds.length === 0 || pathname === "/comparar") {
    return null;
  }

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-white/95 backdrop-blur-xs rounded-2xl border border-slate-200/90 px-5 py-2.5 shadow-[0_14px_38px_rgba(15,23,42,0.12)] flex items-center gap-4 whitespace-nowrap">
      <span className="text-[13px] font-medium text-slate-600">
        Comparando{" "}
        <strong className="font-bold text-slate-950">
          {selectedIds.length}/3
        </strong>
      </span>

      <button
        type="button"
        onClick={() => router.push(`/comparar?ids=${selectedIds.join(",")}`)}
        className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xs cursor-pointer"
      >
        Ver comparación
      </button>

      <button
        type="button"
        onClick={clearCompare}
        className="px-2 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
      >
        Limpiar
      </button>
    </div>
  );
}
