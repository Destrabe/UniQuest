"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCompare } from "../context/compareContext";

const popularCourses = ["Programación I", "Base de Datos", "Matemáticas"];

const features = [
  {
    title: "Califica docentes",
    description: "Tu identidad siempre permanece privada.",
    linkText: "Calificar",
    href: "/explore",
    icon: "icon-star",
    gradient: "from-indigo-500 to-violet-600",
  },
  {
    title: "Lee reseñas",
    description: "Información útil de estudiantes verificados.",
    linkText: "Leer reseñas",
    href: "/explore",
    icon: "icon-chat",
    gradient: "from-amber-400 to-orange-500",
  },
  {
    title: "Compara y decide",
    description: "Hasta tres docentes del mismo curso.",
    linkText: "Comparar",
    href: "/comparar",
    icon: "icon-compare",
    gradient: "from-emerald-400 to-teal-500",
  },
];

const featuredProfessors = [
  {
    id: 1,
    initials: "AT",
    name: "Ana Torres",
    course: "Matemáticas",
    faculty: "Ingeniería",
    facultyStyle: "bg-indigo-50 text-indigo-600",
    avatarGradient: "from-indigo-500 to-violet-600",
    rating: "4.8",
    reviews: 32,
  },
  {
    id: 2,
    initials: "LP",
    name: "Lucía Paredes",
    course: "Anatomía Humana",
    faculty: "Ciencias de la Salud",
    facultyStyle: "bg-rose-50 text-rose-600",
    avatarGradient: "from-rose-500 to-pink-600",
    rating: "4.7",
    reviews: 29,
  },
  {
    id: 3,
    initials: "LR",
    name: "Luis Rojas",
    course: "Programación I",
    faculty: "Ingeniería",
    facultyStyle: "bg-indigo-50 text-indigo-600",
    avatarGradient: "from-indigo-500 to-violet-600",
    rating: "4.6",
    reviews: 18,
  },
];

function StarRow() {
  return (
    <div
      className="flex items-center gap-0.5 text-[#f59e0b]"
      aria-label="5 estrellas"
    >
      {[...Array(5)].map((_, i) => (
        <svg key={i} className="w-3 h-3" aria-hidden="true">
          <use href="/sprite.svg#icon-star-filled" />
        </svg>
      ))}
    </div>
  );
}

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const { selectedIds, toggleCompare } = useCompare();

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      router.push("/explore");
      return;
    }
    router.push(`/explore?q=${encodeURIComponent(trimmed)}`);
  };

  const handleToggleCompare = (e, id) => {
    e.stopPropagation();
    toggleCompare(id);
  };

  return (
    <div className="w-full bg-white">
      <section className="relative w-full min-h-[calc(100vh-60px)] flex items-center overflow-hidden bg-linear-to-b from-[#f3f2ff] via-[#f8f9ff] to-white py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-1/4 w-130 h-130 rounded-full bg-indigo-200/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-12 w-105 h-70 rounded-full bg-sky-100/70 blur-3xl"
        />

        <div className="relative w-full max-w-285 mx-auto px-6 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-block px-3.5 py-1 rounded-full bg-indigo-100/80 text-indigo-600 text-xs font-semibold tracking-wider uppercase">
              COMUNIDAD UTP
            </span>

            <h1 className="text-4xl sm:text-[54px] font-extrabold text-slate-950 tracking-[-0.04em] leading-[1.06] max-w-115">
              Tu opinión también mejora la universidad
            </h1>

            <p className="text-[15px] font-normal text-slate-500 leading-relaxed max-w-110">
              Descubre, evalúa y comparte tu experiencia sobre los docentes de
              tu universidad con total anonimato.
            </p>

            <form
              onSubmit={handleSearch}
              className="flex items-center bg-white rounded-2xl p-1.5 shadow-[0_8px_30px_rgba(15,23,42,0.05)] border border-slate-200/80 max-w-120 focus-within:border-indigo-400 transition-colors"
            >
              <svg
                className="w-4 h-4 text-slate-400 ml-3 shrink-0"
                aria-hidden="true"
              >
                <use href="/sprite.svg#icon-search" />
              </svg>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar docente o curso..."
                className="w-full px-3 py-2 text-sm font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
              />
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all shrink-0 cursor-pointer"
              >
                Buscar
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-normal text-slate-400 mr-0.5">
                Populares:
              </span>
              {popularCourses.map((course) => (
                <Link
                  key={course}
                  href={`/explore?q=${encodeURIComponent(course)}`}
                  className="px-3.5 py-1 rounded-full bg-white border border-slate-200/90 text-xs font-medium text-indigo-600 shadow-2xs hover:border-indigo-300 hover:bg-indigo-50/40 transition-colors"
                >
                  {course}
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center lg:justify-end">
            <div className="relative w-85 h-85 sm:w-102.5 sm:h-102.5 flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-indigo-100/50 border border-indigo-200/50 flex items-center justify-center p-7 sm:p-8">
                <div className="w-full h-full rounded-full bg-linear-to-br from-[#6366f1] via-[#5b46e8] to-[#7c3aed] shadow-[0_24px_60px_rgba(99,102,241,0.28)] flex items-center justify-center">
                  <svg className="w-48 h-48 sm:w-56 sm:h-56" aria-hidden="true">
                    <use href="/sprite.svg#icon-cap-hero" />
                  </svg>
                </div>
              </div>

              <div className="absolute top-4 -right-2 sm:-right-6 bg-white rounded-xl px-4 py-2.5 shadow-[0_10px_28px_rgba(15,23,42,0.08)] border border-slate-100">
                <StarRow />
                <p className="text-xs font-semibold text-slate-900 mt-1">
                  4.8{" "}
                  <span className="font-normal text-slate-500">
                    · 1,240 reseñas verificadas
                  </span>
                </p>
              </div>

              <div className="absolute bottom-8 -left-2 sm:-left-10 bg-white rounded-xl px-4 py-3 shadow-[0_10px_28px_rgba(15,23,42,0.08)] border border-slate-100 max-w-53.75">
                <StarRow />
                <p className="text-xs font-semibold text-slate-800 mt-1.5">
                  Explica con ejemplos claros.
                </p>
                <p className="text-xs font-normal text-slate-400 mt-0.5">
                  Estudiante verificado
                </p>
              </div>

              <div className="absolute bottom-1 right-0 sm:-right-4 bg-white rounded-xl px-3.5 py-2 shadow-[0_10px_28px_rgba(15,23,42,0.08)] border border-slate-100 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                <span className="text-xs font-semibold text-slate-700">
                  Anónimo y verificado
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="max-w-285 mx-auto px-6 sm:px-8 pt-6 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {features.map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_28px_rgba(15,23,42,0.07)] hover:border-indigo-200/80 transition-all flex flex-col justify-between"
            >
              <div>
                <div
                  className={`w-11 h-11 rounded-xl bg-linear-to-br ${item.gradient} text-white flex items-center justify-center shadow-xs`}
                >
                  <svg className="w-5 h-5" aria-hidden="true">
                    <use href={`/sprite.svg#${item.icon}`} />
                  </svg>
                </div>

                <h2 className="text-[15px] font-bold tracking-[-0.02em] text-slate-950 mt-4">
                  {item.title}
                </h2>
                <p className="text-[13px] font-normal text-slate-500 mt-1 leading-relaxed">
                  {item.description}
                </p>
              </div>

              <Link
                href={item.href}
                className="inline-flex items-center gap-1 text-[13px] font-semibold text-indigo-600 hover:text-indigo-700 mt-5 transition-colors"
              >
                <span>{item.linkText}</span>
                <svg className="w-3.5 h-3.5" aria-hidden="true">
                  <use href="/sprite.svg#icon-chevron-right" />
                </svg>
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-285 mx-auto px-6 sm:px-8 pt-8 pb-24">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold tracking-[-0.02em] text-slate-950">
            Docentes destacados
          </h2>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-[13px] font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
          >
            <span>Ver todos</span>
            <svg className="w-3.5 h-3.5" aria-hidden="true">
              <use href="/sprite.svg#icon-chevron-right" />
            </svg>
          </Link>
        </div>

        <div className="flex flex-col gap-3.5">
          {featuredProfessors.map((prof) => {
            const isSelected = selectedIds.includes(prof.id);

            return (
              <div
                key={prof.id}
                onClick={() => router.push(`/docente/${prof.id}`)}
                className={`group bg-white rounded-2xl border px-4 sm:px-5 py-4 transition-all flex items-center justify-between gap-4 cursor-pointer ${
                  isSelected
                    ? "border-indigo-300 shadow-[0_6px_20px_rgba(99,102,241,0.08)]"
                    : "border-slate-200/80 shadow-[0_2px_10px_rgba(15,23,42,0.02)] hover:border-indigo-300 hover:shadow-[0_6px_20px_rgba(99,102,241,0.08)]"
                }`}
              >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-full bg-linear-to-br ${prof.avatarGradient} text-white font-semibold text-sm flex items-center justify-center shrink-0`}
                  >
                    {prof.initials}
                  </div>

                  <div className="min-w-0">
                    <h3 className="text-[15px] font-bold tracking-[-0.02em] text-slate-950 truncate">
                      {prof.name}
                    </h3>
                    <p className="text-[13px] font-normal text-slate-500 truncate">
                      {prof.course}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 mt-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-md text-xs font-semibold ${prof.facultyStyle}`}
                      >
                        {prof.faculty}
                      </span>

                      <div className="flex items-center gap-1 text-xs">
                        <svg
                          className="w-3.5 h-3.5 text-[#f59e0b]"
                          aria-hidden="true"
                        >
                          <use href="/sprite.svg#icon-star-filled" />
                        </svg>
                        <span className="font-semibold text-slate-800">
                          {prof.rating}
                        </span>
                        <span className="font-normal text-slate-400">
                          · {prof.reviews} reseñas
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => handleToggleCompare(e, prof.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-indigo-50/70 border-indigo-300 text-indigo-600"
                        : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    <svg className="w-3.5 h-3.5" aria-hidden="true">
                      <use
                        href={`/sprite.svg#${
                          isSelected ? "icon-check-square" : "icon-square"
                        }`}
                      />
                    </svg>
                    <span>Comparar</span>
                  </button>

                  <svg
                    className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 transition-colors hidden sm:block"
                    aria-hidden="true"
                  >
                    <use href="/sprite.svg#icon-chevron-right" />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
