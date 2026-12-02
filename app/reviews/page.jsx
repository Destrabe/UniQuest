"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/authContext";
import { getUserReviews } from "@/firebase/teacherService";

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

export default function ReviewsPage() {
  const router = useRouter();
  const { user, loadingAuth } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (loadingAuth) return;
    if (!user) {
      router.replace("/");
      return;
    }

    let active = true;
    getUserReviews(user.uid)
      .then((data) => {
        if (active) setReviews(data);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [user, loadingAuth, router]);

  if (loadingAuth || !user) {
    return (
      <div className="w-full min-h-[calc(100vh-130px)] bg-white flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  return (
    <div className="w-full min-h-[calc(100vh-130px)] bg-linear-to-b from-[#f8f9ff] via-white to-white">
      <div className="max-w-285 mx-auto px-6 sm:px-8 pt-10 pb-24">
        <div>
          <span className="block text-xs font-semibold tracking-wider uppercase text-indigo-600">
            TU ACTIVIDAD
          </span>
          <h1 className="text-3xl sm:text-[36px] font-extrabold text-slate-950 tracking-[-0.04em] leading-[1.1] mt-1.5">
            Mis reseñas
          </h1>
          <p className="text-[13px] font-normal text-slate-500 mt-1.5">
            Historial de las evaluaciones anónimas que has compartido.
          </p>
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="flex flex-col gap-3.5">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-35 rounded-2xl border border-slate-200/80 bg-slate-50/70 animate-pulse"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 px-6 py-16 text-center shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 mx-auto flex items-center justify-center">
                <svg className="w-5 h-5" aria-hidden="true">
                  <use href="/sprite.svg#icon-chat" />
                </svg>
              </div>
              <p className="text-[15px] font-bold text-slate-900 mt-4">
                No se ha hecho ninguna reseña hasta ahora
              </p>
              <p className="text-[13px] font-normal text-slate-500 mt-1">
                Explora el directorio de docentes y comparte tu primera
                evaluación.
              </p>
              <Link
                href="/explore"
                className="inline-flex items-center justify-center mt-5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xs"
              >
                Explorar docentes
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {reviews.map((review) => (
                <article
                  key={`${review.teacherId}-${review.id}`}
                  className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-[0_2px_10px_rgba(15,23,42,0.02)] hover:border-indigo-200/80 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <Link
                      href={`/teacher/${review.teacherId}`}
                      className="group flex items-center gap-3 min-w-0"
                    >
                      <div
                        className={`w-10 h-10 rounded-full bg-linear-to-br ${review.teacherAvatarGradient} text-white font-semibold text-xs flex items-center justify-center shrink-0`}
                      >
                        {review.teacherInitials}
                      </div>

                      <div className="min-w-0">
                        <h2 className="text-[15px] font-bold tracking-[-0.02em] text-slate-950 group-hover:text-indigo-600 transition-colors truncate">
                          {review.teacherName}
                        </h2>
                        <div className="flex flex-wrap items-center gap-2 mt-0.5">
                          <span className="text-xs font-normal text-slate-500 truncate">
                            {review.teacherCourse}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${review.teacherFacultyStyle}`}
                          >
                            {review.teacherFaculty}
                          </span>
                        </div>
                      </div>
                    </Link>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <RatingStars value={review.rating} />
                      <span className="text-xs font-semibold text-slate-800">
                        {Number(review.rating).toFixed(1)}
                      </span>
                      <span className="text-xs font-normal text-slate-400">
                        · {review.term}
                      </span>
                    </div>
                  </div>

                  <p className="text-[13px] font-normal text-slate-800 mt-3.5 leading-relaxed">
                    {review.comment}
                  </p>

                  <div className="mt-3.5 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                    <div className="flex flex-wrap items-center gap-3">
                      {review.clarity != null && (
                        <span>Claridad: {review.clarity}/5</span>
                      )}
                      {review.methodology != null && (
                        <span>Metodología: {review.methodology}/5</span>
                      )}
                      {review.difficulty != null && (
                        <span>Exigencia: {review.difficulty}/5</span>
                      )}
                    </div>

                    <Link
                      href={`/teacher/${review.teacherId}`}
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                    >
                      <span>Ver docente</span>
                      <svg className="w-3.5 h-3.5" aria-hidden="true">
                        <use href="/sprite.svg#icon-chevron-right" />
                      </svg>
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
