"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import ConfirmDeleteModal from "../../components/confirmDeleteModal";
import ProfileSidebar from "../../components/profileSidebar";
import { useAuth } from "../../context/authContext";
import { useCompare } from "../../context/compareContext";
import { academicTerms, getFacultyTheme } from "../../firebase/constants";
import {
  deleteTeacherReview,
  getFavoriteTeachers,
  getUserReviews,
  toggleFavoriteTeacher,
  updateTeacherReview,
} from "../../firebase/teacherService";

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

function buildAliasInitials(alias) {
  const clean = String(alias || "").replace(/[^a-zA-Z0-9]/g, "");
  if (clean.length === 0) return "UQ";
  return clean.slice(0, 2).toUpperCase();
}

function formatMemberSince(createdAt, fallbackCreationTime) {
  let date = null;
  if (createdAt?.toDate) {
    date = createdAt.toDate();
  } else if (fallbackCreationTime) {
    date = new Date(fallbackCreationTime);
  }

  if (!date || Number.isNaN(date.getTime())) {
    return "2026";
  }

  const formatted = new Intl.DateTimeFormat("es-PE", {
    month: "long",
    year: "numeric",
  }).format(date);

  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

function ProfileContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, userProfile, isAdmin, loadingAuth } = useAuth();
  const { selectedIds, toggleCompare } = useCompare();

  const requestedTab = searchParams.get("tab");
  const initialTab =
    requestedTab === "reviews" || requestedTab === "favorites"
      ? requestedTab
      : "profile";

  const [activeTab, setActiveTab] = useState(initialTab);
  const [reviews, setReviews] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [reviewToDelete, setReviewToDelete] = useState(null);
  const [deletingReview, setDeletingReview] = useState(false);

  const [editingReview, setEditingReview] = useState(null);
  const [draftRating, setDraftRating] = useState(5);
  const [draftClarity, setDraftClarity] = useState(5);
  const [draftMethodology, setDraftMethodology] = useState(5);
  const [draftDifficulty, setDraftDifficulty] = useState(3);
  const [draftTerm, setDraftTerm] = useState(academicTerms[0]);
  const [draftComment, setDraftComment] = useState("");
  const [editError, setEditError] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    if (
      requestedTab === "profile" ||
      requestedTab === "reviews" ||
      requestedTab === "favorites"
    ) {
      setActiveTab(requestedTab);
    }
  }, [requestedTab]);

  useEffect(() => {
    if (loadingAuth) return;
    if (!user) {
      router.replace("/");
      return;
    }

    let active = true;
    Promise.all([getUserReviews(user.uid), getFavoriteTeachers(user.uid)])
      .then(([reviewsData, favoritesData]) => {
        if (!active) return;
        setReviews(reviewsData);
        setFavorites(favoritesData);
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });

    return () => {
      active = false;
    };
  }, [user, loadingAuth, router]);

  const averageGiven = useMemo(() => {
    if (reviews.length === 0) return "0.0";
    const total = reviews.reduce(
      (acc, item) => acc + Number(item.rating || 0),
      0,
    );
    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  if (loadingAuth || !user) {
    return (
      <div className="w-full min-h-[calc(100vh-130px)] bg-white flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  const alias =
    userProfile?.username ||
    userProfile?.fullName ||
    user.email?.split("@")[0] ||
    "Estudiante";

  const initials = buildAliasInitials(alias);
  const subtitle = isAdmin ? "Administrador" : "Estudiante verificado";
  const facultyLabel =
    userProfile?.faculty || (isAdmin ? "Administración" : "General");
  const facultyTheme = getFacultyTheme(facultyLabel);
  const memberSince = formatMemberSince(
    userProfile?.createdAt,
    user?.metadata?.creationTime,
  );

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    router.replace(tabId === "profile" ? "/profile" : `/profile?tab=${tabId}`, {
      scroll: false,
    });
  };

  const handleOpenEditReview = (review) => {
    setEditingReview(review);
    setDraftRating(Number(review.rating || 5));
    setDraftClarity(Number(review.clarity ?? review.rating ?? 5));
    setDraftMethodology(Number(review.methodology ?? review.rating ?? 5));
    setDraftDifficulty(Number(review.difficulty ?? 3));
    setDraftTerm(review.term || academicTerms[0]);
    setDraftComment(review.comment || "");
    setEditError("");
  };

  const handleUpdateReview = async (e) => {
    e.preventDefault();
    if (!editingReview) return;

    const trimmed = draftComment.trim();
    if (trimmed.length < 10) {
      setEditError("Escribe un comentario de al menos 10 caracteres.");
      return;
    }

    setSavingEdit(true);
    setEditError("");

    try {
      const result = await updateTeacherReview(
        editingReview.teacherId,
        editingReview.id,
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
          item.id === editingReview.id
            ? { ...item, ...result.updatedFields }
            : item,
        ),
      );
      setEditingReview(null);
    } catch {
      setEditError("No se pudo actualizar la reseña. Revisa los permisos.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDeleteReview = async () => {
    if (!reviewToDelete || deletingReview) return;
    setDeletingReview(true);

    try {
      await deleteTeacherReview(reviewToDelete.teacherId, reviewToDelete.id);
      setReviews((prev) =>
        prev.filter((item) => item.id !== reviewToDelete.id),
      );
      setReviewToDelete(null);
    } finally {
      setDeletingReview(false);
    }
  };

  const handleRemoveFavorite = async (e, teacherId) => {
    e.stopPropagation();
    await toggleFavoriteTeacher(user.uid, teacherId);
    setFavorites((prev) =>
      prev.filter((item) => String(item.id) !== String(teacherId)),
    );
  };

  const handleToggleCompare = (e, teacherId) => {
    e.stopPropagation();
    toggleCompare(teacherId);
  };

  return (
    <div className="w-full min-h-[calc(100vh-130px)] bg-linear-to-b from-[#f8f9ff] via-white to-white">
      <div className="max-w-285 mx-auto px-6 sm:px-8 pt-8 pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-3">
            <ProfileSidebar
              alias={alias}
              initials={initials}
              subtitle={subtitle}
              activeTab={activeTab}
              onSelectTab={handleSelectTab}
              reviewsCount={reviews.length}
              favoritesCount={favorites.length}
            />
          </div>

          <div className="lg:col-span-9">
            {activeTab === "profile" && (
              <div className="space-y-6">
                <div className="bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] overflow-hidden">
                  <div className="h-32 sm:h-36 w-full bg-linear-to-r from-indigo-600 via-violet-600 to-sky-500" />

                  <div className="px-6 sm:px-8 pb-6">
                    <div className="-mt-11 w-20 h-20 rounded-full bg-linear-to-br from-indigo-600 to-violet-600 text-white font-extrabold text-2xl flex items-center justify-center ring-4 ring-white shadow-md">
                      {initials}
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h1 className="text-2xl font-extrabold text-slate-950 tracking-[-0.03em]">
                          {alias}
                        </h1>
                        <p className="text-xs font-normal text-slate-500 mt-0.5">
                          Tu alias público en UniQuest
                        </p>
                      </div>

                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span>Cuenta verificada</span>
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white rounded-2xl border border-slate-200/80 border-t-2 border-t-indigo-500 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.02)]">
                    <p className="text-2xl sm:text-[28px] font-extrabold text-indigo-600 leading-none">
                      {loadingData ? "-" : reviews.length}
                    </p>
                    <p className="text-xs font-normal text-slate-500 mt-2">
                      Reseñas publicadas
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/80 border-t-2 border-t-rose-500 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.02)]">
                    <p className="text-2xl sm:text-[28px] font-extrabold text-rose-500 leading-none">
                      {loadingData ? "-" : favorites.length}
                    </p>
                    <p className="text-xs font-normal text-slate-500 mt-2">
                      Docentes favoritos
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/80 border-t-2 border-t-amber-500 p-5 shadow-[0_2px_10px_rgba(15,23,42,0.02)]">
                    <p className="text-2xl sm:text-[28px] font-extrabold text-amber-500 leading-none">
                      {loadingData ? "-" : averageGiven}
                    </p>
                    <p className="text-xs font-normal text-slate-500 mt-2">
                      Promedio que otorgas
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
                  <h2 className="text-base font-bold tracking-[-0.02em] text-slate-950">
                    Información del estudiante
                  </h2>

                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                    <div className="border-b border-slate-100 pb-3.5">
                      <p className="text-xs font-normal text-slate-400">
                        Alias
                      </p>
                      <p className="text-sm font-bold text-slate-900 mt-1">
                        {alias}
                      </p>
                    </div>

                    <div className="border-b border-slate-100 pb-3.5">
                      <p className="text-xs font-normal text-slate-400">
                        Correo institucional
                      </p>
                      <p className="text-sm font-bold text-slate-900 mt-1 break-all">
                        {user.email}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs font-normal text-slate-400">
                        Facultad
                      </p>
                      <div className="mt-1.5">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-md text-xs font-semibold ${facultyTheme.badge}`}
                        >
                          {facultyLabel}
                        </span>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs font-normal text-slate-400">
                        Miembro desde
                      </p>
                      <p className="text-sm font-bold text-slate-900 mt-1">
                        {memberSince}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "reviews" && (
              <div>
                <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-950 tracking-[-0.03em]">
                  Mis reseñas
                </h1>

                {loadingData ? (
                  <div className="mt-5 flex flex-col gap-3.5">
                    {[1, 2].map((n) => (
                      <div
                        key={n}
                        className="h-36 rounded-2xl border border-slate-200/80 bg-slate-50/70 animate-pulse"
                      />
                    ))}
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="mt-5 bg-white rounded-2xl border border-slate-200/80 px-6 py-14 text-center shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
                    <p className="text-[15px] font-bold text-slate-900">
                      No se ha hecho ninguna reseña hasta ahora
                    </p>
                    <p className="text-[13px] font-normal text-slate-500 mt-1">
                      Explora el directorio de docentes y comparte tu
                      experiencia.
                    </p>
                    <Link
                      href="/explore"
                      className="inline-flex items-center justify-center mt-5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xs"
                    >
                      Explorar docentes
                    </Link>
                  </div>
                ) : (
                  <div className="mt-5 flex flex-col gap-4">
                    {reviews.map((review) => (
                      <article
                        key={`${review.teacherId}-${review.id}`}
                        className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.02)]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <Link
                            href={`/teacher/${review.teacherId}`}
                            className="min-w-0 group"
                          >
                            <h2 className="text-[15px] font-bold text-slate-950 group-hover:text-indigo-600 transition-colors truncate">
                              {review.teacherName}
                            </h2>
                            <p className="text-xs font-normal text-slate-400 mt-0.5 truncate">
                              {review.teacherCourse} · {review.teacherFaculty}
                            </p>
                          </Link>

                          <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-semibold shrink-0">
                            Aprobada
                          </span>
                        </div>

                        <div className="mt-2.5 flex items-center gap-2">
                          <RatingStars value={review.rating} />
                          <span className="text-xs font-normal text-slate-400">
                            {review.term}
                          </span>
                        </div>

                        <p className="mt-2.5 text-[13px] font-normal text-slate-800 leading-relaxed">
                          {review.comment}
                        </p>

                        <div className="mt-4 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditReview(review)}
                            className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 hover:border-indigo-200 transition-colors cursor-pointer"
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            onClick={() => setReviewToDelete(review)}
                            className="px-3.5 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
                          >
                            Eliminar
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === "favorites" && (
              <div>
                <h1 className="text-2xl sm:text-[28px] font-extrabold text-slate-950 tracking-[-0.03em]">
                  Favoritos
                </h1>

                {loadingData ? (
                  <div className="mt-5 flex flex-col gap-3.5">
                    {[1, 2].map((n) => (
                      <div
                        key={n}
                        className="h-22 rounded-2xl border border-slate-200/80 bg-slate-50/70 animate-pulse"
                      />
                    ))}
                  </div>
                ) : favorites.length === 0 ? (
                  <div className="mt-5 bg-white rounded-2xl border border-slate-200/80 px-6 py-14 text-center shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
                    <p className="text-[15px] font-bold text-slate-900">
                      Aún no tienes docentes favoritos
                    </p>
                    <p className="text-[13px] font-normal text-slate-500 mt-1">
                      Guarda a tus docentes preferidos desde su perfil para
                      revisarlos rápido.
                    </p>
                    <Link
                      href="/explore"
                      className="inline-flex items-center justify-center mt-5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xs"
                    >
                      Explorar docentes
                    </Link>
                  </div>
                ) : (
                  <div className="mt-5 flex flex-col gap-3.5">
                    {favorites.map((prof) => {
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
                              onClick={(e) => handleRemoveFavorite(e, prof.id)}
                              aria-label="Quitar de favoritos"
                              className="p-2 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                            >
                              <svg className="w-4 h-4" aria-hidden="true">
                                <use href="/sprite.svg#icon-heart" />
                              </svg>
                            </button>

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
                                    isSelected
                                      ? "icon-check-square"
                                      : "icon-square"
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
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {editingReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4">
          <div className="w-full max-w-110 bg-white rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.18)] border border-slate-100 overflow-hidden">
            <div className="h-1.5 w-full bg-linear-to-r from-indigo-600 to-violet-600" />

            <div className="p-7 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-950 tracking-[-0.03em]">
                    Editar reseña
                  </h2>
                  <p className="text-xs font-normal text-slate-400 mt-0.5">
                    {editingReview.teacherName} · {editingReview.teacherCourse}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setEditingReview(null)}
                  aria-label="Cerrar modal"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" aria-hidden="true">
                    <use href="/sprite.svg#icon-close" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleUpdateReview} className="mt-5 space-y-4">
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
                      htmlFor="profile-edit-clarity"
                      className="block text-xs font-semibold text-slate-800 mb-1"
                    >
                      Claridad
                    </label>
                    <select
                      id="profile-edit-clarity"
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
                      htmlFor="profile-edit-methodology"
                      className="block text-xs font-semibold text-slate-800 mb-1"
                    >
                      Metodología
                    </label>
                    <select
                      id="profile-edit-methodology"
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
                      htmlFor="profile-edit-difficulty"
                      className="block text-xs font-semibold text-slate-800 mb-1"
                    >
                      Exigencia
                    </label>
                    <select
                      id="profile-edit-difficulty"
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
                    htmlFor="profile-edit-term"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    Ciclo cursado
                  </label>
                  <div className="relative">
                    <select
                      id="profile-edit-term"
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
                    htmlFor="profile-edit-comment"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    Tu experiencia
                  </label>
                  <textarea
                    id="profile-edit-comment"
                    rows={3}
                    value={draftComment}
                    onChange={(e) => setDraftComment(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors resize-none"
                  />
                </div>

                {editError && (
                  <p className="text-xs font-medium text-rose-600">
                    {editError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={savingEdit}
                  className="w-full py-3 rounded-xl text-[13px] font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 transition-all shadow-xs cursor-pointer"
                >
                  {savingEdit ? "Guardando cambios..." : "Guardar cambios"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(reviewToDelete)}
        itemSummary={
          reviewToDelete
            ? `${reviewToDelete.teacherName} · ${reviewToDelete.teacherCourse} (${reviewToDelete.term})`
            : ""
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

export default function ProfilePage() {
  return (
    <Suspense fallback={<div className="w-full min-h-screen bg-white" />}>
      <ProfileContent />
    </Suspense>
  );
}
