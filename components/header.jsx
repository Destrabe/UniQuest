"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/explore", label: "Explorar" },
  { href: "/about", label: "Acerca de" },
];

export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-xs border-b border-slate-100">
      <div className="relative w-full px-4 h-15 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 text-slate-950">
          <svg className="w-7 h-7 text-indigo-600" aria-hidden="true">
            <use href="/sprite.svg#icon-logo" />
          </svg>
          <span className="text-lg font-bold tracking-[-0.03em]">UniQuest</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 md:absolute md:left-1/2 md:-translate-x-1/2">
          {navLinks.map(({ href, label }) => {
            const isActive = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`relative py-2 text-sm transition-colors ${
                  isActive
                    ? 'font-semibold text-indigo-600 after:content-[""] after:absolute after:left-0 after:-bottom-1 after:w-full after:h-0.5 after:bg-indigo-600 after:rounded-full'
                    : "font-medium text-slate-500 hover:text-slate-950"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-5">
          <Link
            href="/login"
            className="text-sm font-semibold text-slate-800 hover:text-indigo-600 transition-colors"
          >
            Iniciar sesión
          </Link>

          <Link
            href="/registro"
            className="px-4 py-2 text-sm font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 rounded-lg hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xs"
          >
            Registrarse
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden p-2 rounded-md text-slate-700 hover:bg-slate-100"
          aria-label="Abrir menú"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            viewBox="0 0 24 24"
          >
            {menuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
          <nav className="flex flex-col space-y-2">
            {navLinks.map(({ href, label }) => {
              const isActive = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className={`text-sm py-1.5 ${
                    isActive
                      ? "font-semibold text-indigo-600"
                      : "font-medium text-slate-500"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2.5">
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="py-2 text-center text-sm font-semibold text-slate-800 hover:text-indigo-600"
            >
              Iniciar sesión
            </Link>

            <Link
              href="/registro"
              onClick={() => setMenuOpen(false)}
              className="py-2.5 text-center text-sm font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 rounded-lg hover:from-indigo-700 hover:to-violet-700 transition-all"
            >
              Registrarse
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
