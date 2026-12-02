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
  setDoc,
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

function roundOneDecimal(value) {
  return Math.round(value * 10) / 10;
}

function calculateMetrics(reviews) {
  const count = reviews.length;
  if (count === 0) {
    return {
      rating: 0,
      clarity: 0,
      methodology: 0,
      difficulty: 0,
      reviewsCount: 0,
    };
  }

  const sumRating = reviews.reduce(
    (acc, item) => acc + Number(item.rating || 0),
    0,
  );
  const sumClarity = reviews.reduce(
    (acc, item) => acc + Number(item.clarity ?? item.rating ?? 0),
    0,
  );
  const sumMethodology = reviews.reduce(
    (acc, item) => acc + Number(item.methodology ?? item.rating ?? 0),
    0,
  );
  const sumDifficulty = reviews.reduce(
    (acc, item) => acc + Number(item.difficulty ?? item.rating ?? 0),
    0,
  );

  return {
    rating: roundOneDecimal(sumRating / count),
    clarity: roundOneDecimal(sumClarity / count),
    methodology: roundOneDecimal(sumMethodology / count),
    difficulty: roundOneDecimal(sumDifficulty / count),
    reviewsCount: count,
  };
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

export async function getTeacherReviews(teacherId) {
  const reviewsRef = collection(db, "teachers", String(teacherId), "reviews");
  const q = query(reviewsRef, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function getAllTeachers() {
  const snapshot = await getDocs(collection(db, "teachers"));
  const teachers = await Promise.all(
    snapshot.docs.map(async (teacherDoc) => {
      const base = formatTeacherDoc(teacherDoc);
      const reviews = await getTeacherReviews(teacherDoc.id);
      const metrics = calculateMetrics(reviews);
      return {
        ...base,
        ...metrics,
      };
    }),
  );

  return teachers.sort((a, b) => b.rating - a.rating);
}

export async function getFeaturedTeachers(limitCount = 3) {
  const all = await getAllTeachers();
  return all.slice(0, limitCount);
}

export async function getTeacherById(teacherId) {
  const normalizedId = String(teacherId);
  const teacherRef = doc(db, "teachers", normalizedId);
  const snapshot = await getDoc(teacherRef);
  if (!snapshot.exists()) return null;

  const base = formatTeacherDoc(snapshot);
  const reviews = await getTeacherReviews(normalizedId);
  const metrics = calculateMetrics(reviews);

  if (
    base.reviewsCount !== metrics.reviewsCount ||
    base.rating !== metrics.rating ||
    base.clarity !== metrics.clarity ||
    base.methodology !== metrics.methodology ||
    base.difficulty !== metrics.difficulty
  ) {
    updateDoc(teacherRef, metrics).catch(() => {});
  }

  return {
    ...base,
    ...metrics,
  };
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

export async function addTeacherReview(
  teacherId,
  { rating, clarity, methodology, difficulty, term, comment, userId, username },
) {
  const normalizedId = String(teacherId);
  const teacherRef = doc(db, "teachers", normalizedId);
  const teacherSnap = await getDoc(teacherRef);

  if (!teacherSnap.exists()) {
    throw new Error("Docente no encontrado");
  }

  const numRating = Number(rating);
  const numClarity = Number(clarity);
  const numMethodology = Number(methodology);
  const numDifficulty = Number(difficulty);
  const cleanUsername = username ? String(username).trim() : null;

  const reviewsRef = collection(db, "teachers", normalizedId, "reviews");
  const created = await addDoc(reviewsRef, {
    rating: numRating,
    clarity: numClarity,
    methodology: numMethodology,
    difficulty: numDifficulty,
    term,
    comment,
    userId: userId || null,
    username: cleanUsername,
    createdAt: serverTimestamp(),
  });

  const updatedReviews = await getTeacherReviews(normalizedId);
  const metrics = calculateMetrics(updatedReviews);

  await updateDoc(teacherRef, metrics);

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
      username: cleanUsername,
    },
    metrics,
  };
}

export async function updateTeacherReview(
  teacherId,
  reviewId,
  { rating, clarity, methodology, difficulty, term, comment },
) {
  const normalizedTeacherId = String(teacherId);
  const normalizedReviewId = String(reviewId);

  const numRating = Number(rating);
  const numClarity = Number(clarity);
  const numMethodology = Number(methodology);
  const numDifficulty = Number(difficulty);

  const reviewRef = doc(
    db,
    "teachers",
    normalizedTeacherId,
    "reviews",
    normalizedReviewId,
  );

  await updateDoc(reviewRef, {
    rating: numRating,
    clarity: numClarity,
    methodology: numMethodology,
    difficulty: numDifficulty,
    term,
    comment,
    updatedAt: serverTimestamp(),
  });

  const updatedReviews = await getTeacherReviews(normalizedTeacherId);
  const metrics = calculateMetrics(updatedReviews);

  await updateDoc(doc(db, "teachers", normalizedTeacherId), metrics);

  return {
    updatedFields: {
      rating: numRating,
      clarity: numClarity,
      methodology: numMethodology,
      difficulty: numDifficulty,
      term,
      comment,
    },
    metrics,
  };
}

export async function deleteTeacherReview(teacherId, reviewId) {
  const normalizedTeacherId = String(teacherId);
  const normalizedReviewId = String(reviewId);

  await deleteDoc(
    doc(db, "teachers", normalizedTeacherId, "reviews", normalizedReviewId),
  );

  const remaining = await getTeacherReviews(normalizedTeacherId);
  const metrics = calculateMetrics(remaining);

  await updateDoc(doc(db, "teachers", normalizedTeacherId), metrics);

  return metrics;
}

export async function isTeacherFavorite(userId, teacherId) {
  if (!userId || !teacherId) return false;
  const favRef = doc(
    db,
    "users",
    String(userId),
    "favorites",
    String(teacherId),
  );
  const snapshot = await getDoc(favRef);
  return snapshot.exists();
}

export async function toggleFavoriteTeacher(userId, teacherId) {
  const normalizedUserId = String(userId);
  const normalizedTeacherId = String(teacherId);
  const favRef = doc(
    db,
    "users",
    normalizedUserId,
    "favorites",
    normalizedTeacherId,
  );
  const snapshot = await getDoc(favRef);

  if (snapshot.exists()) {
    await deleteDoc(favRef);
    return false;
  }

  await setDoc(favRef, {
    teacherId: normalizedTeacherId,
    createdAt: serverTimestamp(),
  });
  return true;
}

export async function getFavoriteTeachers(userId) {
  if (!userId) return [];
  const favsRef = collection(db, "users", String(userId), "favorites");
  const snapshot = await getDocs(favsRef);
  const favoriteIds = snapshot.docs.map((item) => item.id);

  if (favoriteIds.length === 0) return [];

  const allTeachers = await getAllTeachers();
  return allTeachers.filter((teacher) =>
    favoriteIds.includes(String(teacher.id)),
  );
}

export async function getPlatformStats() {
  const teachers = await getAllTeachers();
  const reviewsCount = teachers.reduce(
    (acc, teacher) => acc + Number(teacher.reviewsCount || 0),
    0,
  );

  const ratedTeachers = teachers.filter((teacher) => teacher.reviewsCount > 0);
  const averageRating =
    ratedTeachers.length > 0
      ? roundOneDecimal(
          ratedTeachers.reduce((acc, teacher) => acc + teacher.rating, 0) /
            ratedTeachers.length,
        )
      : 0;

  return {
    teachersCount: teachers.length,
    reviewsCount,
    averageRating,
  };
}
