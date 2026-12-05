import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import {
  doc,
  collection,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  getDoc,
  serverTimestamp,
  query,
  where,
} from 'firebase/firestore';
import {
  auth,
  db,
  signInWithGoogle,
  signOutUser,
  refreshCurrentAuthUser,
  formatFirebaseAuthError,
  formatFirestoreError,
  extractFirestoreErrorCode,
  handleFirestoreError,
  logFirebaseDiagnostic,
  OperationType,
} from '../firebase';
import {
  verifyStudioAdminAccess,
  AdminRole,
  AdminVerificationStatus,
} from '../services/studioDatabase';

export interface AccessibilitySettings {
  fontScale: number; // 85..145
  highContrast: boolean;
  lightReadingMode: boolean;
  dyslexicSpacing: boolean;
  reduceMotion: boolean;
  highlightFocus: boolean;
  grayscale: boolean;
  readingGuide: boolean;
  vlibrasEnabled: boolean;
  speechRate: number; // 0.75..1.5
}

export interface ProjectBookmark {
  uid: string;
  projectId: string;
  projectTitle: string;
  subject: string;
  note: string;
}

export const DEFAULT_ACCESSIBILITY_SETTINGS: AccessibilitySettings = {
  fontScale: 100,
  highContrast: false,
  lightReadingMode: false,
  dyslexicSpacing: false,
  reduceMotion: false,
  highlightFocus: false,
  grayscale: false,
  readingGuide: false,
  vlibrasEnabled: true,
  speechRate: 1.0,
};

const LOCAL_PREFS_KEY = 'tomoshi_a11y_prefs_v1';
const LOCAL_HQ_PAGE_KEY = 'tomoshi_hq_last_page_v1';
const LOCAL_BOOKMARKS_KEY = 'tomoshi_fatec_bookmarks_v1';

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

function clampFontScale(val: unknown): number {
  const num = typeof val === 'number' && !Number.isNaN(val) ? Math.round(val) : 100;
  return Math.min(160, Math.max(80, num));
}

function clampSpeechRate(val: unknown): number {
  const num = typeof val === 'number' && !Number.isNaN(val) ? val : 1.0;
  return Math.min(1.5, Math.max(0.75, Math.round(num * 100) / 100));
}

function clampHqPage(val: unknown): number {
  const num = typeof val === 'number' && !Number.isNaN(val) ? Math.floor(val) : 0;
  return Math.min(100, Math.max(0, num));
}

function sanitizeSettings(raw: Partial<AccessibilitySettings> | undefined): AccessibilitySettings {
  return {
    fontScale: clampFontScale(raw?.fontScale),
    highContrast: Boolean(raw?.highContrast),
    lightReadingMode: Boolean(raw?.lightReadingMode),
    dyslexicSpacing: Boolean(raw?.dyslexicSpacing),
    reduceMotion: Boolean(raw?.reduceMotion),
    highlightFocus: Boolean(raw?.highlightFocus),
    grayscale: Boolean(raw?.grayscale),
    readingGuide: Boolean(raw?.readingGuide),
    vlibrasEnabled: Boolean(raw?.vlibrasEnabled),
    speechRate: clampSpeechRate(raw?.speechRate),
  };
}

function sanitizeId(id: string): string {
  const cleaned = id.trim().replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || 'item';
}

interface AccessibilityContextValue {
  settings: AccessibilitySettings;
  hqLastPage: number;
  bookmarks: Record<string, ProjectBookmark>;
  isPanelOpen: boolean;
  setIsPanelOpen: React.Dispatch<React.SetStateAction<boolean>>;
  updateSetting: <K extends keyof AccessibilitySettings>(
    key: K,
    value: AccessibilitySettings[K]
  ) => Promise<void>;
  resetSettings: () => Promise<void>;
  saveHqLastPage: (pageIndex: number) => Promise<void>;
  toggleBookmark: (project: { id: string; title: string; subject: string }) => Promise<void>;
  updateBookmarkNote: (projectId: string, note: string) => Promise<void>;
  // Auth & Cloud Sync
  user: User | null;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  isAdmin: boolean;
  adminRole: AdminRole | null;
  adminAuthSource: 'custom_claims' | 'firestore_rbac' | 'none';
  adminCheckStatus: AdminVerificationStatus;
  adminCheckError: string | null;
  refreshAdminAccess: (allowOwnerBootstrap?: boolean) => Promise<void>;
  cancelAuthAttempt: () => void;
  syncStatus: 'local' | 'syncing' | 'synced' | 'error';
  loginWithGoogle: (options?: { adminPortal?: boolean }) => Promise<void>;
  logout: () => Promise<void>;
  // Screen Reader / Live Announcements
  liveAnnouncement: string;
  announce: (message: string) => void;
  // Voice Reader (Web Speech API)
  speechSupported: boolean;
  isSpeaking: boolean;
  isPaused: boolean;
  speechError: string | null;
  speakMainContent: () => void;
  speakText: (text: string) => void;
  pauseOrResumeSpeech: () => void;
  stopSpeech: () => void;
}

const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);

export const AccessibilityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_PREFS_KEY);
      if (saved) {
        return sanitizeSettings(JSON.parse(saved));
      }
    } catch {
      // ignore storage failure
    }
    return DEFAULT_ACCESSIBILITY_SETTINGS;
  });

  const [hqLastPage, setHqLastPage] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_HQ_PAGE_KEY);
      if (saved) return clampHqPage(Number(saved));
    } catch {
      // ignore
    }
    return 0;
  });

  const [bookmarks, setBookmarks] = useState<Record<string, ProjectBookmark>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_BOOKMARKS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return {};
  });

  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);
  const [adminAuthSource, setAdminAuthSource] = useState<
    'custom_claims' | 'firestore_rbac' | 'none'
  >('none');
  const [adminCheckStatus, setAdminCheckStatus] = useState<AdminVerificationStatus>('idle');
  const [adminCheckError, setAdminCheckError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'local' | 'syncing' | 'synced' | 'error'>('local');
  const [liveAnnouncement, setLiveAnnouncement] = useState('');

  // Voice Reader state & refs
  const [speechSupported] = useState(
    () => typeof window !== 'undefined' && 'speechSynthesis' in window
  );
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const announceTimerRef = useRef<number | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const speechQueueRef = useRef<string[]>([]);
  const currentUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speakTimerRef = useRef<number | null>(null);
  const keepAliveIntervalRef = useRef<number | null>(null);
  const isPausedRef = useRef<boolean>(false);
  const speechSessionIdRef = useRef<number>(0);
  const speechRateRef = useRef<number>(settings.speechRate);
  const adminPortalFlowRef = useRef<boolean>(false);
  const verificationSeqRef = useRef<number>(0);
  const authAttemptSeqRef = useRef<number>(0);
  const authTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    speechRateRef.current = clampSpeechRate(settings.speechRate);
  }, [settings.speechRate]);

  const announce = useCallback((message: string) => {
    if (announceTimerRef.current) {
      window.clearTimeout(announceTimerRef.current);
    }
    setLiveAnnouncement('');
    announceTimerRef.current = window.setTimeout(() => {
      setLiveAnnouncement(message);
    }, 30);
  }, []);

  // Apply root CSS classes and typography scale
  useEffect(() => {
    const root = document.documentElement;
    root.style.fontSize = `${settings.fontScale}%`;

    root.classList.toggle('a11y-high-contrast', settings.highContrast);
    root.classList.toggle('a11y-light-mode', settings.lightReadingMode && !settings.highContrast);
    root.classList.toggle('a11y-dyslexic', settings.dyslexicSpacing);
    root.classList.toggle('a11y-reduce-motion', settings.reduceMotion);
    root.classList.toggle('a11y-highlight-focus', settings.highlightFocus);
    root.classList.toggle('a11y-grayscale', settings.grayscale);

    try {
      localStorage.setItem(LOCAL_PREFS_KEY, JSON.stringify(settings));
    } catch {
      // ignore
    }
  }, [settings]);

  // Persist local fallback for HQ page & bookmarks
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_HQ_PAGE_KEY, String(hqLastPage));
    } catch {
      // ignore
    }
  }, [hqLastPage]);

  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore
    }
  }, [bookmarks]);

  // VLibras widget visibility & lazy fallback loader
  useEffect(() => {
    const vwRoot = document.getElementById('vlibras-widget-root');
    if (vwRoot) {
      vwRoot.style.display = settings.vlibrasEnabled ? 'block' : 'none';
    }
    const accessWrapper = document.getElementById('vlibras-access-wrapper');
    if (accessWrapper) {
      accessWrapper.style.display = settings.vlibrasEnabled ? 'block' : 'none';
    }
    if (!settings.vlibrasEnabled) {
      const appRoot = document.getElementById('vlibras-app-root');
      if (appRoot) {
        appRoot.dataset.active = 'false';
        appRoot.style.display = 'none';
      }
    }

    if (!settings.vlibrasEnabled) return;

    const win = window as unknown as {
      VLibras?: { Widget: new (opts: string | { rootPath: string; position?: string; opacity?: number }) => unknown };
    };
    if (win.VLibras?.Widget) return;

    const existingScript = document.getElementById('vlibras-plugin-script');
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'vlibras-plugin-script';
      script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
      script.async = true;
      script.onload = () => {
        const loadedWin = window as unknown as {
          VLibras?: { Widget: new (opts: { rootPath: string; position?: string; opacity?: number }) => unknown };
        };
        if (loadedWin.VLibras?.Widget) {
          new loadedWin.VLibras.Widget({
            rootPath: 'https://vlibras.gov.br/app',
            position: 'L',
            opacity: 0.95,
          });
        }
      };
      document.body.appendChild(script);
    }
  }, [settings.vlibrasEnabled]);

  const runAdminVerification = useCallback(
    async (targetUser: User | null, allowOwnerBootstrap = false) => {
      const seq = ++verificationSeqRef.current;

      if (!targetUser) {
        setIsAdmin(false);
        setAdminRole(null);
        setAdminAuthSource('none');
        setAdminCheckStatus('idle');
        setAdminCheckError(null);
        return;
      }

      setAdminCheckStatus('checking');
      setAdminCheckError(null);

      try {
        const res = await verifyStudioAdminAccess(targetUser, { allowOwnerBootstrap });
        if (seq !== verificationSeqRef.current) {
          logFirebaseDiagnostic('admin_verification_stale_ignored', {
            allowOwnerBootstrap,
            status: res.status,
          });
          return;
        }

        setIsAdmin(res.isAdmin);
        setAdminRole(res.role);
        setAdminAuthSource(res.authSource || 'none');
        setAdminCheckStatus(res.status);
        setAdminCheckError(res.errorMessage || null);

        logFirebaseDiagnostic('admin_verification_result', {
          isAdmin: res.isAdmin,
          status: res.status,
          role: res.role || 'none',
          authSource: res.authSource || 'none',
          allowOwnerBootstrap,
        });
      } catch (err) {
        if (seq !== verificationSeqRef.current) return;
        const code = extractFirestoreErrorCode(err);
        setIsAdmin(false);
        setAdminRole(null);
        setAdminAuthSource('none');
        setAdminCheckStatus('error');
        setAdminCheckError(
          formatFirestoreError(
            err,
            'Erro inesperado ao validar permissões administrativas no Firestore.'
          )
        );
        logFirebaseDiagnostic('admin_verification_exception', { code, allowOwnerBootstrap });
      }
    },
    []
  );

  const refreshAdminAccess = useCallback(
    async (allowOwnerBootstrap = false) => {
      setAuthError(null);
      if (!auth.currentUser) {
        await runAdminVerification(null, false);
        return;
      }
      setAdminCheckStatus('checking');
      try {
        await refreshCurrentAuthUser();
      } catch (reloadErr) {
        logFirebaseDiagnostic('auth_user_reload_skipped', {
          code: extractFirestoreErrorCode(reloadErr),
        });
      }
      await runAdminVerification(auth.currentUser, allowOwnerBootstrap);
    },
    [runAdminVerification]
  );

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const cancelAuthAttempt = useCallback(() => {
    authAttemptSeqRef.current += 1;
    adminPortalFlowRef.current = false;
    if (authTimeoutRef.current) {
      window.clearTimeout(authTimeoutRef.current);
      authTimeoutRef.current = null;
    }
    setAuthLoading(false);
    setAuthError(
      'Tentativa de login cancelada. Se a janela do Google não abriu, libere pop-ups no navegador ou abra o site em uma nova aba.'
    );
    logFirebaseDiagnostic('auth_attempt_cancelled_by_user');
  }, []);

  // Auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      logFirebaseDiagnostic('auth_state_changed', {
        hasUser: Boolean(currentUser),
        emailVerified: Boolean(currentUser?.emailVerified),
        deferToAdminPortalLogin: Boolean(currentUser && adminPortalFlowRef.current),
      });

      if (!currentUser) {
        setSyncStatus('local');
        void runAdminVerification(null, false);
        return;
      }

      // Avoid racing verification when loginWithGoogle({ adminPortal: true }) is actively handling bootstrap
      if (adminPortalFlowRef.current) {
        return;
      }

      void runAdminVerification(currentUser, false);
    });
    return () => unsubscribe();
  }, [runAdminVerification]);

  // Ensure user parent doc exists in Firestore before subcollection operations
  const ensureUserDoc = useCallback(
    async (
      uid: string,
      prefs: AccessibilitySettings,
      page: number
    ): Promise<void> => {
      if (!VALID_ID_REGEX.test(uid)) return;
      const userDocRef = doc(db, 'users', uid);
      const path = `users/${uid}`;
      try {
        const snap = await getDoc(userDocRef);
        if (!snap.exists()) {
          const clean = sanitizeSettings(prefs);
          await setDoc(userDocRef, {
            uid,
            ...clean,
            hqLastPage: clampHqPage(page),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    []
  );

  // Firestore real-time listeners (strictly gated on authReady && user)
  useEffect(() => {
    if (!authReady || !user) return;
    if (!VALID_ID_REGEX.test(user.uid)) return;

    setSyncStatus('syncing');
    const userPath = `users/${user.uid}`;
    const userDocRef = doc(db, 'users', user.uid);

    // Ensure initial user document exists on first login
    ensureUserDoc(user.uid, settings, hqLastPage).catch((err) => {
      setSyncStatus('error');
      const code = extractFirestoreErrorCode(err);
      logFirebaseDiagnostic('user_doc_ensure_failed', { code });
      console.error(formatFirestoreError(err, 'Falha ao sincronizar documento do usuário.'));
    });

    const unsubUser = onSnapshot(
      userDocRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setSettings(
            sanitizeSettings({
              fontScale: data.fontScale,
              highContrast: data.highContrast,
              lightReadingMode: data.lightReadingMode,
              dyslexicSpacing: data.dyslexicSpacing,
              reduceMotion: data.reduceMotion,
              highlightFocus: data.highlightFocus,
              grayscale: data.grayscale,
              readingGuide: data.readingGuide,
              vlibrasEnabled: data.vlibrasEnabled,
              speechRate: data.speechRate,
            })
          );
          if (typeof data.hqLastPage === 'number') {
            setHqLastPage(clampHqPage(data.hqLastPage));
          }
          setSyncStatus('synced');
        }
      },
      (error) => {
        setSyncStatus('error');
        logFirebaseDiagnostic('user_snapshot_error', {
          code: extractFirestoreErrorCode(error),
        });
        try {
          handleFirestoreError(error, OperationType.GET, userPath);
        } catch {
          // Error already logged cleanly by handleFirestoreError; prevent uncaught SDK callback throw
        }
      }
    );

    const bookmarksPath = `users/${user.uid}/bookmarks`;
    const bookmarksQuery = query(
      collection(db, 'users', user.uid, 'bookmarks'),
      where('uid', '==', user.uid)
    );

    const unsubBookmarks = onSnapshot(
      bookmarksQuery,
      (snapshot) => {
        const nextMap: Record<string, ProjectBookmark> = {};
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          nextMap[docSnap.id] = {
            uid: String(data.uid || user.uid),
            projectId: String(data.projectId || docSnap.id),
            projectTitle: String(data.projectTitle || ''),
            subject: String(data.subject || ''),
            note: String(data.note || ''),
          };
        });
        setBookmarks(nextMap);
      },
      (error) => {
        setSyncStatus('error');
        logFirebaseDiagnostic('bookmarks_snapshot_error', {
          code: extractFirestoreErrorCode(error),
        });
        try {
          handleFirestoreError(error, OperationType.LIST, bookmarksPath);
        } catch {
          // Error already logged cleanly by handleFirestoreError; prevent uncaught SDK callback throw
        }
      }
    );

    return () => {
      unsubUser();
      unsubBookmarks();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user?.uid, ensureUserDoc]);

  const persistSettingsToCloud = useCallback(
    async (next: AccessibilitySettings) => {
      if (!user || !VALID_ID_REGEX.test(user.uid)) return;
      const path = `users/${user.uid}`;
      setSyncStatus('syncing');
      try {
        await ensureUserDoc(user.uid, next, hqLastPage);
        await updateDoc(doc(db, 'users', user.uid), {
          ...sanitizeSettings(next),
          updatedAt: serverTimestamp(),
        });
        setSyncStatus('synced');
      } catch (error) {
        setSyncStatus('error');
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, ensureUserDoc, hqLastPage]
  );

  const updateSetting = useCallback(
    async <K extends keyof AccessibilitySettings>(key: K, value: AccessibilitySettings[K]) => {
      let updatedSnapshot = DEFAULT_ACCESSIBILITY_SETTINGS;
      setSettings((prev) => {
        const candidate = { ...prev, [key]: value };
        // Alto contraste e modo claro são mutuamente exclusivos para manter legibilidade máxima
        if (key === 'highContrast' && value === true) {
          candidate.lightReadingMode = false;
        } else if (key === 'lightReadingMode' && value === true) {
          candidate.highContrast = false;
        }
        updatedSnapshot = sanitizeSettings(candidate);
        return updatedSnapshot;
      });
      await persistSettingsToCloud(updatedSnapshot);
    },
    [persistSettingsToCloud]
  );

  const resetSettings = useCallback(async () => {
    setSettings(DEFAULT_ACCESSIBILITY_SETTINGS);
    announce('Configurações de acessibilidade restauradas para o padrão.');
    await persistSettingsToCloud(DEFAULT_ACCESSIBILITY_SETTINGS);
  }, [announce, persistSettingsToCloud]);

  const saveHqLastPage = useCallback(
    async (pageIndex: number) => {
      const clamped = clampHqPage(pageIndex);
      setHqLastPage(clamped);
      if (!user || !VALID_ID_REGEX.test(user.uid)) return;
      const path = `users/${user.uid}`;
      try {
        await ensureUserDoc(user.uid, settings, clamped);
        await updateDoc(doc(db, 'users', user.uid), {
          hqLastPage: clamped,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, ensureUserDoc, settings]
  );

  const toggleBookmark = useCallback(
    async (project: { id: string; title: string; subject: string }) => {
      const safeId = sanitizeId(project.id);
      const exists = Boolean(bookmarks[safeId]);

      if (!user || !VALID_ID_REGEX.test(user.uid)) {
        setBookmarks((prev) => {
          const next = { ...prev };
          if (exists) {
            delete next[safeId];
            announce(`Projeto ${project.title} removido dos salvos.`);
          } else {
            next[safeId] = {
              uid: 'local',
              projectId: safeId,
              projectTitle: project.title.slice(0, 160),
              subject: project.subject.slice(0, 120),
              note: '',
            };
            announce(`Projeto ${project.title} salvo localmente.`);
          }
          return next;
        });
        return;
      }

      const path = `users/${user.uid}/bookmarks/${safeId}`;
      try {
        await ensureUserDoc(user.uid, settings, hqLastPage);
        if (exists) {
          await deleteDoc(doc(db, 'users', user.uid, 'bookmarks', safeId));
          announce(`Projeto ${project.title} removido dos salvos na nuvem.`);
        } else {
          await setDoc(doc(db, 'users', user.uid, 'bookmarks', safeId), {
            uid: user.uid,
            projectId: safeId,
            projectTitle: project.title.trim().slice(0, 160) || 'Projeto Fatec',
            subject: project.subject.trim().slice(0, 120) || 'Fatec Jahu',
            note: '',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          announce(`Projeto ${project.title} salvo na sua conta Google.`);
        }
      } catch (error) {
        handleFirestoreError(error, exists ? OperationType.DELETE : OperationType.CREATE, path);
      }
    },
    [bookmarks, user, ensureUserDoc, settings, hqLastPage, announce]
  );

  const updateBookmarkNote = useCallback(
    async (projectId: string, note: string) => {
      const safeId = sanitizeId(projectId);
      const safeNote = note.slice(0, 500);

      if (!user || !VALID_ID_REGEX.test(user.uid)) {
        setBookmarks((prev) => {
          const existing = prev[safeId];
          if (!existing) return prev;
          return {
            ...prev,
            [safeId]: { ...existing, note: safeNote },
          };
        });
        announce('Anotação atualizada localmente.');
        return;
      }

      const path = `users/${user.uid}/bookmarks/${safeId}`;
      try {
        await ensureUserDoc(user.uid, settings, hqLastPage);
        await updateDoc(doc(db, 'users', user.uid, 'bookmarks', safeId), {
          note: safeNote,
          updatedAt: serverTimestamp(),
        });
        announce('Anotação salva na nuvem.');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user, ensureUserDoc, settings, hqLastPage, announce]
  );

  const loginWithGoogle = useCallback(
    async (options?: { adminPortal?: boolean }) => {
      const attemptSeq = ++authAttemptSeqRef.current;
      const isAdminPortal = Boolean(options?.adminPortal);
      adminPortalFlowRef.current = isAdminPortal;
      setAuthLoading(true);
      setAuthError(null);

      if (authTimeoutRef.current) {
        window.clearTimeout(authTimeoutRef.current);
      }
      authTimeoutRef.current = window.setTimeout(() => {
        if (attemptSeq !== authAttemptSeqRef.current) return;
        adminPortalFlowRef.current = false;
        setAuthLoading(false);
        setAuthError(
          'A janela de login do Google demorou para responder (possível bloqueio de pop-up ou restrição de iframe). Libere pop-ups para este domínio ou abra o site em uma nova aba.'
        );
        logFirebaseDiagnostic('google_popup_timeout', { isAdminPortal });
      }, 35000);

      try {
        const cred = await signInWithGoogle();
        if (attemptSeq !== authAttemptSeqRef.current) return;
        if (cred?.user) {
          await runAdminVerification(cred.user, isAdminPortal);
        }
        announce('Login com Google realizado com sucesso.');
      } catch (error) {
        if (attemptSeq !== authAttemptSeqRef.current) return;
        const msg = formatFirebaseAuthError(error);
        setAuthError(msg);
        announce('Falha ao conectar com o Google.');
      } finally {
        if (authTimeoutRef.current) {
          window.clearTimeout(authTimeoutRef.current);
          authTimeoutRef.current = null;
        }
        if (attemptSeq === authAttemptSeqRef.current) {
          adminPortalFlowRef.current = false;
          setAuthLoading(false);
        }
      }
    },
    [announce, runAdminVerification]
  );

  const logout = useCallback(async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOutUser();
      setIsAdmin(false);
      setAdminRole(null);
      setAdminAuthSource('none');
      setAdminCheckStatus('idle');
      setAdminCheckError(null);
      setBookmarks({});
      announce('Você saiu da sua conta.');
    } catch (error) {
      const msg = formatFirebaseAuthError(error);
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  }, [announce]);

  // Web Speech API helpers (Leitor de Tela / Voz pt-BR)
  useEffect(() => {
    if (!speechSupported) return;
    const syncVoices = () => {
      try {
        const loaded = window.speechSynthesis.getVoices();
        if (loaded.length > 0) {
          voicesRef.current = loaded;
        }
      } catch {
        // ignore
      }
    };
    syncVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoices);
    };
  }, [speechSupported]);

  const playSoftAudioCue = useCallback((type: 'start' | 'stop') => {
    try {
      const win = window as unknown as {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const AudioCtx = win.AudioContext || win.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      if (type === 'start') {
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.08);
      } else {
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.exponentialRampToValueAtTime(392.0, now + 0.09);
      }
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.15);
      osc.onended = () => {
        ctx.close().catch(() => {});
      };
    } catch {
      // ignore if audio context is unavailable
    }
  }, []);

  const splitIntoSpeechChunks = useCallback((rawText: string): string[] => {
    const normalized = rawText.replace(/\s+/g, ' ').trim();
    if (!normalized) return [];

    const maxChunkLength = 160;
    const rawSentences = normalized.split(/(?<=[.!?;:])\s+/);
    const chunks: string[] = [];

    for (const sentence of rawSentences) {
      const trimmed = sentence.trim();
      if (!trimmed) continue;

      if (trimmed.length <= maxChunkLength) {
        chunks.push(trimmed);
      } else {
        const words = trimmed.split(/\s+/);
        let current = '';
        for (const word of words) {
          if (!current) {
            current = word;
          } else if (current.length + 1 + word.length <= maxChunkLength) {
            current += ` ${word}`;
          } else {
            chunks.push(current);
            current = word;
          }
        }
        if (current) {
          chunks.push(current);
        }
      }
    }

    return chunks.slice(0, 60);
  }, []);

  const extractReadableText = useCallback((root: HTMLElement): string => {
    const blocks = root.querySelectorAll('h1, h2, h3, h4, p, li, figcaption, blockquote, summary');
    const parts: string[] = [];
    blocks.forEach((el) => {
      if (el.closest('[aria-hidden="true"]')) return;
      const htmlEl = el as HTMLElement;
      const style = window.getComputedStyle(htmlEl);
      if (style.display === 'none' || style.visibility === 'hidden') return;
      const text = htmlEl.innerText?.replace(/\s+/g, ' ').trim();
      if (text && text.length > 1) {
        parts.push(text);
      }
    });
    if (parts.length > 0) {
      return parts.join('. ');
    }
    return root.innerText?.replace(/\s+/g, ' ').trim() || '';
  }, []);

  const clearSpeechTimers = useCallback(() => {
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (keepAliveIntervalRef.current !== null) {
      window.clearInterval(keepAliveIntervalRef.current);
      keepAliveIntervalRef.current = null;
    }
  }, []);

  const stopSpeech = useCallback(() => {
    speechSessionIdRef.current += 1;
    clearSpeechTimers();
    speechQueueRef.current = [];
    currentUtteranceRef.current = null;
    isPausedRef.current = false;
    setIsSpeaking(false);
    setIsPaused(false);
    if (speechSupported) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }, [speechSupported, clearSpeechTimers]);

  const speakNextChunk = useCallback(
    (sessionId: number, forceSystemDefaultVoice = false) => {
      if (!speechSupported || sessionId !== speechSessionIdRef.current) return;

      const nextText = speechQueueRef.current[0];
      if (!nextText) {
        clearSpeechTimers();
        currentUtteranceRef.current = null;
        isPausedRef.current = false;
        setIsSpeaking(false);
        setIsPaused(false);
        return;
      }

      const utterance = new SpeechSynthesisUtterance(nextText);
      utterance.lang = 'pt-BR';
      utterance.volume = 1;
      utterance.pitch = 1;
      utterance.rate = clampSpeechRate(speechRateRef.current);

      if (!forceSystemDefaultVoice) {
        let voices = voicesRef.current;
        try {
          const fresh = window.speechSynthesis.getVoices();
          if (fresh.length > 0) {
            voices = fresh;
            voicesRef.current = fresh;
          }
        } catch {
          // ignore
        }

        const localPtVoice = voices.find(
          (v) => v.localService && v.lang.toLowerCase().startsWith('pt')
        );
        const anyPtVoice = voices.find((v) => v.lang.toLowerCase().startsWith('pt'));
        const chosenVoice = localPtVoice || anyPtVoice;
        if (chosenVoice) {
          utterance.voice = chosenVoice;
        }
      }

      currentUtteranceRef.current = utterance;

      utterance.onstart = () => {
        if (sessionId !== speechSessionIdRef.current) return;
        setIsSpeaking(true);
        setIsPaused(false);
        isPausedRef.current = false;
        setSpeechError(null);
      };

      utterance.onend = () => {
        if (sessionId !== speechSessionIdRef.current) return;
        speechQueueRef.current.shift();
        speakNextChunk(sessionId, forceSystemDefaultVoice);
      };

      utterance.onerror = (event) => {
        if (sessionId !== speechSessionIdRef.current) return;
        const errCode = (event as SpeechSynthesisErrorEvent).error;
        if (errCode === 'canceled' || errCode === 'interrupted') {
          return;
        }
        if (!forceSystemDefaultVoice && utterance.voice) {
          speakNextChunk(sessionId, true);
          return;
        }
        clearSpeechTimers();
        speechQueueRef.current = [];
        currentUtteranceRef.current = null;
        isPausedRef.current = false;
        setIsSpeaking(false);
        setIsPaused(false);
        setSpeechError(
          'Não foi possível reproduzir o áudio da voz neste navegador ou dispositivo (sem voz TTS ativa no sistema).'
        );
      };

      try {
        window.speechSynthesis.speak(utterance);
        window.speechSynthesis.resume();
      } catch {
        clearSpeechTimers();
        setIsSpeaking(false);
        setIsPaused(false);
        setSpeechError('Erro ao acionar o sintetizador de voz do navegador.');
      }
    },
    [speechSupported, clearSpeechTimers]
  );

  const speakText = useCallback(
    (text: string) => {
      setSpeechError(null);
      if (!speechSupported) {
        setSpeechError('Seu navegador não oferece suporte ao leitor de voz nativo.');
        return;
      }

      const chunks = splitIntoSpeechChunks(text);
      if (chunks.length === 0) return;

      const sessionId = ++speechSessionIdRef.current;
      clearSpeechTimers();
      speechQueueRef.current = chunks;
      currentUtteranceRef.current = null;
      isPausedRef.current = false;

      playSoftAudioCue('start');

      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }

      setIsSpeaking(true);
      setIsPaused(false);

      keepAliveIntervalRef.current = window.setInterval(() => {
        if (sessionId !== speechSessionIdRef.current) return;
        try {
          if (window.speechSynthesis.speaking && !isPausedRef.current) {
            window.speechSynthesis.resume();
          }
        } catch {
          // ignore
        }
      }, 4000);

      // Delay de 80ms evita o bug do Chromium onde cancel() cancela o speak() síncrono seguinte
      speakTimerRef.current = window.setTimeout(() => {
        speakNextChunk(sessionId, false);
      }, 80);
    },
    [speechSupported, splitIntoSpeechChunks, clearSpeechTimers, playSoftAudioCue, speakNextChunk]
  );

  const speakMainContent = useCallback(() => {
    const mainEl = document.getElementById('main-content');
    const text = mainEl ? extractReadableText(mainEl) : document.body.innerText || '';
    speakText(text);
    announce('Iniciando leitura em voz alta do conteúdo principal.');
  }, [extractReadableText, speakText, announce]);

  const pauseOrResumeSpeech = useCallback(() => {
    if (!speechSupported || !isSpeaking) return;
    if (isPausedRef.current || window.speechSynthesis.paused) {
      window.speechSynthesis.resume();
      isPausedRef.current = false;
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      isPausedRef.current = true;
      setIsPaused(true);
    }
  }, [speechSupported, isSpeaking]);

  useEffect(() => {
    return () => {
      clearSpeechTimers();
      if (speechSupported) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [speechSupported, clearSpeechTimers]);

  return (
    <AccessibilityContext.Provider
      value={{
        settings,
        hqLastPage,
        bookmarks,
        isPanelOpen,
        setIsPanelOpen,
        updateSetting,
        resetSettings,
        saveHqLastPage,
        toggleBookmark,
        updateBookmarkNote,
        user,
        authReady,
        authLoading,
        authError,
        clearAuthError,
        isAdmin,
        adminRole,
        adminAuthSource,
        adminCheckStatus,
        adminCheckError,
        refreshAdminAccess,
        cancelAuthAttempt,
        syncStatus,
        loginWithGoogle,
        logout,
        liveAnnouncement,
        announce,
        speechSupported,
        isSpeaking,
        isPaused,
        speechError,
        speakMainContent,
        speakText,
        pauseOrResumeSpeech,
        stopSpeech,
      }}
    >
      {children}
    </AccessibilityContext.Provider>
  );
};

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) {
    throw new Error('useAccessibility deve ser usado dentro de AccessibilityProvider.');
  }
  return ctx;
}
