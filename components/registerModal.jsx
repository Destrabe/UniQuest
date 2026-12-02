"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/authContext";
import { registerUser } from "@/firebase/authService";
import { facultiesList } from "@/firebase/constants";

export default function RegisterModal({ isOpen, onClose, onSwitchToLogin }) {
  const { refreshProfile } = useAuth();
  const [step, setStep] = useState("form");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [faculty, setFaculty] = useState(facultiesList[0]);

  const [digits, setDigits] = useState(["", "", "", ""]);
  const [otpToken, setOtpToken] = useState("");
  const [otpExpiresAt, setOtpExpiresAt] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(30);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);

  const inputRefs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    if (!isOpen || step !== "verify" || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [isOpen, step, secondsLeft]);

  if (!isOpen) return null;

  const resetAll = () => {
    setStep("form");
    setUsername("");
    setEmail("");
    setPassword("");
    setFaculty(facultiesList[0]);
    setDigits(["", "", "", ""]);
    setOtpToken("");
    setOtpExpiresAt(0);
    setSecondsLeft(30);
    setError("");
  };

  const handleClose = () => {
    resetAll();
    onClose();
  };

  const requestVerificationCode = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    const response = await fetch("/api/send-code", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: normalizedEmail,
        username: username.trim(),
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "No se pudo enviar el código.");
    }

    setOtpToken(data.token);
    setOtpExpiresAt(data.expiresAt);
    setDigits(["", "", "", ""]);
    setSecondsLeft(30);
  };

  const handleSendStep = async (e) => {
    e.preventDefault();
    const cleanUsername = username.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (cleanUsername.length < 3) {
      setError("Ingresa un alias de al menos 3 caracteres.");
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

    setSubmitting(true);
    setError("");

    try {
      await requestVerificationCode();
      setStep("verify");
      setTimeout(() => {
        inputRefs[0].current?.focus();
      }, 60);
    } catch (err) {
      setError(err.message || "Error al enviar el código de verificación.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDigitChange = (index, rawValue) => {
    const clean = rawValue.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      return;
    }

    const next = [...digits];
    next[index] = clean[clean.length - 1];
    setDigits(next);
    setError("");

    if (index < 3) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleDigitKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = "";
      setDigits(next);
      inputRefs[index - 1].current?.focus();
    } else if (e.key === "ArrowLeft" && index > 0) {
      inputRefs[index - 1].current?.focus();
    } else if (e.key === "ArrowRight" && index < 3) {
      inputRefs[index + 1].current?.focus();
    }
  };

  const handleDigitPaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 4);
    if (!pasted) return;

    const next = ["", "", "", ""];
    pasted.split("").forEach((char, idx) => {
      next[idx] = char;
    });
    setDigits(next);
    setError("");

    const targetIndex = Math.min(pasted.length, 3);
    inputRefs[targetIndex].current?.focus();
  };

  const handleResend = async () => {
    if (secondsLeft > 0 || resending) return;
    setResending(true);
    setError("");

    try {
      await requestVerificationCode();
      inputRefs[0].current?.focus();
    } catch (err) {
      setError(err.message || "No se pudo reenviar el código.");
    } finally {
      setResending(false);
    }
  };

  const handleVerifyAndCreate = async (e) => {
    e.preventDefault();
    const code = digits.join("");
    if (code.length < 4) {
      setError("Ingresa los 4 dígitos enviados a tu correo.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const normalizedEmail = email.trim().toLowerCase();
      const verifyResponse = await fetch("/api/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: normalizedEmail,
          code,
          token: otpToken,
          expiresAt: otpExpiresAt,
        }),
      });

      const verifyData = await verifyResponse.json();
      if (!verifyResponse.ok) {
        setError(verifyData.error || "Código incorrecto.");
        setSubmitting(false);
        return;
      }

      const created = await registerUser({
        username,
        email: normalizedEmail,
        password,
        faculty,
      });
      await refreshProfile(created.uid);
      resetAll();
      onClose();
    } catch (err) {
      if (err?.code === "auth/email-already-in-use") {
        setError("Este correo institucional ya tiene una cuenta registrada.");
      } else {
        setError("No se pudo completar el registro. Intenta nuevamente.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const formattedTimer = `0:${String(secondsLeft).padStart(2, "0")}`;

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

          {step === "form" ? (
            <>
              <div className="mt-5">
                <h2 className="text-[22px] font-extrabold text-slate-950 tracking-[-0.03em]">
                  Crear cuenta
                </h2>
                <p className="text-xs font-normal text-slate-400 mt-1">
                  Acceso exclusivo con credenciales institucionales UTP.
                </p>
              </div>

              <form
                onSubmit={handleSendStep}
                noValidate
                className="mt-5 space-y-3.5"
              >
                <div>
                  <label
                    htmlFor="register-username"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    Usuario o alias
                  </label>
                  <input
                    id="register-username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ej. halcon_utp"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                  />
                  <p className="text-[11px] font-normal text-slate-400 mt-1.5">
                    No uses tu nombre real para mantener tu anonimato parcial.
                  </p>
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
                      {facultiesList.map((item) => (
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
                  disabled={submitting}
                  className="w-full py-3 mt-1 rounded-xl text-[13px] font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 transition-all shadow-xs cursor-pointer"
                >
                  {submitting ? "Enviando código..." : "Continuar"}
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
                    onClick={() => {
                      resetAll();
                      onSwitchToLogin();
                    }}
                    className="font-semibold text-indigo-600 underline hover:text-indigo-700 cursor-pointer"
                  >
                    Iniciar sesión
                  </button>
                </p>
              </div>
            </>
          ) : (
            <form onSubmit={handleVerifyAndCreate} className="mt-6 text-center">
              <h2 className="text-[22px] font-extrabold text-slate-950 tracking-[-0.03em] leading-snug">
                Enviamos un código a tu correo para confirmarlo
              </h2>
              <p className="text-xs font-normal text-slate-500 mt-2 leading-relaxed">
                Ingresa los 4 dígitos que enviamos a{" "}
                <strong className="font-semibold text-slate-800">
                  {email.trim().toLowerCase()}
                </strong>
              </p>

              <div
                onPaste={handleDigitPaste}
                className="mt-6 bg-slate-100/90 border border-slate-200/80 rounded-2xl px-5 py-5 flex items-center justify-center gap-4"
              >
                {digits.map((digit, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <input
                      ref={inputRefs[index]}
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleDigitChange(index, e.target.value)}
                      onKeyDown={(e) => handleDigitKeyDown(index, e)}
                      aria-label={`Dígito ${index + 1}`}
                      className="w-11 h-11 text-center text-2xl font-extrabold text-slate-950 bg-transparent focus:outline-none"
                    />
                    <span
                      className={`w-7 h-0.75 rounded-full transition-colors ${
                        digit ? "bg-indigo-600" : "bg-slate-400"
                      }`}
                    />
                  </div>
                ))}
              </div>

              <div className="mt-5 text-xs text-slate-500">
                {secondsLeft > 0 ? (
                  <span>
                    <span className="underline text-slate-400">
                      Reenviar código
                    </span>{" "}
                    en {formattedTimer} segundos
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={resending}
                    onClick={handleResend}
                    className="font-semibold text-indigo-600 underline hover:text-indigo-700 disabled:opacity-50 cursor-pointer"
                  >
                    {resending ? "Reenviando..." : "Reenviar código"}
                  </button>
                )}
              </div>

              {error && (
                <p className="mt-3 text-xs font-medium text-rose-600">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || digits.join("").length < 4}
                className="w-full py-3 mt-5 rounded-xl text-[13px] font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-50 transition-all shadow-xs cursor-pointer"
              >
                {submitting ? "Verificando..." : "Verificar y crear cuenta"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setStep("form");
                  setError("");
                }}
                className="mt-3.5 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              >
                Cambiar correo institucional
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
