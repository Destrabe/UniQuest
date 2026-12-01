"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCompare } from "../../../context/compareContext";

const facultyGradients = {
  Ingeniería: "from-indigo-500 to-violet-600",
  "Ciencias de la Salud": "from-rose-500 to-pink-600",
  Negocios: "from-emerald-500 to-teal-600",
  Comunicaciones: "from-sky-400 to-blue-500",
};

const professorsData = [
  {
    id: 1,
    initials: "AT",
    name: "Ana Torres",
    course: "Matemáticas",
    faculty: "Ingeniería",
    rating: 4.8,
    clarity: 4.9,
    methodology: 4.7,
    difficulty: 4.2,
    reviewsCount: 32,
    reviews: [
      {
        id: "r1-1",
        rating: 5,
        term: "2026-I",
        isUserReview: true,
        comment:
          "Excelente curso. Sus ejemplos hicieron mucho más fácil el cálculo.",
      },
      {
        id: "r1-2",
        rating: 4,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Muy buena metodología: proyectos aplicados y retroalimentación rápida.",
      },
      {
        id: "r1-3",
        rating: 4,
        term: "2025-II",
        isUserReview: false,
        comment:
          "Podría mejorar el ritmo: avanza muy rápido en las semanas de parciales.",
      },
    ],
  },
  {
    id: 2,
    initials: "LP",
    name: "Lucía Paredes",
    course: "Anatomía Humana",
    faculty: "Ciencias de la Salud",
    rating: 4.7,
    clarity: 4.6,
    methodology: 4.8,
    difficulty: 4.6,
    reviewsCount: 29,
    reviews: [
      {
        id: "r2-1",
        rating: 5,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Domina completamente el curso y relaciona cada tema con casos clínicos reales.",
      },
      {
        id: "r2-2",
        rating: 5,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Sus esquemas y prácticas de laboratorio ayudan bastante antes de cada evaluación.",
      },
      {
        id: "r2-3",
        rating: 4,
        term: "2025-II",
        isUserReview: false,
        comment:
          "Exigente en los pasos cortos, pero aprendes de verdad si repasas cada semana.",
      },
    ],
  },
  {
    id: 3,
    initials: "LR",
    name: "Luis Rojas",
    course: "Programación I",
    faculty: "Ingeniería",
    rating: 4.6,
    clarity: 4.7,
    methodology: 4.6,
    difficulty: 3.8,
    reviewsCount: 18,
    reviews: [
      {
        id: "r3-1",
        rating: 5,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Explica la lógica desde cero con ejercicios prácticos en cada sesión.",
      },
      {
        id: "r3-2",
        rating: 5,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Muy paciente para resolver dudas de código durante los laboratorios.",
      },
      {
        id: "r3-3",
        rating: 4,
        term: "2025-II",
        isUserReview: false,
        comment:
          "Las evaluaciones van directo a lo visto en clase, sin sorpresas.",
      },
    ],
  },
  {
    id: 4,
    initials: "ML",
    name: "María López",
    course: "Base de Datos",
    faculty: "Ingeniería",
    rating: 4.5,
    clarity: 4.6,
    methodology: 4.4,
    difficulty: 4.1,
    reviewsCount: 27,
    reviews: [
      {
        id: "r4-1",
        rating: 5,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Sus talleres de modelado y consultas SQL son muy claros y bien estructurados.",
      },
      {
        id: "r4-2",
        rating: 4,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Buen seguimiento al proyecto final, revisa avance por avance.",
      },
      {
        id: "r4-3",
        rating: 4,
        term: "2025-II",
        isUserReview: false,
        comment:
          "Recomendada si quieres entender bien normalización y optimización.",
      },
    ],
  },
  {
    id: 5,
    initials: "CM",
    name: "Carlos Mendoza",
    course: "Estadística Aplicada",
    faculty: "Negocios",
    rating: 4.4,
    clarity: 4.5,
    methodology: 4.3,
    difficulty: 3.9,
    reviewsCount: 21,
    reviews: [
      {
        id: "r5-1",
        rating: 5,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Hace que los temas de probabilidad y pruebas de hipótesis sean fáciles de interpretar.",
      },
      {
        id: "r5-2",
        rating: 4,
        term: "2026-I",
        isUserReview: false,
        comment: "Deja guías resueltas muy parecidas a los exámenes.",
      },
      {
        id: "r5-3",
        rating: 4,
        term: "2025-II",
        isUserReview: false,
        comment: "Ordenado al explicar y puntual con las notas.",
      },
    ],
  },
  {
    id: 6,
    initials: "JS",
    name: "Jorge Salazar",
    course: "Comunicación Audiovisual",
    faculty: "Comunicaciones",
    rating: 4.2,
    clarity: 4.4,
    methodology: 4.3,
    difficulty: 3.5,
    reviewsCount: 14,
    reviews: [
      {
        id: "r6-1",
        rating: 5,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Clases dinámicas con análisis de piezas reales y feedback constructivo.",
      },
      {
        id: "r6-2",
        rating: 4,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Valora mucho la creatividad y el trabajo en equipo en los entregables.",
      },
      {
        id: "r6-3",
        rating: 4,
        term: "2025-II",
        isUserReview: false,
        comment: "Buen ambiente de clase y rúbricas claras desde el inicio.",
      },
    ],
  },
  {
    id: 7,
    initials: "RG",
    name: "Rosa García",
    course: "Principios de Algoritmos",
    faculty: "Negocios",
    rating: 3.9,
    clarity: 4.0,
    methodology: 3.8,
    difficulty: 4.3,
    reviewsCount: 25,
    reviews: [
      {
        id: "r7-1",
        rating: 4,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Explica bien las estructuras básicas, aunque deja bastantes ejercicios por semana.",
      },
      {
        id: "r7-2",
        rating: 4,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Si practicas sus listas de problemas llegas preparado al examen.",
      },
      {
        id: "r7-3",
        rating: 3,
        term: "2025-II",
        isUserReview: false,
        comment:
          "Califica con rigor el orden y la lógica de los pseudocódigos.",
      },
    ],
  },
  {
    id: 8,
    initials: "ME",
    name: "Mauro Ezequiel",
    course: "Programación Orientada a Objetos",
    faculty: "Ingeniería",
    rating: 3.7,
    clarity: 3.8,
    methodology: 3.7,
    difficulty: 4.5,
    reviewsCount: 27,
    reviews: [
      {
        id: "r8-1",
        rating: 4,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Sus proyectos integran herencia, interfaces y buenas prácticas.",
      },
      {
        id: "r8-2",
        rating: 4,
        term: "2026-I",
        isUserReview: false,
        comment:
          "Exigente en la sustentación final, pero te prepara bien para cursos avanzados.",
      },
      {
        id: "r8-3",
        rating: 3,
        term: "2025-II",
        isUserReview: false,
        comment:
          "Avanza rápido en los temas teóricos; conviene repasar por cuenta propia.",
      },
    ],
  },
];

function RatingStars({ value, size = "w-3.5 h-3.5" }) {
  const rounded = Math.round(value);
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${value} de 5 estrellas`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          className={`${size} ${
            star <= rounded ? "text-[#f59e0b]" : "text-slate-200"
          }`}
          aria-hidden="true"
        >
          <use href="/sprite.svg#icon-star-filled" />
        </svg>
      ))}
    </div>
  );
}

export default function TeacherDetailPage() {
  const params = useParams();
  const professorId = Number(params?.id);
  const { selectedIds, toggleCompare } = useCompare();

  const professor = useMemo(() => {
    return professorsData.find((item) => item.id === professorId) || null;
  }, [professorId]);

  const [customReviews, setCustomReviews] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [draftRating, setDraftRating] = useState(5);
  const [draftTerm, setDraftTerm] = useState("2026-I");
  const [draftComment, setDraftComment] = useState("");
  const [formError, setFormError] = useState("");

  if (!professor) {
    return (
      <div className="w-full min-h-[calc(100vh-130px)] bg-white flex items-center justify-center px-6">
        <div className="text-center">
          <p className="text-lg font-bold text-slate-950">
            Docente no encontrado
          </p>
          <p className="text-[13px] font-normal text-slate-500 mt-1">
            El perfil que buscas no existe o fue retirado del directorio.
          </p>
          <Link
            href="/explore"
            className="inline-flex items-center justify-center mt-5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all"
          >
            Volver a docentes
          </Link>
        </div>
      </div>
    );
  }

  const facultyGradient =
    facultyGradients[professor.faculty] || "from-indigo-500 to-violet-600";
  const isSelected = selectedIds.includes(professor.id);
  const allReviews = [...customReviews, ...professor.reviews];
  const totalReviews = professor.reviewsCount + customReviews.length;

  const breakdownMetrics = [
    { label: "Claridad", value: professor.clarity },
    { label: "Metodología", value: professor.methodology },
    { label: "Exigencia", value: professor.difficulty },
  ];

  const handleOpenModal = () => {
    setDraftRating(5);
    setDraftTerm("2026-I");
    setDraftComment("");
    setFormError("");
    setModalOpen(true);
  };

  const handleSubmitReview = (e) => {
    e.preventDefault();
    const trimmed = draftComment.trim();
    if (trimmed.length < 10) {
      setFormError("Escribe un comentario de al menos 10 caracteres.");
      return;
    }

    const newEntry = {
      id: `custom-${Date.now()}`,
      rating: draftRating,
      term: draftTerm,
      isUserReview: true,
      comment: trimmed,
    };

    setCustomReviews((prev) => [newEntry, ...prev]);
    setModalOpen(false);
  };

  return (
    <div className="w-full min-h-[calc(100vh-130px)] bg-linear-to-b from-[#f8f9ff] via-white to-white">
      <div className="max-w-285 mx-auto px-6 sm:px-8 pt-8 pb-24">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 transition-colors"
        >
          <svg className="w-3.5 h-3.5 rotate-180" aria-hidden="true">
            <use href="/sprite.svg#icon-chevron-right" />
          </svg>
          <span>Volver a docentes</span>
        </Link>

        <div className="mt-4 bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className={`h-1.5 w-full bg-linear-to-r ${facultyGradient}`} />

          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-4">
                <div
                  className={`w-14 h-14 rounded-full bg-linear-to-br ${facultyGradient} text-white font-bold text-lg flex items-center justify-center shrink-0`}
                >
                  {professor.initials}
                </div>

                <div className="min-w-0">
                  <h1 className="text-2xl font-extrabold text-slate-950 tracking-[-0.03em] leading-tight truncate">
                    {professor.name}
                  </h1>
                  <p className="text-[13px] font-normal text-slate-500 mt-0.5 truncate">
                    {professor.course} · {professor.faculty}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-3.5">
                <span className="text-[40px] font-extrabold text-slate-950 tracking-[-0.04em] leading-none">
                  {professor.rating.toFixed(1)}
                </span>

                <div>
                  <RatingStars value={professor.rating} />
                  <p className="text-xs font-normal text-slate-400 mt-1">
                    {totalReviews} reseñas verificadas
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenModal}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xs cursor-pointer"
                >
                  Escribir reseña
                </button>

                <button
                  type="button"
                  onClick={() => toggleCompare(professor.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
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
              </div>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {breakdownMetrics.map((item) => {
                const percentage = Math.min(
                  100,
                  Math.max(0, (item.value / 5) * 100),
                );

                return (
                  <div key={item.label}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-900">
                        {item.label}
                      </span>
                      <span className="font-normal text-slate-400">
                        {item.value.toFixed(1)} / 5
                      </span>
                    </div>

                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden mt-1.5">
                      <div
                        className="h-full rounded-full bg-linear-to-r from-indigo-600 to-violet-600 transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <section className="mt-8">
          <h2 className="text-[15px] font-bold tracking-[-0.02em] text-slate-950 mb-3.5">
            Reseñas recientes
          </h2>

          <div className="flex flex-col gap-3.5">
            {allReviews.map((review) => (
              <article
                key={review.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.02)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <RatingStars value={review.rating} />

                  <div className="text-xs font-normal text-slate-400">
                    <span>{review.term}</span>
                    {review.isUserReview && (
                      <>
                        <span> · </span>
                        <span className="font-semibold text-indigo-600">
                          Tu reseña
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <p className="text-[13px] font-normal text-slate-800 mt-2.5 leading-relaxed">
                  {review.comment}
                </p>

                <p className="text-xs font-normal text-slate-400 mt-2">
                  {professor.course} · Estudiante verificado
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4">
          <div className="w-full max-w-110 bg-white rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.18)] border border-slate-100 overflow-hidden">
            <div className={`h-1.5 w-full bg-linear-to-r ${facultyGradient}`} />

            <div className="p-7 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-950 tracking-[-0.03em]">
                    Escribir reseña
                  </h2>
                  <p className="text-xs font-normal text-slate-400 mt-0.5">
                    {professor.name} · {professor.course}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Cerrar modal"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" aria-hidden="true">
                    <use href="/sprite.svg#icon-close" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="mt-5 space-y-4">
                <div>
                  <span className="block text-xs font-semibold text-slate-800 mb-2">
                    Calificación general
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setDraftRating(star)}
                        aria-label={`${star} estrellas`}
                        className="p-1 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <svg
                          className={`w-6 h-6 ${
                            star <= draftRating
                              ? "text-[#f59e0b]"
                              : "text-slate-200"
                          }`}
                          aria-hidden="true"
                        >
                          <use href="/sprite.svg#icon-star-filled" />
                        </svg>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="review-term"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    Ciclo cursado
                  </label>
                  <div className="relative">
                    <select
                      id="review-term"
                      value={draftTerm}
                      onChange={(e) => setDraftTerm(e.target.value)}
                      className="w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors cursor-pointer"
                    >
                      <option value="2026-I">2026-I</option>
                      <option value="2025-II">2025-II</option>
                      <option value="2025-I">2025-I</option>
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
                    htmlFor="review-comment"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    Tu experiencia
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    value={draftComment}
                    onChange={(e) => setDraftComment(e.target.value)}
                    placeholder="Comparte cómo explica, cómo evalúa y qué recomiendas para aprobar el curso..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors resize-none"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-rose-600">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl text-[13px] font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xs cursor-pointer"
                >
                  Publicar reseña anónima
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
