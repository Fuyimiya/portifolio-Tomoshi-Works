import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  User,
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  Firestore,
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export interface FirebaseConfigCheckResult {
  valid: boolean;
  missingKeys: string[];
  hasPlaceholders: boolean;
  projectId: string;
  firestoreDatabaseId: string;
}

export function validateFirebaseConfig(): FirebaseConfigCheckResult {
  const cfg = firebaseConfig as Record<string, unknown>;
  const requiredKeys = ['projectId', 'appId', 'apiKey', 'authDomain', 'firestoreDatabaseId'];
  const missingKeys = requiredKeys.filter(
    (key) => typeof cfg[key] !== 'string' || String(cfg[key]).trim().length === 0
  );
  const hasPlaceholders = requiredKeys.some((key) =>
    String(cfg[key] || '').toLowerCase().includes('remixed-')
  );

  return {
    valid: missingKeys.length === 0 && !hasPlaceholders,
    missingKeys,
    hasPlaceholders,
    projectId: String(cfg.projectId || ''),
    firestoreDatabaseId: String(cfg.firestoreDatabaseId || ''),
  };
}

export const firebaseConfigStatus = validateFirebaseConfig();

export function isEmbeddedIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function logFirebaseDiagnostic(
  stage: string,
  details?: Record<string, string | number | boolean | null | undefined>
): void {
  if (typeof console === 'undefined') return;
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'server';
  console.info('[Tomoshi Auth/Firestore Diag]', stage, {
    hostname,
    isIframe: isEmbeddedIframe(),
    projectId: firebaseConfigStatus.projectId,
    firestoreDatabaseId: firebaseConfigStatus.firestoreDatabaseId || '(default)',
    ...details,
  });
}

if (!firebaseConfigStatus.valid) {
  console.error(
    '[Firebase Config] Configuração incompleta ou com placeholders em firebase-applet-config.json:',
    {
      missingKeys: firebaseConfigStatus.missingKeys,
      hasPlaceholders: firebaseConfigStatus.hasPlaceholders,
    }
  );
} else {
  logFirebaseDiagnostic('config_loaded', { valid: true });
}

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// CRITICAL: Pass firebaseConfig.firestoreDatabaseId so Enterprise Firestore resolves properly,
// and force long-polling so iframe/proxied networks do not hang on WebChannel streaming probes.
const configuredDatabaseId =
  typeof firebaseConfig.firestoreDatabaseId === 'string' &&
  firebaseConfig.firestoreDatabaseId.trim().length > 0 &&
  firebaseConfig.firestoreDatabaseId.trim() !== '(default)'
    ? firebaseConfig.firestoreDatabaseId.trim()
    : undefined;

let dbInstance: Firestore;
try {
  dbInstance = initializeFirestore(
    app,
    {
      experimentalForceLongPolling: true,
    },
    configuredDatabaseId
  );
} catch {
  dbInstance = configuredDatabaseId ? getFirestore(app, configuredDatabaseId) : getFirestore(app);
}

export const db = dbInstance;
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export type FirestoreErrorCode =
  | 'permission-denied'
  | 'unauthenticated'
  | 'not-found'
  | 'unavailable'
  | 'already-exists'
  | 'failed-precondition'
  | 'invalid-argument'
  | 'unknown';

export interface FirestoreErrorInfo {
  code: FirestoreErrorCode;
  friendlyMessage: string;
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function extractFirestoreErrorCode(error: unknown): FirestoreErrorCode {
  const rawCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '').toLowerCase()
      : '';
  const rawMsg =
    error instanceof Error
      ? error.message.toLowerCase()
      : typeof error === 'string'
      ? error.toLowerCase()
      : '';

  const normalized = `${rawCode} ${rawMsg}`;

  if (
    normalized.includes('permission-denied') ||
    normalized.includes('missing or insufficient permissions')
  ) {
    return 'permission-denied';
  }
  if (normalized.includes('unauthenticated')) {
    return 'unauthenticated';
  }
  if (normalized.includes('not-found') || normalized.includes('no document to update')) {
    return 'not-found';
  }
  if (
    normalized.includes('unavailable') ||
    normalized.includes('the client is offline') ||
    normalized.includes('network')
  ) {
    return 'unavailable';
  }
  if (normalized.includes('already-exists')) {
    return 'already-exists';
  }
  if (normalized.includes('failed-precondition')) {
    return 'failed-precondition';
  }
  if (normalized.includes('invalid-argument')) {
    return 'invalid-argument';
  }
  return 'unknown';
}

export function getFriendlyFirestoreMessage(
  code: FirestoreErrorCode,
  rawMessage?: string
): string {
  switch (code) {
    case 'permission-denied':
      return 'Permissão negada pelo Firestore (permission-denied). Sua conta não tem autorização nas regras de segurança para executar esta operação.';
    case 'unauthenticated':
      return 'Sessão não autenticada no Firebase (unauthenticated). Faça login com uma conta verificada e tente novamente.';
    case 'not-found':
      return 'Documento, coleção ou banco de dados Firestore não encontrado (not-found). Verifique o firestoreDatabaseId e o caminho acessado.';
    case 'unavailable':
      return 'O cliente está offline ou o servidor do Firestore está temporariamente indisponível (unavailable). Verifique sua conexão com a internet.';
    case 'already-exists':
      return 'Já existe um registro com este mesmo identificador no Firestore (already-exists).';
    case 'failed-precondition':
      return 'Operação rejeitada por pré-condição do Firestore, como índice pendente ou estado inválido (failed-precondition).';
    case 'invalid-argument':
      return 'Dados inválidos enviados ao Firestore (invalid-argument). Verifique os campos informados.';
    default:
      return rawMessage && rawMessage.trim().length > 0
        ? `Erro ao comunicar com o Firestore: ${rawMessage}`
        : 'Erro inesperado ao comunicar com o Cloud Firestore.';
  }
}

export function formatFirestoreError(
  error: unknown,
  fallbackMessage = 'Não foi possível concluir a operação no Firestore.'
): string {
  if (error instanceof Error && error.message.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(error.message) as Partial<FirestoreErrorInfo>;
      if (parsed.friendlyMessage && parsed.friendlyMessage.trim().length > 0) {
        return parsed.friendlyMessage;
      }
      if (parsed.code) {
        return getFriendlyFirestoreMessage(parsed.code, parsed.error);
      }
    } catch {
      // fall through to code extraction
    }
  }

  const code = extractFirestoreErrorCode(error);
  if (code !== 'unknown') {
    return getFriendlyFirestoreMessage(
      code,
      error instanceof Error ? error.message : String(error)
    );
  }

  if (error instanceof Error && error.message.trim().length > 0 && !error.message.startsWith('{')) {
    return error.message;
  }

  return fallbackMessage;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const rawMessage = error instanceof Error ? error.message : String(error);
  const code = extractFirestoreErrorCode(error);
  const friendlyMessage = getFriendlyFirestoreMessage(code, rawMessage);

  const errInfo: FirestoreErrorInfo = {
    code,
    friendlyMessage,
    error: rawMessage,
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function formatFirebaseAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const hostname = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/unauthorized-domain':
      return hostname
        ? `O domínio atual (${hostname}) não está autorizado no Firebase Authentication. Adicione "${hostname}" em Firebase Console → Authentication → Settings → Authorized domains.`
        : 'Este domínio ainda não está autorizado no Firebase Authentication.';
    case 'auth/popup-blocked':
      return 'O navegador bloqueou a janela de login do Google. Libere os pop-ups para este site e tente novamente.';
    case 'auth/popup-closed-by-user':
      return 'A janela de login com o Google foi fechada antes da conclusão. Clique novamente para entrar.';
    case 'auth/cancelled-popup-request':
      return 'Uma solicitação de login anterior foi fechada ou substituída. Aguarde um instante e tente novamente.';
    case 'auth/operation-not-allowed':
      return 'O provedor de login Google está desativado no Firebase Console (Authentication → Sign-in method).';
    case 'auth/user-disabled':
      return 'Esta conta Google foi desativada no Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'Falha de conexão com os servidores do Firebase Auth. Verifique sua internet e tente novamente.';
    case 'auth/account-exists-with-different-credential':
      return 'Já existe uma conta vinculada a este e-mail com outro método de autenticação.';
    default: {
      if (error instanceof Error && error.message.trim().length > 0) {
        return `Erro ao autenticar com o Google: ${error.message}`;
      }
      return 'Não foi possível concluir o login com o Google. Tente novamente.';
    }
  }
}

export async function signInWithGoogle() {
  logFirebaseDiagnostic('google_popup_start', {
    currentAuthUser: Boolean(auth.currentUser),
  });
  try {
    const credential = await signInWithPopup(auth, googleProvider);
    logFirebaseDiagnostic('google_popup_success', {
      hasUser: Boolean(credential.user),
      emailVerified: Boolean(credential.user?.emailVerified),
    });
    return credential;
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code || 'unknown')
        : 'unknown';
    logFirebaseDiagnostic('google_popup_error', { code });
    throw error;
  }
}

export async function signOutUser() {
  logFirebaseDiagnostic('sign_out_start');
  return signOut(auth);
}

export async function refreshCurrentAuthUser(): Promise<void> {
  if (!auth.currentUser) return;
  await auth.currentUser.reload();
  await auth.currentUser.getIdToken(true);
}

export interface AdminCustomClaimsResult {
  hasAdminClaim: boolean;
  role: 'owner' | 'admin' | null;
  emailVerified: boolean;
  claims: Record<string, unknown>;
}

/**
 * Validates cryptographic Custom Claims issued via Firebase Admin SDK
 * (e.g. `{ admin: true, role: 'owner' }` or `{ role: 'admin' }`).
 * Never grants privileges based solely on client email or unverified sessions.
 */
export async function verifyAdminCustomClaims(
  user: User | null,
  forceRefresh = true
): Promise<AdminCustomClaimsResult> {
  if (!user || !user.emailVerified) {
    return {
      hasAdminClaim: false,
      role: null,
      emailVerified: Boolean(user?.emailVerified),
      claims: {},
    };
  }

  const tokenResult = await user.getIdTokenResult(forceRefresh);
  const claims = (tokenResult.claims || {}) as Record<string, unknown>;
  const claimRole = typeof claims.role === 'string' ? claims.role.toLowerCase() : '';
  const hasAdminFlag = claims.admin === true;
  const hasRoleFlag = claimRole === 'owner' || claimRole === 'admin';
  const hasAdminClaim = hasAdminFlag || hasRoleFlag;

  let role: 'owner' | 'admin' | null = null;
  if (hasAdminClaim) {
    role = claimRole === 'owner' ? 'owner' : 'admin';
  }

  logFirebaseDiagnostic('custom_claims_checked', {
    emailVerified: user.emailVerified,
    hasAdminClaim,
    role: role || 'none',
  });

  return {
    hasAdminClaim,
    role,
    emailVerified: user.emailVerified,
    claims,
  };
}

export interface FirestoreConnectionState {
  status:
    | 'checking'
    | 'ok'
    | 'permission-denied'
    | 'unauthenticated'
    | 'not-found'
    | 'offline'
    | 'error';
  code: FirestoreErrorCode | 'ok' | 'offline';
  message: string;
  checkedAt: number | null;
}

let connectionState: FirestoreConnectionState = {
  status: 'checking',
  code: 'ok',
  message: 'Verificando conectividade com o Cloud Firestore...',
  checkedAt: null,
};

const connectionListeners = new Set<(state: FirestoreConnectionState) => void>();

function updateConnectionState(next: FirestoreConnectionState): FirestoreConnectionState {
  connectionState = next;
  connectionListeners.forEach((listener) => {
    try {
      listener(connectionState);
    } catch {
      // ignore subscriber failure
    }
  });
  return connectionState;
}

export function getFirestoreConnectionState(): FirestoreConnectionState {
  return connectionState;
}

export function subscribeFirestoreConnectionState(
  listener: (state: FirestoreConnectionState) => void
): () => void {
  connectionListeners.add(listener);
  listener(connectionState);
  return () => {
    connectionListeners.delete(listener);
  };
}

export async function testConnection(retryAttempt = 0): Promise<FirestoreConnectionState> {
  if (retryAttempt === 0) {
    updateConnectionState({
      status: 'checking',
      code: 'ok',
      message: 'Verificando conectividade com o Cloud Firestore...',
      checkedAt: connectionState.checkedAt,
    });
  }

  if (!firebaseConfigStatus.valid) {
    const next = updateConnectionState({
      status: 'error',
      code: 'failed-precondition',
      message:
        'Configuração inválida em firebase-applet-config.json. Verifique projectId, apiKey, authDomain e firestoreDatabaseId.',
      checkedAt: Date.now(),
    });
    console.error('[Firestore Connection]', next.message);
    return next;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return updateConnectionState({
      status: 'offline',
      code: 'offline',
      message: 'Navegador sem conexão com a internet.',
      checkedAt: Date.now(),
    });
  }

  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    const next = updateConnectionState({
      status: 'ok',
      code: 'ok',
      message: 'Conectado ao Cloud Firestore com sucesso.',
      checkedAt: Date.now(),
    });
    logFirebaseDiagnostic('firestore_connection_probe', { status: next.status, code: next.code });
    return next;
  } catch (error) {
    const code = extractFirestoreErrorCode(error);
    const rawMsg = error instanceof Error ? error.message : String(error);

    if (code === 'permission-denied') {
      const next = updateConnectionState({
        status: 'permission-denied',
        code: 'permission-denied',
        message: getFriendlyFirestoreMessage('permission-denied', rawMsg),
        checkedAt: Date.now(),
      });
      console.error(
        '[Firestore Connection] Erro permission-denied no teste de conexão (test/connection):',
        rawMsg
      );
      logFirebaseDiagnostic('firestore_connection_probe', {
        status: next.status,
        code: next.code,
        reachable: true,
      });
      return next;
    }

    if (code === 'unauthenticated') {
      const next = updateConnectionState({
        status: 'unauthenticated',
        code: 'unauthenticated',
        message: getFriendlyFirestoreMessage('unauthenticated', rawMsg),
        checkedAt: Date.now(),
      });
      console.error(
        '[Firestore Connection] Erro unauthenticated no teste de conexão (test/connection):',
        rawMsg
      );
      logFirebaseDiagnostic('firestore_connection_probe', { status: next.status, code: next.code });
      return next;
    }

    if (code === 'not-found') {
      const next = updateConnectionState({
        status: 'not-found',
        code: 'not-found',
        message: getFriendlyFirestoreMessage('not-found', rawMsg),
        checkedAt: Date.now(),
      });
      console.error(
        '[Firestore Connection] Erro not-found no teste de conexão (verifique firestoreDatabaseId):',
        rawMsg
      );
      logFirebaseDiagnostic('firestore_connection_probe', { status: next.status, code: next.code });
      return next;
    }

    if (code === 'unavailable' || rawMsg.toLowerCase().includes('the client is offline')) {
      if (retryAttempt < 1) {
        await new Promise((resolve) => setTimeout(resolve, 2500));
        return testConnection(retryAttempt + 1);
      }
      const next = updateConnectionState({
        status: 'offline',
        code: 'offline',
        message: getFriendlyFirestoreMessage('unavailable', rawMsg),
        checkedAt: Date.now(),
      });
      console.error('Verifique sua configuração do Firebase: o cliente está offline.', rawMsg);
      logFirebaseDiagnostic('firestore_connection_probe', { status: next.status, code: next.code });
      return next;
    }

    const next = updateConnectionState({
      status: 'error',
      code,
      message: getFriendlyFirestoreMessage(code, rawMsg),
      checkedAt: Date.now(),
    });
    console.error('[Firestore Connection] Erro inesperado ao testar conexão:', rawMsg);
    logFirebaseDiagnostic('firestore_connection_probe', { status: next.status, code: next.code });
    return next;
  }
}

void testConnection();
