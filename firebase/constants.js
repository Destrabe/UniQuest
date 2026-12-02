export const facultiesList = [
  "Ingeniería",
  "Ciencias de la Salud",
  "Negocios",
  "Comunicaciones",
  "Derecho y Ciencias Humanas",
  "Arquitectura",
];

export const facultyThemes = {
  Ingeniería: {
    badge: "bg-indigo-50 text-indigo-600",
    gradient: "from-indigo-500 to-violet-600",
  },
  "Ciencias de la Salud": {
    badge: "bg-rose-50 text-rose-600",
    gradient: "from-rose-500 to-pink-600",
  },
  Negocios: {
    badge: "bg-emerald-50 text-emerald-600",
    gradient: "from-emerald-500 to-teal-600",
  },
  Comunicaciones: {
    badge: "bg-sky-50 text-sky-600",
    gradient: "from-sky-400 to-blue-500",
  },
  "Derecho y Ciencias Humanas": {
    badge: "bg-amber-50 text-amber-700",
    gradient: "from-amber-500 to-orange-600",
  },
  Arquitectura: {
    badge: "bg-purple-50 text-purple-600",
    gradient: "from-purple-500 to-fuchsia-600",
  },
};

export function getFacultyTheme(faculty) {
  return (
    facultyThemes[faculty] || {
      badge: "bg-indigo-50 text-indigo-600",
      gradient: "from-indigo-500 to-violet-600",
    }
  );
}

export const popularCourses = [
  "Programación I",
  "Base de Datos",
  "Matemáticas",
];

export const academicTerms = ["2026-I", "2025-II", "2025-I"];

export const homeFeatures = [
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
    href: "/compare",
    icon: "icon-compare",
    gradient: "from-emerald-400 to-teal-500",
  },
];
