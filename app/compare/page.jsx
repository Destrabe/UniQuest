"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCompare } from "../../context/compareContext";
import { getAllTeachers } from "../../firebase/teacherService";

const metrics = [
  { key: "rating", label: "Calificación", highlightBest: true, decimals: 1 },
  { key: "clarity", label: "Claridad", highlightBest: true, decimals: 1 },
  {
    key: "methodology",
    label: "Metodología",
    highlightBest: true,
    decimals: 1,
  },
  { key: "difficulty", label: "Exigencia", highlightBest: false, decimals: 1 },
  { key: "reviewsCount", label: "Reseñas", highlightBest: true, decimals: 0 },
];

function CompareContent() {
  const searchParams = useSearchParams();
  const { selectedIds } = useCompare();
  const [professorsData, setProfessorsData] = useState([]);
  const [loading, setLoading] = useState(true);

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

  const activeIds = useMemo(() => {
    if (selectedIds.length > 0) return selectedIds.map(String);
    const raw = searchParams.get("ids");
    if (!raw) return [];
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 3);
  }, [selectedIds, searchParams]);

  const comparedProfessors = useMemo(() => {
    return activeIds
      .map((id) => professorsData.find((prof) => String(prof.id) === id))
      .filter(Boolean);
  }, [activeIds, professorsData]);

  const hasEnoughProfessors = comparedProfessors.length >= 2;

  return (
    <div className="w-full min-h-[calc(100vh-130px)] bg-linear-to-b from-[#f8f9ff] via-white to-white">
      <div className="max-w-285 mx-auto px-6 sm:px-8 pt-10 pb-16">
        <div>
          <span className="block text-xs font-semibold tracking-wider uppercase text-indigo-600">
            COMPARADOR
          </span>
          <h1 className="text-3xl sm:text-[36px] font-extrabold text-slate-950 tracking-[-0.04em] leading-[1.1] mt-1.5">
            Compara y decide
          </h1>
        </div>

        {loading ? (
          <div className="mt-6 h-80 rounded-2xl border border-slate-200/80 bg-slate-50/70 animate-pulse" />
        ) : hasEnoughProfessors ? (
          <div className="mt-6 bg-white rounded-2xl border border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] overflow-x-auto">
            <table className="w-full border-collapse text-left min-w-135">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100">
                  <th className="py-4 px-6 w-[28%]" />
                  {comparedProfessors.map((prof) => (
                    <th
                      key={prof.id}
                      className="py-4 px-6 font-normal align-top"
                    >
                      <p className="text-[13px] sm:text-sm font-bold text-slate-950">
                        {prof.name}
                      </p>
                      <p className="text-xs font-normal text-slate-400 mt-0.5">
                        {prof.course}
                      </p>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {metrics.map((metric) => {
                  const maxValue = metric.highlightBest
                    ? Math.max(
                        ...comparedProfessors.map((prof) => prof[metric.key]),
                      )
                    : null;

                  return (
                    <tr key={metric.key}>
                      <td className="py-4 px-6 text-[13px] font-medium text-slate-700">
                        {metric.label}
                      </td>

                      {comparedProfessors.map((prof) => {
                        const value = prof[metric.key];
                        const isBest =
                          metric.highlightBest && value === maxValue;
                        const formattedValue =
                          metric.decimals > 0
                            ? value.toFixed(metric.decimals)
                            : value;

                        return (
                          <td
                            key={prof.id}
                            className={`py-4 px-6 text-[13px] transition-colors ${
                              isBest
                                ? "bg-indigo-50/60 font-bold text-indigo-600"
                                : "font-normal text-slate-700"
                            }`}
                          >
                            {formattedValue}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-6 bg-white rounded-2xl border border-slate-200/80 px-6 py-14 text-center shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
            <p className="text-[13px] font-normal text-slate-500">
              Elige entre 2 y 3 docentes con el botón Comparar del directorio.
            </p>
            <Link
              href="/explore"
              className="inline-flex items-center justify-center mt-5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xs"
            >
              Ir a explorar
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="w-full min-h-screen bg-white" />}>
      <CompareContent />
    </Suspense>
  );
}
