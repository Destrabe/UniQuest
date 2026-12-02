"use client";

import { useState } from "react";
import { loginUser } from "@/firebase/authService";

export default function LoginModal({ isOpen, onClose, onSwitchToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setEmail("");
    setPassword("");
    setError("");
    onClose();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    if (password.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      await loginUser({ email: normalizedEmail, password });
      handleClose();
    } catch {
      setError("Correo o contraseña incorrectos.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4">
      <div className="w-full max-w-md bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden">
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
              onClick={handleClose}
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
              Iniciar sesión
            </h2>
            <p className="text-xs font-normal text-slate-400 mt-1">
              Ingresa con tu cuenta institucional o de administración.
            </p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-800 mb-1.5"
              >
                Correo electrónico
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="u12345678@utp.edu.pe"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-slate-800 mb-1.5"
              >
                Contraseña
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 8 caracteres"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
              />
            </div>

            {error && (
              <p className="text-xs font-medium text-rose-600">{error}</p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 mt-1 rounded-xl text-[13px] font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 transition-all shadow-xs cursor-pointer"
            >
              {submitting ? "Ingresando..." : "Iniciar sesión"}
            </button>
          </form>

          <div className="mt-5 text-center space-y-2">
            <p className="text-xs font-normal text-slate-400">
              Redes sociales bloqueadas
            </p>
            <p className="text-xs font-normal text-slate-500">
              ¿Aún no tienes cuenta?{" "}
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onSwitchToRegister();
                }}
                className="font-semibold text-indigo-600 underline hover:text-indigo-700 cursor-pointer"
              >
                Registrarse
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
