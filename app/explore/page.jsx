"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCompare } from "../../context/compareContext";
import { facultiesList } from "../../firebase/constants";
import { getAllTeachers } from "../../firebase/teacherService";

const faculties = ["Todas", ...facultiesList];

function normalizeText(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";

  const [professorsData, setProfessorsData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(initialQuery);
  const [selectedFaculty, setSelectedFaculty] = useState("Todas");
  const [selectedCourse, setSelectedCourse] = useState("Todos");
  const [sortBy, setSortBy] = useState("rating");
  const { selectedIds, toggleCompare } = useCompare();

  useEffect(() => {
    let active = true;
    getAllTeachers()
      .then((data) => {
        if (active) setProfessorsData(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const isCourseEnabled = selectedFaculty !== "Todas";

  const availableCourses = useMemo(() => {
    if (!isCourseEnabled) return ["Todos"];
    const courses = professorsData
      .filter((prof) => prof.faculty === selectedFaculty)
      .map((prof) => prof.course);
    return ["Todos", ...Array.from(new Set(courses))];
  }, [professorsData, selectedFaculty, isCourseEnabled]);

  const filteredProfessors = useMemo(() => {
    const cleanQuery = normalizeText(query.trim());

    return professorsData
      .filter((prof) => {
        const matchesQuery =
          !cleanQuery ||
          normalizeText(prof.name).includes(cleanQuery) ||
          normalizeText(prof.course).includes(cleanQuery);

        const matchesFaculty =
          selectedFaculty === "Todas" || prof.faculty === selectedFaculty;

        const matchesCourse =
          !isCourseEnabled ||
          selectedCourse === "Todos" ||
          prof.course === selectedCourse;

        return matchesQuery && matchesFaculty && matchesCourse;
      })
      .sort((a, b) => {
        if (sortBy === "reviews") return b.reviewsCount - a.reviewsCount;
        if (sortBy === "name") return a.name.localeCompare(b.name);
        return b.rating - a.rating;
      });
  }, [
    professorsData,
    query,
    selectedFaculty,
    selectedCourse,
    sortBy,
    isCourseEnabled,
  ]);

  const handleFacultyChange = (value) => {
    setSelectedFaculty(value);
    setSelectedCourse("Todos");
  };

  const handleResetFilters = () => {
    setQuery("");
    setSelectedFaculty("Todas");
    setSelectedCourse("Todos");
    setSortBy("rating");
  };

  const handleToggleCompare = (e, id) => {
    e.stopPropagation();
    toggleCompare(id);
  };

  return (
    <div className="w-full min-h-[calc(100vh-130px)] bg-linear-to-b from-[#f8f9ff] via-white to-white">
      <div className="max-w-285 mx-auto px-6 sm:px-8 pt-10 pb-24">
        <div>
          <span className="block text-xs font-semibold tracking-wider uppercase text-indigo-600">
            DIRECTORIO ACADÉMICO
          </span>
          <h1 className="text-3xl sm:text-[36px] font-extrabold text-slate-950 tracking-[-0.04em] leading-[1.1] mt-1.5">
            Explorar docentes
          </h1>
        </div>

        <div className="mt-6 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar docente o curso..."
            className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-200/90 text-[13px] font-normal text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400 transition-colors"
          />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div>
              <label
                htmlFor="filter-faculty"
                className="block text-xs font-semibold text-slate-800 mb-1.5"
              >
                Facultad
              </label>
              <div className="relative">
                <select
                  id="filter-faculty"
                  value={selectedFaculty}
                  onChange={(e) => handleFacultyChange(e.target.value)}
                  className="w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl bg-white border border-slate-200/90 text-[13px] font-normal text-slate-800 focus:outline-none focus:border-indigo-400 transition-colors cursor-pointer"
                >
                  {faculties.map((faculty) => (
                    <option key={faculty} value={faculty}>
                      {faculty}
                    </option>
                  ))}
                </select>
                <svg
                  className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                >
                  <use href="/sprite.svg#icon-chevron-down" />
                </svg>
              </div>
            </div>

            <div>
              <label
                htmlFor="filter-course"
                className="block text-xs font-semibold text-slate-800 mb-1.5"
              >
                Curso
              </label>
              <div className="relative">
                <select
                  id="filter-course"
                  value={selectedCourse}
                  onChange={(e) => setSelectedCourse(e.target.value)}
                  disabled={!isCourseEnabled}
                  className={`w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl border text-[13px] font-normal transition-colors focus:outline-none ${
                    isCourseEnabled
                      ? "bg-white border-slate-200/90 text-slate-800 focus:border-indigo-400 cursor-pointer"
                      : "bg-slate-50/90 border-slate-200/70 text-slate-400 cursor-not-allowed"
                  }`}
                >
                  {availableCourses.map((course) => (
                    <option key={course} value={course}>
                      {course}
                    </option>
                  ))}
                </select>
                <svg
                  className={`w-4 h-4 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 ${
                    isCourseEnabled ? "text-slate-500" : "text-slate-300"
                  }`}
                  aria-hidden="true"
                >
                  <use href="/sprite.svg#icon-chevron-down" />
                </svg>
              </div>
            </div>

            <div>
              <label
                htmlFor="filter-sort"
                className="block text-xs font-semibold text-slate-800 mb-1.5"
              >
                Ordenar por
              </label>
              <div className="relative">
                <select
                  id="filter-sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl bg-white border border-slate-200/90 text-[13px] font-normal text-slate-800 focus:outline-none focus:border-indigo-400 transition-colors cursor-pointer"
                >
                  <option value="rating">Mejor calificados</option>
                  <option value="reviews">Más reseñas</option>
                  <option value="name">Nombre (A-Z)</option>
                </select>
                <svg
                  className="w-4 h-4 text-slate-500 pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                >
                  <use href="/sprite.svg#icon-chevron-down" />
                </svg>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-normal text-slate-400">
              {isCourseEnabled
                ? `Mostrando ${filteredProfessors.length} docente${
                    filteredProfessors.length === 1 ? "" : "s"
                  } en ${selectedFaculty}.`
                : "Selecciona una facultad para habilitar cursos."}
            </p>

            {(query ||
              selectedFaculty !== "Todas" ||
              selectedCourse !== "Todos") && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3.5">
          {loading ? (
            [1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-22 rounded-2xl border border-slate-200/80 bg-slate-50/70 animate-pulse"
              />
            ))
          ) : filteredProfessors.length > 0 ? (
            filteredProfessors.map((prof) => {
              const isSelected = selectedIds.includes(String(prof.id));

              return (
                <div
                  key={prof.id}
                  onClick={() => router.push(`/teacher/${prof.id}`)}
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
                      <h2 className="text-[15px] font-bold tracking-[-0.02em] text-slate-950 truncate">
                        {prof.name}
                      </h2>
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
                            {prof.rating.toFixed(1)}
                          </span>
                          <span className="font-normal text-slate-400">
                            · {prof.reviewsCount} reseñas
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
            })
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-10 text-center">
              <p className="text-[15px] font-bold text-slate-900">
                No se encontraron docentes
              </p>
              <p className="text-[13px] font-normal text-slate-500 mt-1">
                Prueba con otro nombre, curso o cambia la facultad seleccionada.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-4 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all cursor-pointer"
              >
                Restablecer búsqueda
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="w-full min-h-screen bg-white" />}>
      <ExploreContent />
    </Suspense>
  );
}
