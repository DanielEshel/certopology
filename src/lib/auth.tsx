'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  setDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  type AppEnvironment,
  DEV_ADMIN_EMAIL,
  isDevAdminEmail,
  isValidEmail,
  normalizeEmail,
  resolveAppEnvironment,
} from '@/lib/app-env';
import {
  auth,
  buildFirestoreErrorInfo,
  createGoogleAuthProvider,
  db,
  isGoogleAccountUser,
  OperationType,
} from '@/lib/firebase';

export type DevAccessStatus =
  | 'loading'
  | 'approved'
  | 'unrequested'
  | 'pending'
  | 'revoked'
  | 'error';

export type DevAccessEntryStatus = 'pending' | 'approved' | 'revoked';

export interface DevAccessEntry {
  email: string;
  status: DevAccessEntryStatus;
  uid?: string;
  displayName?: string;
  photoURL?: string;
  note?: string;
  requestedAt?: number;
  updatedAt: number;
  updatedBy: string;
}

export interface AuthContextValue {
  appEnv: AppEnvironment;
  isDevEnv: boolean;
  user: User | null;
  authLoading: boolean;
  signingIn: boolean;
  isAdmin: boolean;
  canAccessApp: boolean;
  devAccessStatus: DevAccessStatus;
  devAccessEntry: DevAccessEntry | null;
  devAccessError: string | null;
  allDevAccessEntries: DevAccessEntry[];
  pendingRequestCount: number;
  authError: string | null;
  popupFallbackUrl: string | null;
  isEmbeddedPreview: boolean;
  devManagerOpen: boolean;
  setDevManagerOpen: (open: boolean) => void;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  requestDevAccess: (note?: string) => Promise<void>;
  approveDevEmail: (email: string, note?: string) => Promise<void>;
  revokeDevEmail: (email: string, note?: string) => Promise<void>;
  removeDevEmail: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const POPUP_FALLBACK_CODES = new Set([
  'auth/popup-blocked',
  'auth/popup-closed-by-user',
  'auth/cancelled-popup-request',
  'auth/unauthorized-domain',
]);

function getFirebaseErrorCode(error: unknown): string | null {
  if (
    error &&
    typeof error === 'object' &&
    'code' in error &&
    typeof (error as { code?: unknown }).code === 'string'
  ) {
    return (error as { code: string }).code;
  }
  return null;
}

function getStandaloneUrl(): string {
  if (typeof window === 'undefined') {
    return '';
  }
  const url = new URL(window.location.href);
  if (url.hostname === '127.0.0.1') {
    url.hostname = 'localhost';
  }
  return url.toString();
}

function parseDevAccessEntry(
  id: string,
  data: Record<string, unknown>
): DevAccessEntry | null {
  const email =
    typeof data.email === 'string' ? normalizeEmail(data.email) : normalizeEmail(id);
  const status = data.status;
  if (status !== 'pending' && status !== 'approved' && status !== 'revoked') {
    return null;
  }
  const updatedAt =
    typeof data.updatedAt === 'number' && Number.isFinite(data.updatedAt)
      ? data.updatedAt
      : Date.now();
  const updatedBy =
    typeof data.updatedBy === 'string' ? data.updatedBy : DEV_ADMIN_EMAIL;

  return {
    email,
    status,
    uid: typeof data.uid === 'string' ? data.uid : undefined,
    displayName: typeof data.displayName === 'string' ? data.displayName : undefined,
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : undefined,
    note: typeof data.note === 'string' ? data.note : undefined,
    requestedAt:
      typeof data.requestedAt === 'number' && Number.isFinite(data.requestedAt)
        ? data.requestedAt
        : undefined,
    updatedAt,
    updatedBy,
  };
}

function sanitizeOptionalString(value: string | null | undefined, maxLength: number): string | undefined {
  if (!value) {
    return undefined;
  }
  const trimmed = value.trim();
  if (!trimmed) {
    return undefined;
  }
  return trimmed.slice(0, maxLength);
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [appEnv, setAppEnv] = useState<AppEnvironment>(() => resolveAppEnvironment());
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [devAccessStatus, setDevAccessStatus] = useState<DevAccessStatus>('loading');
  const [devAccessEntry, setDevAccessEntry] = useState<DevAccessEntry | null>(null);
  const [devAccessError, setDevAccessError] = useState<string | null>(null);
  const [allDevAccessEntries, setAllDevAccessEntries] = useState<DevAccessEntry[]>([]);
  const [authError, setAuthError] = useState<string | null>(null);
  const [popupFallbackUrl, setPopupFallbackUrl] = useState<string | null>(null);
  const [isEmbeddedPreview, setIsEmbeddedPreview] = useState(false);
  const [devManagerOpen, setDevManagerOpen] = useState(false);

  useEffect(() => {
    setAppEnv(resolveAppEnvironment(window.location.hostname));
    const embedded = window.self !== window.top;
    setIsEmbeddedPreview(embedded);
    if (embedded) {
      setPopupFallbackUrl(getStandaloneUrl());
    }
  }, []);

  const isDevEnv = appEnv === 'dev';
  const isAdmin = useMemo(() => isDevAdminEmail(user?.email), [user?.email]);

  // Track Firebase Auth session (Google accounts only).
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setAuthLoading(false);
        return;
      }

      if (!isGoogleAccountUser(firebaseUser)) {
        setAuthError('Only Google accounts are supported for signing in.');
        void signOut(auth);
        setUser(null);
        setAuthLoading(false);
        return;
      }

      setUser(firebaseUser);
      setAuthError(null);
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Track dev-access status for non-admin users on dev.
  useEffect(() => {
    if (authLoading) {
      return;
    }

    if (!isDevEnv) {
      setDevAccessStatus('approved');
      setDevAccessEntry(null);
      setDevAccessError(null);
      return;
    }

    if (!user || !user.email) {
      setDevAccessStatus('unrequested');
      setDevAccessEntry(null);
      setDevAccessError(null);
      return;
    }

    if (isAdmin) {
      setDevAccessStatus('approved');
      setDevAccessEntry(null);
      setDevAccessError(null);
      return;
    }

    const emailKey = normalizeEmail(user.email);
    const entryRef = doc(db, 'devAccess', emailKey);
    setDevAccessStatus('loading');
    setDevAccessError(null);

    const unsubscribe: Unsubscribe = onSnapshot(
      entryRef,
      (snapshot) => {
        if (!snapshot.exists()) {
          setDevAccessEntry(null);
          setDevAccessStatus('unrequested');
          setDevAccessError(null);
          return;
        }

        const parsed = parseDevAccessEntry(
          snapshot.id,
          snapshot.data() as Record<string, unknown>
        );
        setDevAccessEntry(parsed);
        if (!parsed) {
          setDevAccessStatus('unrequested');
          return;
        }
        setDevAccessStatus(parsed.status);
        setDevAccessError(null);
      },
      (error) => {
        const errInfo = buildFirestoreErrorInfo(
          error,
          OperationType.GET,
          `devAccess/${emailKey}`
        );
        console.error('Firestore Error: ', JSON.stringify(errInfo));
        setDevAccessStatus('error');
        setDevAccessError(
          error.message.includes('the client is offline')
            ? 'Unable to reach Firestore while offline. Check your connection and reload.'
            : 'Could not verify dev access permissions. Please try again or contact esheld23@gmail.com.'
        );
      }
    );

    return () => unsubscribe();
  }, [authLoading, isDevEnv, user, isAdmin]);

  // Admin listener for all devAccess entries (for esheld23@gmail.com).
  useEffect(() => {
    if (authLoading || !user || !isAdmin) {
      setAllDevAccessEntries([]);
      return;
    }

    const unsubscribe: Unsubscribe = onSnapshot(
      collection(db, 'devAccess'),
      (snapshot) => {
        const items: DevAccessEntry[] = [];
        snapshot.forEach((docSnap) => {
          const parsed = parseDevAccessEntry(
            docSnap.id,
            docSnap.data() as Record<string, unknown>
          );
          if (parsed) {
            items.push(parsed);
          }
        });
        items.sort((a, b) => b.updatedAt - a.updatedAt);
        setAllDevAccessEntries(items);
      },
      (error) => {
        const errInfo = buildFirestoreErrorInfo(
          error,
          OperationType.LIST,
          'devAccess'
        );
        console.error('Firestore Error: ', JSON.stringify(errInfo));
      }
    );

    return () => unsubscribe();
  }, [authLoading, user, isAdmin]);

  const pendingRequestCount = useMemo(
    () => allDevAccessEntries.filter((entry) => entry.status === 'pending').length,
    [allDevAccessEntries]
  );

  const canAccessApp = useMemo(() => {
    if (!isDevEnv) {
      return true;
    }
    if (authLoading || !user) {
      return false;
    }
    return isAdmin || devAccessStatus === 'approved';
  }, [isDevEnv, authLoading, user, isAdmin, devAccessStatus]);

  const signInWithGoogle = useCallback(async (): Promise<User | null> => {
    setAuthError(null);

    if (typeof window !== 'undefined') {
      const standaloneUrl = new URL(window.location.href);
      if (standaloneUrl.hostname === '127.0.0.1') {
        standaloneUrl.hostname = 'localhost';
        window.location.replace(standaloneUrl.toString());
        return null;
      }
    }

    setSigningIn(true);
    try {
      const result = await signInWithPopup(auth, createGoogleAuthProvider());
      if (!isGoogleAccountUser(result.user)) {
        await signOut(auth);
        setAuthError('Only Google accounts are allowed.');
        return null;
      }
      setPopupFallbackUrl(window.self !== window.top ? getStandaloneUrl() : null);
      return result.user;
    } catch (error) {
      const code = getFirebaseErrorCode(error);
      if (code && POPUP_FALLBACK_CODES.has(code)) {
        setPopupFallbackUrl(getStandaloneUrl());
      }

      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        setAuthError('Google sign-in popup was closed before completing.');
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Your browser blocked the Google sign-in popup. Allow popups or open in a full browser tab.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError(
          'This domain is not yet active for Google Sign-In. If just deployed, wait up to 60 seconds and reload.'
        );
      } else {
        setAuthError(
          error instanceof Error ? error.message : 'Unable to sign in with Google right now.'
        );
      }
      return null;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setDevManagerOpen(false);
    setAuthError(null);
    await signOut(auth);
  }, []);

  const requestDevAccess = useCallback(
    async (note?: string) => {
      if (!user || !user.email) {
        throw new Error('Sign in with Google first.');
      }
      const emailKey = normalizeEmail(user.email);
      if (!isValidEmail(emailKey)) {
        throw new Error('Invalid Google account email.');
      }

      const now = Date.now();
      const payload: Record<string, unknown> = {
        email: emailKey,
        status: 'pending',
        uid: user.uid,
        requestedAt: now,
        updatedAt: now,
        updatedBy: emailKey,
      };

      const displayName = sanitizeOptionalString(user.displayName, 120);
      if (displayName) {
        payload.displayName = displayName;
      }
      const photoURL = sanitizeOptionalString(user.photoURL, 500);
      if (photoURL) {
        payload.photoURL = photoURL;
      }
      const cleanNote = sanitizeOptionalString(note, 300);
      if (cleanNote) {
        payload.note = cleanNote;
      }

      try {
        await setDoc(doc(db, 'devAccess', emailKey), payload);
      } catch (error) {
        const errInfo = buildFirestoreErrorInfo(
          error,
          OperationType.CREATE,
          `devAccess/${emailKey}`
        );
        console.error('Firestore Error: ', JSON.stringify(errInfo));
        throw new Error(
          'Unable to submit access request. If your access was previously updated, contact esheld23@gmail.com.'
        );
      }
    },
    [user]
  );

  const upsertAdminEntry = useCallback(
    async (
      email: string,
      status: DevAccessEntryStatus,
      note?: string
    ) => {
      if (!user || !isAdmin || !user.email) {
        throw new Error(`Only ${DEV_ADMIN_EMAIL} can manage dev access.`);
      }
      const emailKey = normalizeEmail(email);
      if (!isValidEmail(emailKey)) {
        throw new Error('Enter a valid Google email address.');
      }
      if (emailKey === DEV_ADMIN_EMAIL) {
        throw new Error(`${DEV_ADMIN_EMAIL} is the dev owner and always has access.`);
      }

      const existing = allDevAccessEntries.find((item) => item.email === emailKey);
      const now = Date.now();
      const payload: Record<string, unknown> = {
        email: emailKey,
        status,
        updatedAt: now,
        updatedBy: DEV_ADMIN_EMAIL,
      };

      if (existing?.uid) {
        payload.uid = existing.uid;
      }
      if (existing?.displayName) {
        payload.displayName = existing.displayName;
      }
      if (existing?.photoURL) {
        payload.photoURL = existing.photoURL;
      }
      if (existing?.requestedAt) {
        payload.requestedAt = existing.requestedAt;
      }
      const cleanNote =
        note !== undefined
          ? sanitizeOptionalString(note, 300)
          : sanitizeOptionalString(existing?.note, 300);
      if (cleanNote) {
        payload.note = cleanNote;
      }

      try {
        await setDoc(doc(db, 'devAccess', emailKey), payload);
      } catch (error) {
        const errInfo = buildFirestoreErrorInfo(
          error,
          OperationType.WRITE,
          `devAccess/${emailKey}`
        );
        console.error('Firestore Error: ', JSON.stringify(errInfo));
        throw new Error(`Failed to update access for ${emailKey}.`);
      }
    },
    [user, isAdmin, allDevAccessEntries]
  );

  const approveDevEmail = useCallback(
    async (email: string, note?: string) => {
      await upsertAdminEntry(email, 'approved', note);
    },
    [upsertAdminEntry]
  );

  const revokeDevEmail = useCallback(
    async (email: string, note?: string) => {
      await upsertAdminEntry(email, 'revoked', note);
    },
    [upsertAdminEntry]
  );

  const removeDevEmail = useCallback(
    async (email: string) => {
      if (!user || !isAdmin) {
        throw new Error(`Only ${DEV_ADMIN_EMAIL} can manage dev access.`);
      }
      const emailKey = normalizeEmail(email);
      if (emailKey === DEV_ADMIN_EMAIL) {
        return;
      }
      try {
        await deleteDoc(doc(db, 'devAccess', emailKey));
      } catch (error) {
        const errInfo = buildFirestoreErrorInfo(
          error,
          OperationType.DELETE,
          `devAccess/${emailKey}`
        );
        console.error('Firestore Error: ', JSON.stringify(errInfo));
        throw new Error(`Failed to remove ${emailKey}.`);
      }
    },
    [user, isAdmin]
  );

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      appEnv,
      isDevEnv,
      user,
      authLoading,
      signingIn,
      isAdmin,
      canAccessApp,
      devAccessStatus,
      devAccessEntry,
      devAccessError,
      allDevAccessEntries,
      pendingRequestCount,
      authError,
      popupFallbackUrl,
      isEmbeddedPreview,
      devManagerOpen,
      setDevManagerOpen,
      clearAuthError,
      signInWithGoogle,
      signOutUser,
      requestDevAccess,
      approveDevEmail,
      revokeDevEmail,
      removeDevEmail,
    }),
    [
      appEnv,
      isDevEnv,
      user,
      authLoading,
      signingIn,
      isAdmin,
      canAccessApp,
      devAccessStatus,
      devAccessEntry,
      devAccessError,
      allDevAccessEntries,
      pendingRequestCount,
      authError,
      popupFallbackUrl,
      isEmbeddedPreview,
      devManagerOpen,
      clearAuthError,
      signInWithGoogle,
      signOutUser,
      requestDevAccess,
      approveDevEmail,
      revokeDevEmail,
      removeDevEmail,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
