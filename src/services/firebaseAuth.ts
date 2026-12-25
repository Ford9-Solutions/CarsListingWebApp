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

export function isAuthorizedAdminEmail(emailValue: string | null | undefined): boolean {
  const email = emailValue?.trim().toLowerCase();
  return Boolean(email && ADMIN_EMAILS.includes(email as (typeof ADMIN_EMAILS)[number]));
}

export function isAdminUser(user: User | null): boolean {
  return Boolean(user?.emailVerified && isAuthorizedAdminEmail(user.email));
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export async function signInWithGoogle() {
  await setPersistence(auth, browserLocalPersistence);
  return signInWithPopup(auth, googleProvider);
}

export function logout() {
  return signOut(auth);
}
