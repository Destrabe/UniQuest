"use client";

import { useState } from "react";

const faculties = [
  "Ingeniería",
  "Ciencias de la Salud",
  "Derecho y Ciencias Humanas",
  "Administración y Negocios",
  "Arquitectura",
];

export default function RegisterModal({ isOpen, onClose, onSwitchToLogin }) {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [faculty, setFaculty] = useState("Ingeniería");
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!fullName.trim()) {
      setError("Ingresa tu nombre completo.");
      return;
    }

    if (!normalizedEmail.endsWith("@utp.edu.pe")) {
      setError("Usa tu correo institucional (@utp.edu.pe).");
      return;
    }

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    setError("");
    setFullName("");
    setEmail("");
    setPassword("");
    setFaculty("Ingeniería");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4">
      <div className="w-full max-w-105 bg-white rounded-2xl shadow-[0_24px_60px_rgba(15,23,42,0.18)] border border-slate-100 overflow-hidden">
        <div className="h-1.5 w-full bg-linear-to-r from-indigo-600 to-violet-600" />

        <div className="p-7 sm:p-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-950">
              <svg className="w-6 h-6 text-indigo-600" aria-hidden="true">
                <use href="/sprite.svg#icon-logo" />
              </svg>
              <span className="text-base font-bold tracking-[-0.03em]">
                UniQuest
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar modal"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" aria-hidden="true">
                <use href="/sprite.svg#icon-close" />
              </svg>
            </button>
          </div>

          <div className="mt-5">
            <h2 className="text-[22px] font-extrabold text-slate-950 tracking-[-0.03em]">
              Crear cuenta
            </h2>
            <p className="text-xs font-normal text-slate-400 mt-1">
              Acceso exclusivo con credenciales institucionales UTP.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
            <div>
              <label
                htmlFor="register-name"
                className="block text-xs font-semibold text-slate-800 mb-1.5"
              >
                Nombre completo
              </label>
              <input
                id="register-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ana Pérez"
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-xs font-semibold text-slate-800 mb-1.5"
              >
                Correo institucional
              </label>
              <input
                id="register-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="u12345678@utp.edu.pe"
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs font-semibold text-slate-800 mb-1.5"
              >
                Contraseña
              </label>
              <input
                id="register-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="register-faculty"
                className="block text-xs font-semibold text-slate-800 mb-1.5"
              >
                Facultad
              </label>
              <div className="relative">
                <select
                  id="register-faculty"
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  className="w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors cursor-pointer"
                >
                  {faculties.map((item) => (
                    <option key={item} value={item}>
                      {item}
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

            {error && (
              <p className="text-xs font-medium text-rose-600">{error}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 mt-1 rounded-xl text-[13px] font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 transition-all shadow-xs cursor-pointer"
            >
              Crear cuenta
            </button>
          </form>

          <div className="mt-5 text-center space-y-2">
            <p className="text-xs font-normal text-slate-400">
              Redes sociales bloqueadas
            </p>
            <p className="text-xs font-normal text-slate-500">
              ¿Ya tienes cuenta?{" "}
              <button
                type="button"
                onClick={onSwitchToLogin}
                className="font-semibold text-indigo-600 underline hover:text-indigo-700 cursor-pointer"
              >
                Iniciar sesión
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
