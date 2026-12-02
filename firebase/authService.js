import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { auth, db } from "./firebase";

export async function registerUser({ username, email, password, faculty }) {
  const cleanEmail = email.trim().toLowerCase();
  const credential = await createUserWithEmailAndPassword(
    auth,
    cleanEmail,
    password,
  );

  const profile = {
    uid: credential.user.uid,
    username: username.trim(),
    email: cleanEmail,
    faculty,
    role: "USER",
    verified: true,
    createdAt: serverTimestamp(),
  };

  await setDoc(doc(db, "users", credential.user.uid), profile);
  return { ...profile, role: "USER" };
}

export async function loginUser({ email, password }) {
  const cleanEmail = email.trim().toLowerCase();
  const credential = await signInWithEmailAndPassword(
    auth,
    cleanEmail,
    password,
  );
  return credential.user;
}

export async function logoutUser() {
  await signOut(auth);
}

export async function getUserProfile(uid) {
  if (!uid) return null;
  const snapshot = await getDoc(doc(db, "users", uid));
  if (!snapshot.exists()) return null;
  return { uid: snapshot.id, ...snapshot.data() };
}

export async function getAllUsers() {
  const usersRef = collection(db, "users");
  const q = query(usersRef, orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({
    uid: item.id,
    ...item.data(),
  }));
}

export async function updateUserRole(uid, role) {
  const validRole = role === "ADMIN" ? "ADMIN" : "USER";
  await updateDoc(doc(db, "users", uid), {
    role: validRole,
  });
  return validRole;
}
