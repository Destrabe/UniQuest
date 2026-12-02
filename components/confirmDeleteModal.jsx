"use client";

export default function ConfirmDeleteModal({
  isOpen,
  title = "¿Estás seguro de eliminar tu reseña?",
  description = "Esta acción no se puede deshacer y recalculará la calificación promedio del docente.",
  itemSummary = "",
  confirmLabel = "Sí, eliminar",
  loading = false,
  onCancel,
  onConfirm,
}) {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4"
    >
      <div className="w-full max-w-100 bg-white text-slate-900 rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.18)] border border-slate-100 overflow-hidden">
        <div className="h-1.5 w-full bg-linear-to-r from-rose-500 to-red-600" />

        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-3">
            <div className="w-11 h-11 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center text-lg font-extrabold shrink-0">
              !
            </div>

            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              aria-label="Cerrar alerta"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-50 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" aria-hidden="true">
                <use href="/sprite.svg#icon-close" />
              </svg>
            </button>
          </div>

          <h2
            id="confirm-delete-title"
            className="text-lg font-extrabold text-slate-950 tracking-[-0.02em] mt-4"
          >
            {title}
          </h2>

          <p className="text-[13px] font-normal text-slate-500 mt-1.5 leading-relaxed">
            {description}
          </p>

          {itemSummary && (
            <div className="mt-3.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-xs font-semibold text-slate-700 truncate">
              {itemSummary}
            </div>
          )}

          <div className="mt-6 flex items-center justify-end gap-2.5">
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={onConfirm}
              className="px-4 py-2.5 rounded-xl bg-linear-to-r from-rose-600 to-red-600 hover:from-rose-700 hover:to-red-700 text-xs font-semibold text-white disabled:opacity-60 transition-all shadow-xs cursor-pointer"
            >
              {loading ? "Eliminando..." : confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
