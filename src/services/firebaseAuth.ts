import {
  browserLocalPersistence,
  GoogleAuthProvider,
  setPersistence,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import { auth } from '../firebase/config';
import type { User } from 'firebase/auth';

export const ADMIN_EMAILS = [
  'hasnainkhanhk6139@gmail.com',
  'mrhk6139@gmail.com',
] as const;

export function isAdminUser(user: User | null): boolean {
  const email = user?.email?.trim().toLowerCase();
  return Boolean(email && ADMIN_EMAILS.includes(email as (typeof ADMIN_EMAILS)[number]));
}

const googleProvider = new GoogleAuthProvider();

export async function signInWithGoogle() {
  await setPersistence(auth, browserLocalPersistence);
  return signInWithPopup(auth, googleProvider);
}

export function logout() {
  return signOut(auth);
}
