"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import ConfirmDeleteModal from "../../../components/confirmDeleteModal";
import { useAuth } from "../../../context/authContext";
import { useCompare } from "../../../context/compareContext";
import { academicTerms } from "../../../firebase/constants";
import {
  addTeacherReview,
  deleteTeacherReview,
  getTeacherById,
  getTeacherReviews,
  isTeacherFavorite,
  toggleFavoriteTeacher,
  updateTeacherReview,
} from "../../../firebase/teacherService";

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
  const professorId = String(params?.id || "");
  const { user, userProfile } = useAuth();
  const { selectedIds, toggleCompare } = useCompare();

  const [professor, setProfessor] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [userReviewIds, setUserReviewIds] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [togglingFavorite, setTogglingFavorite] = useState(false);
  const [actionNotice, setActionNotice] = useState("");
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingReviewId, setEditingReviewId] = useState(null);
  const [draftRating, setDraftRating] = useState(5);
  const [draftClarity, setDraftClarity] = useState(5);
  const [draftMethodology, setDraftMethodology] = useState(5);
  const [draftDifficulty, setDraftDifficulty] = useState(3);
  const [draftTerm, setDraftTerm] = useState(academicTerms[0]);
  const [draftComment, setDraftComment] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [deletingReview, setDeletingReview] = useState(false);

  const currentAlias =
    userProfile?.username ||
    userProfile?.fullName ||
    user?.email?.split("@")[0] ||
    "Estudiante";

  useEffect(() => {
    try {
      const saved = localStorage.getItem("uniquest_user_review_ids");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setUserReviewIds(parsed);
      }
    } catch {}
  }, []);

  useEffect(() => {
    if (!professorId) return;
    let active = true;

    Promise.all([getTeacherById(professorId), getTeacherReviews(professorId)])
      .then(([teacherData, reviewsData]) => {
        if (!active) return;
        setProfessor(teacherData);
        setReviews(reviewsData);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [professorId]);

  useEffect(() => {
    if (!user || !professorId) {
      setIsFavorite(false);
      return;
    }

    let active = true;
    isTeacherFavorite(user.uid, professorId).then((favState) => {
      if (active) setIsFavorite(favState);
    });

    return () => {
      active = false;
    };
  }, [user, professorId]);

  if (loading) {
    return (
      <div className="w-full min-h-[calc(100vh-130px)] bg-linear-to-b from-[#f8f9ff] via-white to-white">
        <div className="max-w-285 mx-auto px-6 sm:px-8 pt-8 pb-24 space-y-6">
          <div className="h-57.5 rounded-2xl border border-slate-200/80 bg-slate-50/70 animate-pulse" />
          <div className="h-30 rounded-2xl border border-slate-200/80 bg-slate-50/70 animate-pulse" />
        </div>
      </div>
    );
  }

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

  const isSelected = selectedIds.includes(String(professor.id));

  const breakdownMetrics = [
    { label: "Claridad", value: professor.clarity },
    { label: "Metodología", value: professor.methodology },
    { label: "Exigencia", value: professor.difficulty },
  ];

  const handleToggleFavorite = async () => {
    if (!user) {
      setActionNotice("Inicia sesión para guardar docentes en favoritos.");
      return;
    }
    if (togglingFavorite) return;

    setActionNotice("");
    setTogglingFavorite(true);
    try {
      const nextState = await toggleFavoriteTeacher(user.uid, professor.id);
      setIsFavorite(nextState);
    } finally {
      setTogglingFavorite(false);
    }
  };

  const handleOpenCreateModal = () => {
    setActionNotice("");
    setEditingReviewId(null);
    setDraftRating(5);
    setDraftClarity(5);
    setDraftMethodology(5);
    setDraftDifficulty(3);
    setDraftTerm(academicTerms[0]);
    setDraftComment("");
    setFormError("");
    setModalOpen(true);
  };

  const handleOpenEditModal = (review) => {
    setActionNotice("");
    setEditingReviewId(review.id);
    setDraftRating(Number(review.rating || 5));
    setDraftClarity(Number(review.clarity ?? review.rating ?? 5));
    setDraftMethodology(Number(review.methodology ?? review.rating ?? 5));
    setDraftDifficulty(Number(review.difficulty ?? 3));
    setDraftTerm(review.term || academicTerms[0]);
    setDraftComment(review.comment || "");
    setFormError("");
    setModalOpen(true);
  };

  const handleConfirmDeleteReview = async () => {
    if (!reviewToDelete || deletingReview) return;
    const targetId = reviewToDelete.id;
    setDeletingReview(true);

    try {
      const updatedMetrics = await deleteTeacherReview(professor.id, targetId);
      setReviews((prev) => prev.filter((item) => item.id !== targetId));
      setProfessor((prev) => ({
        ...prev,
        ...updatedMetrics,
      }));

      const updatedUserIds = userReviewIds.filter((id) => id !== targetId);
      setUserReviewIds(updatedUserIds);
      try {
        localStorage.setItem(
          "uniquest_user_review_ids",
          JSON.stringify(updatedUserIds),
        );
      } catch {}

      setReviewToDelete(null);
    } catch {
      setActionNotice("No se pudo eliminar la reseña. Revisa los permisos.");
      setReviewToDelete(null);
    } finally {
      setDeletingReview(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      setFormError(
        "Inicia sesión con tu correo @utp.edu.pe para publicar una reseña.",
      );
      return;
    }

    const trimmed = draftComment.trim();
    if (trimmed.length < 10) {
      setFormError("Escribe un comentario de al menos 10 caracteres.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    try {
      if (editingReviewId) {
        const result = await updateTeacherReview(
          professor.id,
          editingReviewId,
          {
            rating: draftRating,
            clarity: draftClarity,
            methodology: draftMethodology,
            difficulty: draftDifficulty,
            term: draftTerm,
            comment: trimmed,
          },
        );

        setReviews((prev) =>
          prev.map((item) =>
            item.id === editingReviewId
              ? { ...item, ...result.updatedFields }
              : item,
          ),
        );
        setProfessor((prev) => ({
          ...prev,
          ...result.metrics,
        }));
      } else {
        const result = await addTeacherReview(professor.id, {
          rating: draftRating,
          clarity: draftClarity,
          methodology: draftMethodology,
          difficulty: draftDifficulty,
          term: draftTerm,
          comment: trimmed,
          userId: user.uid,
          username: currentAlias,
        });

        const updatedUserIds = [result.review.id, ...userReviewIds];
        setUserReviewIds(updatedUserIds);
        try {
          localStorage.setItem(
            "uniquest_user_review_ids",
            JSON.stringify(updatedUserIds),
          );
        } catch {}

        setReviews((prev) => [result.review, ...prev]);
        setProfessor((prev) => ({
          ...prev,
          ...result.metrics,
        }));
      }

      setEditingReviewId(null);
      setModalOpen(false);
    } catch {
      setFormError(
        editingReviewId
          ? "No se pudo actualizar la reseña. Revisa los permisos."
          : "No se pudo guardar la reseña. Revisa tu conexión.",
      );
    } finally {
      setSubmitting(false);
    }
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
          <div
            className={`h-1.5 w-full bg-linear-to-r ${professor.avatarGradient}`}
          />

          <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-4">
                <div
                  className={`w-14 h-14 rounded-full bg-linear-to-br ${professor.avatarGradient} text-white font-bold text-lg flex items-center justify-center shrink-0`}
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
                    {professor.reviewsCount} reseñas verificadas
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleOpenCreateModal}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xs cursor-pointer"
                >
                  Escribir reseña
                </button>

                <button
                  type="button"
                  disabled={togglingFavorite}
                  onClick={handleToggleFavorite}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                    isFavorite
                      ? "bg-rose-50/80 border-rose-200 text-rose-600"
                      : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:border-slate-300"
                  }`}
                >
                  <svg
                    className={`w-3.5 h-3.5 ${
                      isFavorite ? "text-rose-500" : "text-slate-400"
                    }`}
                    aria-hidden="true"
                  >
                    <use href="/sprite.svg#icon-heart" />
                  </svg>
                  <span>{isFavorite ? "En favoritos" : "Favorito"}</span>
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

              {actionNotice && (
                <p className="mt-2.5 text-xs font-medium text-rose-600">
                  {actionNotice}
                </p>
              )}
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

          {reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
              <p className="text-[13px] font-normal text-slate-500">
                Este docente aún no tiene reseñas. Sé el primero en compartir tu
                experiencia.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {reviews.map((review) => {
                const isUserReview = Boolean(
                  user &&
                  (review.userId === user.uid ||
                    (!review.userId && userReviewIds.includes(review.id))),
                );
                const authorName =
                  review.username ||
                  (isUserReview ? currentAlias : "Estudiante verificado");
                const authorInitials =
                  authorName
                    .replace(/[^a-zA-Z0-9]/g, "")
                    .slice(0, 2)
                    .toUpperCase() || "ES";

                return (
                  <article
                    key={review.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.02)]"
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 font-bold text-[11px] flex items-center justify-center shrink-0">
                            {authorInitials}
                          </span>
                          <span className="text-xs font-bold text-slate-900">
                            {authorName}
                          </span>
                        </div>

                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>

                        <RatingStars value={review.rating} />
                      </div>

                      <div className="text-xs font-normal text-slate-400">
                        <span>{review.term}</span>
                        {isUserReview && (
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

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-normal text-slate-400">
                        {professor.course} · Estudiante verificado
                      </p>

                      {isUserReview && (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(review)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 hover:border-indigo-200 transition-colors cursor-pointer"
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            onClick={() => setReviewToDelete(review)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
                          >
                            Eliminar
                          </button>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4">
          <div className="w-full max-w-110 bg-white rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.18)] border border-slate-100 overflow-hidden">
            <div
              className={`h-1.5 w-full bg-linear-to-r ${professor.avatarGradient}`}
            />

            <div className="p-7 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-950 tracking-[-0.03em]">
                    {editingReviewId ? "Editar reseña" : "Escribir reseña"}
                  </h2>
                  <p className="text-xs font-normal text-slate-400 mt-0.5">
                    {professor.name} · {professor.course}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEditingReviewId(null);
                    setModalOpen(false);
                  }}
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

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="review-clarity"
                      className="block text-xs font-semibold text-slate-800 mb-1"
                    >
                      Claridad
                    </label>
                    <select
                      id="review-clarity"
                      value={draftClarity}
                      onChange={(e) => setDraftClarity(Number(e.target.value))}
                      className="w-full px-2.5 py-2 rounded-xl bg-slate-50/90 border border-slate-200/80 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 cursor-pointer"
                    >
                      {[5, 4, 3, 2, 1].map((val) => (
                        <option key={val} value={val}>
                          {val} / 5
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="review-methodology"
                      className="block text-xs font-semibold text-slate-800 mb-1"
                    >
                      Metodología
                    </label>
                    <select
                      id="review-methodology"
                      value={draftMethodology}
                      onChange={(e) =>
                        setDraftMethodology(Number(e.target.value))
                      }
                      className="w-full px-2.5 py-2 rounded-xl bg-slate-50/90 border border-slate-200/80 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 cursor-pointer"
                    >
                      {[5, 4, 3, 2, 1].map((val) => (
                        <option key={val} value={val}>
                          {val} / 5
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="review-difficulty"
                      className="block text-xs font-semibold text-slate-800 mb-1"
                    >
                      Exigencia
                    </label>
                    <select
                      id="review-difficulty"
                      value={draftDifficulty}
                      onChange={(e) =>
                        setDraftDifficulty(Number(e.target.value))
                      }
                      className="w-full px-2.5 py-2 rounded-xl bg-slate-50/90 border border-slate-200/80 text-xs text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 cursor-pointer"
                    >
                      {[5, 4, 3, 2, 1].map((val) => (
                        <option key={val} value={val}>
                          {val} / 5
                        </option>
                      ))}
                    </select>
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
                      {academicTerms.map((term) => (
                        <option key={term} value={term}>
                          {term}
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
                  disabled={submitting}
                  className="w-full py-3 rounded-xl text-[13px] font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 transition-all shadow-xs cursor-pointer"
                >
                  {submitting
                    ? editingReviewId
                      ? "Guardando cambios..."
                      : "Publicando..."
                    : editingReviewId
                      ? "Guardar cambios"
                      : "Publicar reseña anónima"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(reviewToDelete)}
        itemSummary={
          reviewToDelete ? `${professor.name} · ${reviewToDelete.term}` : ""
        }
        loading={deletingReview}
        onCancel={() => {
          if (!deletingReview) setReviewToDelete(null);
        }}
        onConfirm={handleConfirmDeleteReview}
      />
    </div>
  );
}
