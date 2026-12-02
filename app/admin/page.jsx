"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ConfirmDeleteModal from "@/components/confirmDeleteModal";
import { useAuth } from "@/context/authContext";
import { getAllUsers, updateUserRole } from "@/firebase/authService";
import { facultiesList } from "@/firebase/constants";
import {
  createTeacher,
  deleteTeacher,
  getAllTeachers,
  updateTeacher,
} from "@/firebase/teacherService";

export default function AdminPage() {
  const router = useRouter();
  const { user, isAdmin, loadingAuth } = useAuth();

  const [teachers, setTeachers] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingData, setLoadingData] = useState(true);

  const [teacherName, setTeacherName] = useState("");
  const [teacherCourse, setTeacherCourse] = useState("");
  const [teacherFaculty, setTeacherFaculty] = useState(facultiesList[0]);
  const [formError, setFormError] = useState("");
  const [savingTeacher, setSavingTeacher] = useState(false);

  const [editingTeacher, setEditingTeacher] = useState(null);
  const [editName, setEditName] = useState("");
  const [editCourse, setEditCourse] = useState("");
  const [editFaculty, setEditFaculty] = useState(facultiesList[0]);
  const [editError, setEditError] = useState("");
  const [updatingTeacher, setUpdatingTeacher] = useState(false);

  const [teacherToDelete, setTeacherToDelete] = useState(null);
  const [deletingTeacher, setDeletingTeacher] = useState(false);

  const [updatingUid, setUpdatingUid] = useState("");

  useEffect(() => {
    if (loadingAuth) return;
    if (!user || !isAdmin) {
      router.replace("/");
      return;
    }

    let active = true;
    Promise.all([getAllTeachers(), getAllUsers()])
      .then(([teachersData, usersData]) => {
        if (!active) return;
        setTeachers(teachersData);
        setUsers(usersData);
      })
      .finally(() => {
        if (active) setLoadingData(false);
      });

    return () => {
      active = false;
    };
  }, [user, isAdmin, loadingAuth, router]);

  if (loadingAuth || !user || !isAdmin) {
    return (
      <div className="w-full min-h-[calc(100vh-130px)] bg-white flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  const handleCreateTeacher = async (e) => {
    e.preventDefault();
    if (!teacherName.trim() || !teacherCourse.trim()) {
      setFormError("Completa el nombre del docente y el curso.");
      return;
    }

    setSavingTeacher(true);
    setFormError("");

    try {
      const created = await createTeacher({
        name: teacherName,
        course: teacherCourse,
        faculty: teacherFaculty,
      });
      setTeachers((prev) => [created, ...prev]);
      setTeacherName("");
      setTeacherCourse("");
      setTeacherFaculty(facultiesList[0]);
    } catch {
      setFormError("No se pudo registrar el docente. Revisa los permisos.");
    } finally {
      setSavingTeacher(false);
    }
  };

  const handleOpenEdit = (prof) => {
    setEditingTeacher(prof);
    setEditName(prof.name);
    setEditCourse(prof.course);
    setEditFaculty(prof.faculty || facultiesList[0]);
    setEditError("");
  };

  const handleCloseEdit = () => {
    setEditingTeacher(null);
    setEditName("");
    setEditCourse("");
    setEditFaculty(facultiesList[0]);
    setEditError("");
  };

  const handleUpdateTeacher = async (e) => {
    e.preventDefault();
    if (!editingTeacher) return;

    if (!editName.trim() || !editCourse.trim()) {
      setEditError("Completa el nombre del docente y el curso.");
      return;
    }

    setUpdatingTeacher(true);
    setEditError("");

    try {
      const updated = await updateTeacher(editingTeacher.id, {
        name: editName,
        course: editCourse,
        faculty: editFaculty,
      });

      setTeachers((prev) =>
        prev.map((item) =>
          item.id === editingTeacher.id ? { ...item, ...updated } : item,
        ),
      );
      handleCloseEdit();
    } catch {
      setEditError("No se pudo actualizar el docente. Revisa los permisos.");
    } finally {
      setUpdatingTeacher(false);
    }
  };

  const handleConfirmDeleteTeacher = async () => {
    if (!teacherToDelete || deletingTeacher) return;
    setDeletingTeacher(true);

    try {
      await deleteTeacher(teacherToDelete.id);
      setTeachers((prev) =>
        prev.filter((item) => item.id !== teacherToDelete.id),
      );
      setTeacherToDelete(null);
    } finally {
      setDeletingTeacher(false);
    }
  };

  const handleToggleRole = async (targetUser) => {
    if (targetUser.uid === user.uid) return;
    const nextRole = targetUser.role === "ADMIN" ? "USER" : "ADMIN";
    setUpdatingUid(targetUser.uid);

    try {
      await updateUserRole(targetUser.uid, nextRole);
      setUsers((prev) =>
        prev.map((item) =>
          item.uid === targetUser.uid ? { ...item, role: nextRole } : item,
        ),
      );
    } finally {
      setUpdatingUid("");
    }
  };

  return (
    <div className="w-full min-h-[calc(100vh-130px)] bg-linear-to-b from-[#f8f9ff] via-white to-white">
      <div className="max-w-285 mx-auto px-6 sm:px-8 pt-10 pb-24">
        <div>
          <span className="block text-xs font-semibold tracking-wider uppercase text-indigo-600">
            ADMINISTRACIÓN
          </span>
          <h1 className="text-3xl sm:text-[36px] font-extrabold text-slate-950 tracking-[-0.04em] leading-[1.1] mt-1.5">
            Panel de control
          </h1>
          <p className="text-[13px] font-normal text-slate-500 mt-1.5">
            Gestiona el directorio de docentes y asigna permisos de
            administrador.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
            <h2 className="text-[15px] font-bold tracking-[-0.02em] text-slate-950">
              Agregar docente
            </h2>
            <p className="text-xs font-normal text-slate-400 mt-0.5">
              Se publicará en el directorio académico para recibir reseñas.
            </p>

            <form onSubmit={handleCreateTeacher} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="admin-teacher-name"
                  className="block text-xs font-semibold text-slate-800 mb-1.5"
                >
                  Nombre del docente
                </label>
                <input
                  id="admin-teacher-name"
                  type="text"
                  value={teacherName}
                  onChange={(e) => setTeacherName(e.target.value)}
                  placeholder="Ej. Ana Torres"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-teacher-course"
                  className="block text-xs font-semibold text-slate-800 mb-1.5"
                >
                  Curso que dicta
                </label>
                <input
                  id="admin-teacher-course"
                  type="text"
                  value={teacherCourse}
                  onChange={(e) => setTeacherCourse(e.target.value)}
                  placeholder="Ej. Matemáticas"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-teacher-faculty"
                  className="block text-xs font-semibold text-slate-800 mb-1.5"
                >
                  Facultad
                </label>
                <div className="relative">
                  <select
                    id="admin-teacher-faculty"
                    value={teacherFaculty}
                    onChange={(e) => setTeacherFaculty(e.target.value)}
                    className="w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors cursor-pointer"
                  >
                    {facultiesList.map((faculty) => (
                      <option key={faculty} value={faculty}>
                        {faculty}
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

              {formError && (
                <p className="text-xs font-medium text-rose-600">{formError}</p>
              )}

              <button
                type="submit"
                disabled={savingTeacher}
                className="w-full py-3 rounded-xl text-[13px] font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 transition-all shadow-xs cursor-pointer"
              >
                {savingTeacher ? "Guardando..." : "Registrar docente"}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold tracking-[-0.02em] text-slate-950">
                Docentes registrados ({teachers.length})
              </h2>
            </div>

            {loadingData ? (
              <div className="mt-4 space-y-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-16 rounded-xl bg-slate-50 animate-pulse"
                  />
                ))}
              </div>
            ) : teachers.length === 0 ? (
              <p className="mt-6 text-[13px] font-normal text-slate-400">
                Aún no has registrado ningún docente.
              </p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100">
                {teachers.map((prof) => (
                  <div
                    key={prof.id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full bg-linear-to-br ${prof.avatarGradient} text-white font-semibold text-xs flex items-center justify-center shrink-0`}
                      >
                        {prof.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[13px] font-bold text-slate-950 truncate">
                          {prof.name}
                        </p>
                        <p className="text-xs font-normal text-slate-500 truncate">
                          {prof.course} · {prof.faculty}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(prof)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-indigo-600 hover:bg-indigo-50 hover:border-indigo-200 transition-colors cursor-pointer"
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => setTeacherToDelete(prof)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <section className="mt-8 bg-white rounded-2xl border border-slate-200/80 p-6 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
          <h2 className="text-[15px] font-bold tracking-[-0.02em] text-slate-950">
            Usuarios y roles ({users.length})
          </h2>
          <p className="text-xs font-normal text-slate-400 mt-0.5">
            Todos los usuarios se registran con el rol USER por defecto.
          </p>

          {loadingData ? (
            <div className="mt-4 h-32 rounded-xl bg-slate-50 animate-pulse" />
          ) : users.length === 0 ? (
            <p className="mt-6 text-[13px] font-normal text-slate-400">
              No hay usuarios registrados en Firestore todavía.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full border-collapse text-left min-w-140">
                <thead>
                  <tr className="border-b border-slate-100 text-xs font-semibold text-slate-500">
                    <th className="py-3 pr-4">Usuario</th>
                    <th className="py-3 px-4">Correo</th>
                    <th className="py-3 px-4">Facultad</th>
                    <th className="py-3 px-4">Rol</th>
                    <th className="py-3 pl-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {users.map((item) => {
                    const isSelf = item.uid === user.uid;
                    const itemIsAdmin = item.role === "ADMIN";

                    return (
                      <tr key={item.uid}>
                        <td className="py-3.5 pr-4 font-semibold text-slate-900">
                          {item.username || item.fullName || "Sin alias"}
                        </td>
                        <td className="py-3.5 px-4 text-slate-600">
                          {item.email}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500">
                          {item.faculty || "-"}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                              itemIsAdmin
                                ? "bg-indigo-50 text-indigo-600"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            {item.role || "USER"}
                          </span>
                        </td>
                        <td className="py-3.5 pl-4 text-right">
                          {isSelf ? (
                            <span className="text-xs font-normal text-slate-400">
                              Tu cuenta
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={updatingUid === item.uid}
                              onClick={() => handleToggleRole(item)}
                              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors cursor-pointer"
                            >
                              {itemIsAdmin ? "Pasar a USER" : "Hacer ADMIN"}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {editingTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-md p-4">
          <div className="w-full max-w-md bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200/80 overflow-hidden">
            <div className="h-1.5 w-full bg-linear-to-r from-indigo-600 to-violet-600" />

            <div className="p-7 sm:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-950 tracking-[-0.03em]">
                    Editar docente
                  </h2>
                  <p className="text-xs font-normal text-slate-400 mt-0.5">
                    Actualiza el nombre, curso o facultad del docente.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleCloseEdit}
                  aria-label="Cerrar modal"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" aria-hidden="true">
                    <use href="/sprite.svg#icon-close" />
                  </svg>
                </button>
              </div>

              <form onSubmit={handleUpdateTeacher} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="edit-teacher-name"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    Nombre del docente
                  </label>
                  <input
                    id="edit-teacher-name"
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-teacher-course"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    Curso que dicta
                  </label>
                  <input
                    id="edit-teacher-course"
                    type="text"
                    value={editCourse}
                    onChange={(e) => setEditCourse(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                  />
                </div>

                <div>
                  <label
                    htmlFor="edit-teacher-faculty"
                    className="block text-xs font-semibold text-slate-800 mb-1.5"
                  >
                    Facultad
                  </label>
                  <div className="relative">
                    <select
                      id="edit-teacher-faculty"
                      value={editFaculty}
                      onChange={(e) => setEditFaculty(e.target.value)}
                      className="w-full appearance-none px-3.5 py-2.5 pr-10 rounded-xl bg-slate-50/90 border border-slate-200/80 text-[13px] text-slate-900 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors cursor-pointer"
                    >
                      {facultiesList.map((faculty) => (
                        <option key={faculty} value={faculty}>
                          {faculty}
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

                {editError && (
                  <p className="text-xs font-medium text-rose-600">
                    {editError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={updatingTeacher}
                  className="w-full py-3 rounded-xl text-[13px] font-semibold text-white bg-linear-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 transition-all shadow-xs cursor-pointer"
                >
                  {updatingTeacher ? "Guardando cambios..." : "Guardar cambios"}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        isOpen={Boolean(teacherToDelete)}
        title="¿Estás seguro de eliminar este docente?"
        description="Esta acción no se puede deshacer y eliminará al docente del directorio académico."
        itemSummary={
          teacherToDelete
            ? `${teacherToDelete.name} · ${teacherToDelete.course} (${teacherToDelete.faculty})`
            : ""
        }
        loading={deletingTeacher}
        onCancel={() => {
          if (!deletingTeacher) setTeacherToDelete(null);
        }}
        onConfirm={handleConfirmDeleteTeacher}
      />
    </div>
  );
}
