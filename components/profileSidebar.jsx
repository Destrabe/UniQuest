"use client";

export default function ProfileSidebar({
  alias,
  initials,
  subtitle,
  activeTab,
  onSelectTab,
  reviewsCount,
  favoritesCount,
}) {
  const navItems = [
    { id: "profile", label: "Mi perfil", count: null },
    { id: "reviews", label: "Mis reseñas", count: reviewsCount },
    { id: "favorites", label: "Favoritos", count: favoritesCount },
  ];

  return (
    <aside className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
      <div>
        <div className="w-12 h-12 rounded-full bg-linear-to-br from-indigo-600 to-violet-600 text-white font-bold text-sm flex items-center justify-center">
          {initials}
        </div>

        <p className="text-sm font-bold text-slate-950 mt-3 truncate">
          {alias}
        </p>
        <p className="text-xs font-normal text-slate-400 mt-0.5">{subtitle}</p>
      </div>

      <nav className="mt-5 flex flex-col gap-1.5" aria-label="Menú de perfil">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-[13px] transition-all cursor-pointer ${
                isActive
                  ? "bg-linear-to-r from-indigo-600 to-violet-600 text-white font-semibold shadow-xs"
                  : "text-slate-600 font-medium hover:bg-slate-50 hover:text-slate-950"
              }`}
            >
              <span>{item.label}</span>

              {item.count !== null && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-indigo-50 text-indigo-600"
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
