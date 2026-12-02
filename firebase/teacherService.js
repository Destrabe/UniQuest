import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { getFacultyTheme } from "./constants";
import { db } from "./firebase";

function buildInitials(fullName) {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "DC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function formatTeacherDoc(snapshot) {
  const data = snapshot.data();
  const theme = getFacultyTheme(data.faculty);
  return {
    id: snapshot.id,
    initials: data.initials || buildInitials(data.name || ""),
    name: data.name || "",
    course: data.course || "",
    faculty: data.faculty || "",
    facultyStyle: theme.badge,
    avatarGradient: theme.gradient,
    rating: Number(data.rating || 0),
    clarity: Number(data.clarity || 0),
    methodology: Number(data.methodology || 0),
    difficulty: Number(data.difficulty || 0),
    reviewsCount: Number(data.reviewsCount || 0),
  };
}

export async function getAllTeachers() {
  const snapshot = await getDocs(collection(db, "teachers"));
  return snapshot.docs
    .map(formatTeacherDoc)
    .sort((a, b) => b.rating - a.rating);
}

export async function getFeaturedTeachers(limitCount = 3) {
  const all = await getAllTeachers();
  return all.slice(0, limitCount);
}

export async function getTeacherById(teacherId) {
  const snapshot = await getDoc(doc(db, "teachers", String(teacherId)));
  if (!snapshot.exists()) return null;
  return formatTeacherDoc(snapshot);
}

export async function createTeacher({ name, course, faculty }) {
  const cleanName = name.trim();
  const cleanCourse = course.trim();
  const payload = {
    name: cleanName,
    initials: buildInitials(cleanName),
    course: cleanCourse,
    faculty,
    rating: 0,
    clarity: 0,
    methodology: 0,
    difficulty: 0,
    reviewsCount: 0,
    createdAt: serverTimestamp(),
  };

  const created = await addDoc(collection(db, "teachers"), payload);
  const theme = getFacultyTheme(faculty);

  return {
    id: created.id,
    ...payload,
    facultyStyle: theme.badge,
    avatarGradient: theme.gradient,
  };
}

export async function updateTeacher(teacherId, { name, course, faculty }) {
  const normalizedId = String(teacherId);
  const cleanName = name.trim();
  const cleanCourse = course.trim();
  const initials = buildInitials(cleanName);

  await updateDoc(doc(db, "teachers", normalizedId), {
    name: cleanName,
    initials,
    course: cleanCourse,
    faculty,
  });

  const theme = getFacultyTheme(faculty);

  return {
    id: normalizedId,
    name: cleanName,
    initials,
    course: cleanCourse,
    faculty,
    facultyStyle: theme.badge,
    avatarGradient: theme.gradient,
  };
}

export async function deleteTeacher(teacherId) {
  await deleteDoc(doc(db, "teachers", String(teacherId)));
}

export async function getTeacherReviews(teacherId) {
  const reviewsRef = collection(db, "teachers", String(teacherId), "reviews");
  const q = query(reviewsRef, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function getUserReviews(userId) {
  if (!userId) return [];
  const teachers = await getAllTeachers();
  const reviewsByTeacher = await Promise.all(
    teachers.map(async (teacher) => {
      const reviews = await getTeacherReviews(teacher.id);
      return reviews
        .filter((review) => review.userId === userId)
        .map((review) => ({
          ...review,
          teacherId: teacher.id,
          teacherName: teacher.name,
          teacherCourse: teacher.course,
          teacherFaculty: teacher.faculty,
          teacherInitials: teacher.initials,
          teacherAvatarGradient: teacher.avatarGradient,
          teacherFacultyStyle: teacher.facultyStyle,
        }));
    }),
  );

  return reviewsByTeacher.flat().sort((a, b) => {
    const timeA = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
    const timeB = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
    return timeB - timeA;
  });
}

function roundOneDecimal(value) {
  return Math.round(value * 10) / 10;
}

export async function addTeacherReview(
  teacherId,
  { rating, clarity, methodology, difficulty, term, comment, userId },
) {
  const normalizedId = String(teacherId);
  const teacherRef = doc(db, "teachers", normalizedId);
  const teacherSnap = await getDoc(teacherRef);

  if (!teacherSnap.exists()) {
    throw new Error("Docente no encontrado");
  }

  const current = teacherSnap.data();
  const oldCount = Number(current.reviewsCount || 0);
  const newCount = oldCount + 1;

  const numRating = Number(rating);
  const numClarity = Number(clarity);
  const numMethodology = Number(methodology);
  const numDifficulty = Number(difficulty);

  const nextRating = roundOneDecimal(
    (Number(current.rating || 0) * oldCount + numRating) / newCount,
  );
  const nextClarity = roundOneDecimal(
    (Number(current.clarity || 0) * oldCount + numClarity) / newCount,
  );
  const nextMethodology = roundOneDecimal(
    (Number(current.methodology || 0) * oldCount + numMethodology) / newCount,
  );
  const nextDifficulty = roundOneDecimal(
    (Number(current.difficulty || 0) * oldCount + numDifficulty) / newCount,
  );

  const reviewsRef = collection(db, "teachers", normalizedId, "reviews");
  const created = await addDoc(reviewsRef, {
    rating: numRating,
    clarity: numClarity,
    methodology: numMethodology,
    difficulty: numDifficulty,
    term,
    comment,
    userId: userId || null,
    createdAt: serverTimestamp(),
  });

  await updateDoc(teacherRef, {
    rating: nextRating,
    clarity: nextClarity,
    methodology: nextMethodology,
    difficulty: nextDifficulty,
    reviewsCount: newCount,
  });

  return {
    review: {
      id: created.id,
      rating: numRating,
      clarity: numClarity,
      methodology: numMethodology,
      difficulty: numDifficulty,
      term,
      comment,
      userId: userId || null,
    },
    metrics: {
      rating: nextRating,
      clarity: nextClarity,
      methodology: nextMethodology,
      difficulty: nextDifficulty,
      reviewsCount: newCount,
    },
  };
}
