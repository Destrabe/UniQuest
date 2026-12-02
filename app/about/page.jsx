"use client";

import { useEffect, useState } from "react";
import { getPlatformStats } from "../../firebase/teacherService";

const pillars = [
  {
    title: "Nuestra misión",
    description:
      "Empoderar a la comunidad estudiantil con información real y confiable.",
    icon: "icon-target",
    gradient: "from-indigo-500 to-violet-600",
  },
  {
    title: "Nuestra visión",
    description:
      "Ser la referencia de evaluación docente a nivel universitario.",
    icon: "icon-eye",
    gradient: "from-sky-400 to-cyan-500",
  },
  {
    title: "Nuestros valores",
    description: "Transparencia, comunidad, respeto y mejora continua.",
    icon: "icon-heart",
    gradient: "from-rose-500 to-orange-500",
  },
];

export default function AboutPage() {
  const [reviewsCount, setReviewsCount] = useState(null);

  useEffect(() => {
    let active = true;

    getPlatformStats()
      .then((data) => {
        if (active) setReviewsCount(data.reviewsCount);
      })
      .catch(() => {
        if (active) setReviewsCount(0);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = [
    {
      value: reviewsCount === null ? "—" : reviewsCount,
      label: "reseñas verificadas",
    },
    { value: "100%", label: "anónimo" },
    { value: "4", label: "facultades" },
    { value: "8", label: "docentes" },
  ];

  return (
    <div className="w-full min-h-[calc(100vh-130px)] bg-white flex flex-col justify-between">
      <section className="relative w-full overflow-hidden bg-linear-to-b from-[#f3f2ff] via-[#f8f9ff] to-white pt-8 pb-6 sm:pt-10 sm:pb-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-130 h-70 rounded-full bg-indigo-200/35 blur-3xl"
        />

        <div className="relative max-w-285 mx-auto px-6 sm:px-8 text-center">
          <h1 className="text-3xl sm:text-[40px] font-extrabold text-slate-950 tracking-[-0.04em] leading-[1.1]">
            Acerca de UniQuest
          </h1>

          <p className="text-[14px] sm:text-[15px] font-normal text-slate-500 leading-relaxed max-w-135 mx-auto mt-3">
            Una plataforma para que estudiantes universitarios compartan
            experiencias verificadas, transparentes y anónimas sobre el
            desempeño docente.
          </p>
        </div>
      </section>

      <section className="w-full max-w-285 mx-auto px-6 sm:px-8 pb-8 my-auto space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {pillars.map((item) => (
            <div
              key={item.title}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] hover:shadow-[0_10px_28px_rgba(15,23,42,0.07)] hover:border-indigo-200/80 transition-all"
            >
              <div
                className={`w-10 h-10 rounded-xl bg-linear-to-br ${item.gradient} text-white flex items-center justify-center shadow-xs`}
              >
                <svg className="w-5 h-5" aria-hidden="true">
                  <use href={`/sprite.svg#${item.icon}`} />
                </svg>
              </div>

              <h2 className="text-[15px] font-bold tracking-[-0.02em] text-slate-950 mt-3.5">
                {item.title}
              </h2>
              <p className="text-[13px] font-normal text-slate-500 mt-1 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 px-6 py-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl sm:text-[26px] font-extrabold tracking-[-0.04em] text-indigo-600">
                  {stat.value}
                </p>
                <p className="text-xs font-normal text-slate-400 mt-0.5">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
