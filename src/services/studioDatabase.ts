import { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  limit,
  where,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  extractFirestoreErrorCode,
  getFriendlyFirestoreMessage,
  handleFirestoreError,
  logFirebaseDiagnostic,
  OperationType,
  verifyAdminCustomClaims,
} from '../firebase';
import {
  MAIN_PROJECT,
  FUTURE_PROJECTS,
  CREATIVE_STEPS,
  STUDIO_INFO,
  SOCIAL_CHANNELS,
} from '../data/studioData';
import { FATEC_PROJECTS } from '../data/fatecProjectsData';
import { FatecSubject } from '../types';

export const PROPOSAL_TYPES = [
  'Parceria ou Divulgação',
  'Projeto em Mangá / Roteiro',
  'Comissão de Ilustração',
  'Conteúdo para Animes',
  'Outro',
] as const;

export const WORK_STATUSES = [
  'Obra Principal',
  'Em Desenvolvimento',
  'Conceito',
  'Publicado',
] as const;

export const ARTICLE_CATEGORIES = [
  'Bastidores',
  'Processo Criativo',
  'Lore & Universo',
  'Anúncio Oficial',
  'Artigo Técnico',
] as const;

export const FATEC_SUBJECT_LIST: readonly FatecSubject[] = [
  'Bancos de Dados & SQL',
  'Engenharia de Software & Modelagem',
  'Design Digital & Front-End',
  'Programação Web & Back-End',
  'Inteligência Artificial & Computação Visual',
  'Segurança da Informação & Redes',
  'Encontrabilidade & Arquitetura da Informação',
  'Lógica de Programação & Algoritmos',
] as const;

export const SOCIAL_PLATFORMS = [
  'YouTube',
  'Instagram',
  'TikTok',
  'Kwai',
  'GitHub',
  'Outro',
] as const;

export const SOCIAL_GROUPS = ['professional', 'channel', 'editorial', 'partner'] as const;

export type ProposalType = (typeof PROPOSAL_TYPES)[number];
export type ProposalStatus = 'nova' | 'em_analise' | 'respondida';
export type WorkStatus = (typeof WORK_STATUSES)[number];
export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];
export type SocialPlatform = (typeof SOCIAL_PLATFORMS)[number];
export type SocialGroup = (typeof SOCIAL_GROUPS)[number];
export type AdminRole = 'owner' | 'admin';

export interface StudioAdminRecord {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export type AdminVerificationStatus =
  | 'idle'
  | 'checking'
  | 'authorized'
  | 'unauthorized'
  | 'unverified'
  | 'inactive'
  | 'error';

export interface AdminVerificationResult {
  isAdmin: boolean;
  status: AdminVerificationStatus;
  role: AdminRole | null;
  authSource?: 'custom_claims' | 'firestore_rbac' | 'none';
  errorMessage?: string;
}

export interface StudioSettingsRecord {
  id: string;
  name: string;
  tagline: string;
  heroBannerSubtitle: string;
  heroBannerTitle: string;
  heroDescription: string;
  heroCoverImage: string;
  aboutTitle: string;
  aboutText: string;
  creator: string;
  creatorImage: string;
  bioLine1: string;
  bioLine2: string;
  area: string;
  identity: string;
  footerQuote: string;
  copyright: string;
  published: boolean;
  updatedAt: Date | null;
}

export const DEFAULT_STUDIO_SETTINGS: StudioSettingsRecord = {
  id: 'main',
  name: STUDIO_INFO.name,
  tagline: STUDIO_INFO.tagline,
  heroBannerSubtitle: 'Lançamento Oficial',
  heroBannerTitle: 'A ÚLTIMA LÂMINA: SOMBRAS DO SANGUE',
  heroDescription: STUDIO_INFO.heroDescription,
  heroCoverImage: '/assets/manga/page_09.webp',
  aboutTitle: STUDIO_INFO.aboutTitle,
  aboutText: STUDIO_INFO.aboutText,
  creator: STUDIO_INFO.creator,
  creatorImage: STUDIO_INFO.creatorImage,
  bioLine1: STUDIO_INFO.bioLine1,
  bioLine2: STUDIO_INFO.bioLine2,
  area: STUDIO_INFO.area,
  identity: STUDIO_INFO.identity,
  footerQuote: STUDIO_INFO.footerQuote,
  copyright: STUDIO_INFO.copyright,
  published: true,
  updatedAt: null,
};

export interface FatecProjectDbRecord {
  id: string;
  title: string;
  subtitle: string;
  category: FatecSubject;
  subject: string;
  professor: string;
  course: string;
  institution: string;
  author: string;
  description: string;
  highlights: string[];
  technologies: string[];
  codeSnippet: string;
  codeLanguage: string;
  diagramImage: string;
  galleryImages: string[];
  pdfPath: string;
  githubUrl: string;
  date: string;
  published: boolean;
  displayOrder: number;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface SocialLinkRecord {
  id: string;
  name: string;
  platform: SocialPlatform;
  group: SocialGroup;
  url: string;
  handle: string;
  description: string;
  ctaText: string;
  isPrimary: boolean;
  published: boolean;
  displayOrder: number;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface NewsletterSubscriberRecord {
  id: string;
  email: string;
  source: string;
  createdAt: Date | null;
}

export interface StudioProposalRecord {
  id: string;
  senderName: string;
  senderEmail: string;
  proposalType: ProposalType;
  message: string;
  status: ProposalStatus;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface WorkCommentRecord {
  id: string;
  uid: string;
  authorName: string;
  workId: string;
  rating: number;
  content: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface StudioWorkRecord {
  id: string;
  title: string;
  japaneseTitle: string;
  category: string;
  tagline: string;
  synopsis: string;
  coverImage: string;
  status: WorkStatus;
  stage: string;
  genres: string[];
  published: boolean;
  displayOrder: number;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface StudioCharacterRecord {
  id: string;
  workId: string;
  name: string;
  japaneseName: string;
  role: string;
  description: string;
  imageUrl: string;
  traits: string[];
  published: boolean;
  displayOrder: number;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface StudioArticleRecord {
  id: string;
  title: string;
  subtitle: string;
  category: ArticleCategory;
  summary: string;
  content: string;
  coverImage: string;
  authorName: string;
  readTimeMinutes: number;
  tags: string[];
  published: boolean;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export type AuditEntityType =
  | 'work'
  | 'character'
  | 'article'
  | 'settings'
  | 'fatec_project'
  | 'social_link'
  | 'admin';

export type AuditActionType = 'create' | 'update' | 'publish' | 'unpublish' | 'delete' | 'seed';

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorName: string;
  entityType: AuditEntityType;
  entityId: string;
  entityTitle: string;
  action: AuditActionType;
  details: string;
  createdAt: Date | null;
}

const EMAIL_REGEX = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]+$/;

function toDate(value: unknown): Date | null {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  return null;
}

export function slugifyStudioId(raw: string): string {
  const normalized = raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 72);
  return normalized || `item-${Date.now()}`;
}

function sanitizeStringArray(values: string[], maxItems: number, maxItemLen: number): string[] {
  return values
    .map((v) => v.trim().slice(0, maxItemLen))
    .filter((v) => v.length > 0)
    .slice(0, maxItems);
}

// ============================================================================
// CUSTOM CLAIMS + DB-BACKED RBAC ADMIN VERIFICATION (/admins/{uid})
// ============================================================================

export async function verifyStudioAdminAccess(
  user: User | null,
  options?: { allowOwnerBootstrap?: boolean }
): Promise<AdminVerificationResult> {
  if (!user) {
    return { isAdmin: false, status: 'idle', role: null, authSource: 'none' };
  }

  if (!VALID_ID_REGEX.test(user.uid)) {
    return {
      isAdmin: false,
      status: 'unauthorized',
      role: null,
      authSource: 'none',
      errorMessage: 'Identificador de conta inválido.',
    };
  }

  if (!user.emailVerified) {
    return {
      isAdmin: false,
      status: 'unverified',
      role: null,
      authSource: 'none',
      errorMessage:
        'O e-mail desta conta ainda não foi verificado no Firebase Authentication.',
    };
  }

  let claimCheck = {
    hasAdminClaim: false,
    role: null as AdminRole | null,
  };

  try {
    const claimsResult = await verifyAdminCustomClaims(user, true);
    claimCheck = {
      hasAdminClaim: claimsResult.hasAdminClaim,
      role: claimsResult.role,
    };
  } catch (claimsErr) {
    logFirebaseDiagnostic('custom_claims_check_failed', {
      code: extractFirestoreErrorCode(claimsErr),
    });
  }

  const adminRef = doc(db, 'admins', user.uid);
  try {
    const snap = await getDoc(adminRef);
    if (snap.exists()) {
      const data = snap.data();
      if (data.active === true) {
        const dbRole: AdminRole = data.role === 'owner' ? 'owner' : 'admin';
        const resolvedRole: AdminRole =
          claimCheck.role === 'owner' || dbRole === 'owner' ? 'owner' : 'admin';
        return {
          isAdmin: true,
          status: 'authorized',
          role: resolvedRole,
          authSource: claimCheck.hasAdminClaim ? 'custom_claims' : 'firestore_rbac',
        };
      }
      return {
        isAdmin: false,
        status: 'inactive',
        role: null,
        authSource: 'none',
        errorMessage:
          'O acesso administrativo desta conta está temporariamente desativado na coleção /admins.',
      };
    }

    const cleanEmail = (user.email || '').trim().slice(0, 160);
    const displayName =
      (user.displayName || cleanEmail.split('@')[0] || 'Administrador')
        .trim()
        .slice(0, 80) || 'Administrador';

    // 1. Authorized via cryptographic Firebase Auth Custom Claims (issued by Admin SDK)
    if (claimCheck.hasAdminClaim) {
      const resolvedRole: AdminRole = claimCheck.role === 'owner' ? 'owner' : 'admin';
      if (cleanEmail.length >= 5 && EMAIL_REGEX.test(cleanEmail)) {
        try {
          await setDoc(adminRef, {
            uid: user.uid,
            email: cleanEmail,
            displayName,
            role: resolvedRole,
            active: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (syncErr) {
          logFirebaseDiagnostic('admin_claim_sync_write_skipped', {
            code: extractFirestoreErrorCode(syncErr),
          });
        }
      }
      return {
        isAdmin: true,
        status: 'authorized',
        role: resolvedRole,
        authSource: 'custom_claims',
      };
    }

    // 2. Never auto-grant or probe admin privilege on standard user logins.
    // Only when explicitly requested inside the Admin login flow does it validate
    // server-side bootstrap rules in Firestore (all non-owners receive permission-denied).
    if (!options?.allowOwnerBootstrap) {
      logFirebaseDiagnostic('admin_verification_no_record_no_bootstrap', {
        emailVerified: user.emailVerified,
      });
      return {
        isAdmin: false,
        status: 'unauthorized',
        role: null,
        authSource: 'none',
        errorMessage:
          'Esta conta ainda não possui registro ativo na coleção /admins nem Custom Claim administrativa. Se for a conta do proprietário, clique em "Verificar Acesso Novamente".',
      };
    }

    if (cleanEmail.length < 5 || !EMAIL_REGEX.test(cleanEmail)) {
      return {
        isAdmin: false,
        status: 'unauthorized',
        role: null,
        authSource: 'none',
        errorMessage: 'A conta Google autenticada não forneceu um endereço de e-mail válido.',
      };
    }

    await setDoc(adminRef, {
      uid: user.uid,
      email: cleanEmail,
      displayName,
      role: 'owner',
      active: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      isAdmin: true,
      status: 'authorized',
      role: 'owner',
      authSource: 'firestore_rbac',
    };
  } catch (error) {
    const code = extractFirestoreErrorCode(error);

    if (code === 'permission-denied') {
      logFirebaseDiagnostic('admin_verification_permission_denied', {
        allowOwnerBootstrap: Boolean(options?.allowOwnerBootstrap),
      });
      return {
        isAdmin: false,
        status: 'unauthorized',
        role: null,
        authSource: 'none',
        errorMessage: `${getFriendlyFirestoreMessage('permission-denied')} Verifique se entrou com a conta proprietária autorizada ou se o UID abaixo está cadastrado como ativo em /admins.`,
      };
    }

    if (code === 'unauthenticated') {
      return {
        isAdmin: false,
        status: 'error',
        role: null,
        authSource: 'none',
        errorMessage: getFriendlyFirestoreMessage('unauthenticated'),
      };
    }

    if (code === 'not-found') {
      return {
        isAdmin: false,
        status: 'error',
        role: null,
        authSource: 'none',
        errorMessage: getFriendlyFirestoreMessage('not-found'),
      };
    }

    return {
      isAdmin: false,
      status: 'error',
      role: null,
      authSource: 'none',
      errorMessage: getFriendlyFirestoreMessage(
        code,
        error instanceof Error ? error.message : String(error)
      ),
    };
  }
}

function mapAdminDoc(id: string, data: Record<string, unknown>): StudioAdminRecord {
  return {
    uid: typeof data.uid === 'string' ? data.uid : id,
    email: typeof data.email === 'string' ? data.email : '',
    displayName: typeof data.displayName === 'string' ? data.displayName : 'Administrador',
    role: data.role === 'owner' ? 'owner' : 'admin',
    active: Boolean(data.active),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

export function subscribeAdminUsers(
  onData: (items: StudioAdminRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'admins';
  const q = query(collection(db, 'admins'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => mapAdminDoc(d.id, d.data())));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export async function saveStudioAdmin(input: {
  uid: string;
  email: string;
  displayName: string;
  role: AdminRole;
  active: boolean;
}): Promise<void> {
  const uid = input.uid.trim().slice(0, 128);
  if (!VALID_ID_REGEX.test(uid)) {
    throw new Error('Informe um UID válido do Firebase Authentication.');
  }

  const email = input.email.trim().toLowerCase().slice(0, 160);
  if (email.length < 5 || !EMAIL_REGEX.test(email)) {
    throw new Error('Informe um endereço de e-mail válido para o administrador.');
  }

  const displayName = input.displayName.trim().slice(0, 80);
  if (displayName.length < 1) {
    throw new Error('Informe o nome de exibição do administrador.');
  }

  const role: AdminRole = input.role === 'owner' ? 'owner' : 'admin';
  const active = Boolean(input.active);
  const ref = doc(db, 'admins', uid);
  const path = `admins/${uid}`;

  try {
    const existingSnap = await getDoc(ref);
    const isUpdate = existingSnap.exists();
    const batch = writeBatch(db);

    if (isUpdate) {
      batch.update(ref, {
        email,
        displayName,
        role,
        active,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(ref, {
        uid,
        email,
        displayName,
        role,
        active,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'admin',
        entityId: uid.slice(0, 80),
        entityTitle: `${displayName} (${email})`,
        action: isUpdate ? 'update' : 'create',
        details: `${role} · ${active ? 'Ativo' : 'Inativo'}`,
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleStudioAdminActive(
  adminUid: string,
  active: boolean,
  label?: string
): Promise<void> {
  if (!VALID_ID_REGEX.test(adminUid)) return;
  const ref = doc(db, 'admins', adminUid);
  const path = `admins/${adminUid}`;
  try {
    const batch = writeBatch(db);
    batch.update(ref, {
      active: Boolean(active),
      updatedAt: serverTimestamp(),
    });
    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'admin',
        entityId: adminUid.slice(0, 80),
        entityTitle: label || adminUid,
        action: active ? 'publish' : 'unpublish',
        details: active ? 'Acesso administrativo ativado' : 'Acesso administrativo suspenso',
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudioAdmin(adminUid: string, label?: string): Promise<void> {
  if (!VALID_ID_REGEX.test(adminUid)) return;
  const ref = doc(db, 'admins', adminUid);
  const path = `admins/${adminUid}`;
  try {
    const batch = writeBatch(db);
    batch.delete(ref);
    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'admin',
        entityId: adminUid.slice(0, 80),
        entityTitle: label || adminUid,
        action: 'delete',
        details: 'Registro de administrador removido',
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================================
// NEWSLETTER, PROPOSTAS & COMENTÁRIOS
// ============================================================================

export async function subscribeNewsletter(
  rawEmail: string,
  source = 'social_hub'
): Promise<string> {
  const cleanEmail = rawEmail.trim().toLowerCase().slice(0, 160);
  if (cleanEmail.length < 5 || !EMAIL_REGEX.test(cleanEmail)) {
    throw new Error('Informe um endereço de e-mail válido.');
  }

  const cleanSource = source.trim().slice(0, 40) || 'social_hub';
  const ref = doc(collection(db, 'subscribers'));
  const path = `subscribers/${ref.id}`;

  try {
    await setDoc(ref, {
      email: cleanEmail,
      source: cleanSource,
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitProposal(input: {
  senderName: string;
  senderEmail: string;
  proposalType: string;
  message: string;
}): Promise<string> {
  const senderName = input.senderName.trim().slice(0, 120);
  const senderEmail = input.senderEmail.trim().toLowerCase().slice(0, 160);
  const message = input.message.trim().slice(0, 2000);
  const proposalType: ProposalType = PROPOSAL_TYPES.includes(input.proposalType as ProposalType)
    ? (input.proposalType as ProposalType)
    : 'Outro';

  if (senderName.length < 2) {
    throw new Error('Informe seu nome ou marca (mínimo de 2 caracteres).');
  }
  if (senderEmail.length < 5 || !EMAIL_REGEX.test(senderEmail)) {
    throw new Error('Informe um e-mail de contato válido.');
  }
  if (message.length < 10) {
    throw new Error('Descreva sua proposta com pelo menos 10 caracteres.');
  }

  const ref = doc(collection(db, 'proposals'));
  const path = `proposals/${ref.id}`;

  try {
    await setDoc(ref, {
      senderName,
      senderEmail,
      proposalType,
      message,
      status: 'nova',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeWorkComments(
  workId: string,
  onData: (comments: WorkCommentRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'comments';
  const q = query(collection(db, 'comments'), orderBy('createdAt', 'desc'), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: WorkCommentRecord[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (data.workId === workId) {
          items.push({
            id: docSnap.id,
            uid: typeof data.uid === 'string' ? data.uid : '',
            authorName: typeof data.authorName === 'string' ? data.authorName : 'Leitor',
            workId: typeof data.workId === 'string' ? data.workId : workId,
            rating: typeof data.rating === 'number' ? data.rating : 5,
            content: typeof data.content === 'string' ? data.content : '',
            createdAt: toDate(data.createdAt),
            updatedAt: toDate(data.updatedAt),
          });
        }
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function createWorkComment(input: {
  workId: string;
  rating: number;
  content: string;
}): Promise<string> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Faça login com o Google para publicar sua avaliação.');
  }
  if (!VALID_ID_REGEX.test(currentUser.uid)) {
    throw new Error('Identificador de usuário inválido.');
  }

  const workId = input.workId.trim().slice(0, 80);
  if (!VALID_ID_REGEX.test(workId)) {
    throw new Error('Identificador da obra inválido.');
  }

  const content = input.content.trim().slice(0, 600);
  if (content.length < 3) {
    throw new Error('Escreva um comentário com pelo menos 3 caracteres.');
  }

  const rating = Math.min(5, Math.max(1, Math.round(input.rating)));
  const authorName = (currentUser.displayName || 'Leitor Tomoshi').trim().slice(0, 80) || 'Leitor';

  const ref = doc(collection(db, 'comments'));
  const path = `comments/${ref.id}`;

  try {
    await setDoc(ref, {
      uid: currentUser.uid,
      authorName,
      workId,
      rating,
      content,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteWorkComment(commentId: string): Promise<void> {
  if (!VALID_ID_REGEX.test(commentId)) return;
  const path = `comments/${commentId}`;
  try {
    await deleteDoc(doc(db, 'comments', commentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeAdminProposals(
  onData: (items: StudioProposalRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'proposals';
  const q = query(collection(db, 'proposals'), orderBy('createdAt', 'desc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: StudioProposalRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          senderName: typeof data.senderName === 'string' ? data.senderName : '',
          senderEmail: typeof data.senderEmail === 'string' ? data.senderEmail : '',
          proposalType: PROPOSAL_TYPES.includes(data.proposalType)
            ? data.proposalType
            : 'Outro',
          message: typeof data.message === 'string' ? data.message : '',
          status:
            data.status === 'em_analise' || data.status === 'respondida'
              ? data.status
              : 'nova',
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function updateProposalStatus(
  proposalId: string,
  status: ProposalStatus
): Promise<void> {
  if (!VALID_ID_REGEX.test(proposalId)) return;
  const path = `proposals/${proposalId}`;
  try {
    await updateDoc(doc(db, 'proposals', proposalId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProposal(proposalId: string): Promise<void> {
  if (!VALID_ID_REGEX.test(proposalId)) return;
  const path = `proposals/${proposalId}`;
  try {
    await deleteDoc(doc(db, 'proposals', proposalId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeAdminSubscribers(
  onData: (items: NewsletterSubscriberRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'subscribers';
  const q = query(collection(db, 'subscribers'), orderBy('createdAt', 'desc'), limit(200));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: NewsletterSubscriberRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          email: typeof data.email === 'string' ? data.email : '',
          source: typeof data.source === 'string' ? data.source : 'social_hub',
          createdAt: toDate(data.createdAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

export async function deleteSubscriber(subscriberId: string): Promise<void> {
  if (!VALID_ID_REGEX.test(subscriberId)) return;
  const path = `subscribers/${subscriberId}`;
  try {
    await deleteDoc(doc(db, 'subscribers', subscriberId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeAdminComments(
  onData: (items: WorkCommentRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'comments';
  const q = query(collection(db, 'comments'), orderBy('createdAt', 'desc'), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: WorkCommentRecord[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        return {
          id: docSnap.id,
          uid: typeof data.uid === 'string' ? data.uid : '',
          authorName: typeof data.authorName === 'string' ? data.authorName : 'Leitor',
          workId: typeof data.workId === 'string' ? data.workId : '',
          rating: typeof data.rating === 'number' ? data.rating : 5,
          content: typeof data.content === 'string' ? data.content : '',
          createdAt: toDate(data.createdAt),
          updatedAt: toDate(data.updatedAt),
        };
      });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}

// ============================================================================
// CMS CATALOG: OBRAS (/works), PERSONAGENS (/characters), ARTIGOS (/articles)
// ============================================================================

function normalizeLegacyAssetPath(url: string): string {
  if (!url) return '';
  if (/^\/assets\/(manga|aistudio)\/[^?#]+\.png([?#].*)?$/i.test(url)) {
    return url.replace(/\.png([?#].*)?$/i, '.webp$1');
  }
  return url;
}

function mapWorkDoc(id: string, data: Record<string, unknown>): StudioWorkRecord {
  const status = WORK_STATUSES.includes(data.status as WorkStatus)
    ? (data.status as WorkStatus)
    : 'Em Desenvolvimento';

  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    japaneseTitle: typeof data.japaneseTitle === 'string' ? data.japaneseTitle : '',
    category: typeof data.category === 'string' ? data.category : 'HQ / Mangá',
    tagline: typeof data.tagline === 'string' ? data.tagline : '',
    synopsis: typeof data.synopsis === 'string' ? data.synopsis : '',
    coverImage:
      typeof data.coverImage === 'string' ? normalizeLegacyAssetPath(data.coverImage) : '',
    status,
    stage: typeof data.stage === 'string' ? data.stage : '',
    genres: Array.isArray(data.genres)
      ? data.genres.filter((g): g is string => typeof g === 'string')
      : [],
    published: Boolean(data.published),
    displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapCharacterDoc(id: string, data: Record<string, unknown>): StudioCharacterRecord {
  return {
    id,
    workId: typeof data.workId === 'string' ? data.workId : MAIN_PROJECT.id,
    name: typeof data.name === 'string' ? data.name : '',
    japaneseName: typeof data.japaneseName === 'string' ? data.japaneseName : '',
    role: typeof data.role === 'string' ? data.role : '',
    description: typeof data.description === 'string' ? data.description : '',
    imageUrl: typeof data.imageUrl === 'string' ? normalizeLegacyAssetPath(data.imageUrl) : '',
    traits: Array.isArray(data.traits)
      ? data.traits.filter((t): t is string => typeof t === 'string')
      : [],
    published: Boolean(data.published),
    displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapArticleDoc(id: string, data: Record<string, unknown>): StudioArticleRecord {
  const category = ARTICLE_CATEGORIES.includes(data.category as ArticleCategory)
    ? (data.category as ArticleCategory)
    : 'Bastidores';

  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    subtitle: typeof data.subtitle === 'string' ? data.subtitle : '',
    category,
    summary: typeof data.summary === 'string' ? data.summary : '',
    content: typeof data.content === 'string' ? data.content : '',
    coverImage:
      typeof data.coverImage === 'string' ? normalizeLegacyAssetPath(data.coverImage) : '',
    authorName: typeof data.authorName === 'string' ? data.authorName : 'Tomoshi Works',
    readTimeMinutes: typeof data.readTimeMinutes === 'number' ? data.readTimeMinutes : 3,
    tags: Array.isArray(data.tags)
      ? data.tags.filter((t): t is string => typeof t === 'string')
      : [],
    published: Boolean(data.published),
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapStudioSettingsDoc(id: string, data: Record<string, unknown>): StudioSettingsRecord {
  return {
    id,
    name: typeof data.name === 'string' && data.name ? data.name : DEFAULT_STUDIO_SETTINGS.name,
    tagline:
      typeof data.tagline === 'string' && data.tagline
        ? data.tagline
        : DEFAULT_STUDIO_SETTINGS.tagline,
    heroBannerSubtitle:
      typeof data.heroBannerSubtitle === 'string'
        ? data.heroBannerSubtitle
        : DEFAULT_STUDIO_SETTINGS.heroBannerSubtitle,
    heroBannerTitle:
      typeof data.heroBannerTitle === 'string'
        ? data.heroBannerTitle
        : DEFAULT_STUDIO_SETTINGS.heroBannerTitle,
    heroDescription:
      typeof data.heroDescription === 'string' && data.heroDescription
        ? data.heroDescription
        : DEFAULT_STUDIO_SETTINGS.heroDescription,
    heroCoverImage:
      typeof data.heroCoverImage === 'string'
        ? normalizeLegacyAssetPath(data.heroCoverImage)
        : DEFAULT_STUDIO_SETTINGS.heroCoverImage,
    aboutTitle:
      typeof data.aboutTitle === 'string' && data.aboutTitle
        ? data.aboutTitle
        : DEFAULT_STUDIO_SETTINGS.aboutTitle,
    aboutText:
      typeof data.aboutText === 'string' && data.aboutText
        ? data.aboutText
        : DEFAULT_STUDIO_SETTINGS.aboutText,
    creator:
      typeof data.creator === 'string' && data.creator
        ? data.creator
        : DEFAULT_STUDIO_SETTINGS.creator,
    creatorImage:
      typeof data.creatorImage === 'string'
        ? data.creatorImage
        : DEFAULT_STUDIO_SETTINGS.creatorImage,
    bioLine1:
      typeof data.bioLine1 === 'string' ? data.bioLine1 : DEFAULT_STUDIO_SETTINGS.bioLine1,
    bioLine2:
      typeof data.bioLine2 === 'string' ? data.bioLine2 : DEFAULT_STUDIO_SETTINGS.bioLine2,
    area: typeof data.area === 'string' && data.area ? data.area : DEFAULT_STUDIO_SETTINGS.area,
    identity:
      typeof data.identity === 'string' && data.identity
        ? data.identity
        : DEFAULT_STUDIO_SETTINGS.identity,
    footerQuote:
      typeof data.footerQuote === 'string' && data.footerQuote
        ? data.footerQuote
        : DEFAULT_STUDIO_SETTINGS.footerQuote,
    copyright:
      typeof data.copyright === 'string' && data.copyright
        ? data.copyright
        : DEFAULT_STUDIO_SETTINGS.copyright,
    published: typeof data.published === 'boolean' ? data.published : true,
    updatedAt: toDate(data.updatedAt),
  };
}

function mapFatecProjectDoc(id: string, data: Record<string, unknown>): FatecProjectDbRecord {
  const category = FATEC_SUBJECT_LIST.includes(data.category as FatecSubject)
    ? (data.category as FatecSubject)
    : 'Bancos de Dados & SQL';

  return {
    id,
    title: typeof data.title === 'string' ? data.title : '',
    subtitle: typeof data.subtitle === 'string' ? data.subtitle : '',
    category,
    subject: typeof data.subject === 'string' ? data.subject : category,
    professor: typeof data.professor === 'string' ? data.professor : '',
    course: typeof data.course === 'string' ? data.course : 'Sistemas para Internet',
    institution: typeof data.institution === 'string' ? data.institution : 'Fatec Jahu',
    author: typeof data.author === 'string' ? data.author : 'Josué Rodrigues dos Santos',
    description: typeof data.description === 'string' ? data.description : '',
    highlights: Array.isArray(data.highlights)
      ? data.highlights.filter((h): h is string => typeof h === 'string')
      : [],
    technologies: Array.isArray(data.technologies)
      ? data.technologies.filter((t): t is string => typeof t === 'string')
      : [],
    codeSnippet: typeof data.codeSnippet === 'string' ? data.codeSnippet : '',
    codeLanguage: typeof data.codeLanguage === 'string' ? data.codeLanguage : '',
    diagramImage:
      typeof data.diagramImage === 'string' ? normalizeLegacyAssetPath(data.diagramImage) : '',
    galleryImages: Array.isArray(data.galleryImages)
      ? data.galleryImages
          .filter((g): g is string => typeof g === 'string')
          .map(normalizeLegacyAssetPath)
      : [],
    pdfPath: typeof data.pdfPath === 'string' ? data.pdfPath : '',
    githubUrl: typeof data.githubUrl === 'string' ? data.githubUrl : '',
    date: typeof data.date === 'string' ? data.date : '',
    published: Boolean(data.published),
    displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

function mapSocialLinkDoc(id: string, data: Record<string, unknown>): SocialLinkRecord {
  const platform = SOCIAL_PLATFORMS.includes(data.platform as SocialPlatform)
    ? (data.platform as SocialPlatform)
    : 'Outro';
  const group = SOCIAL_GROUPS.includes(data.group as SocialGroup)
    ? (data.group as SocialGroup)
    : 'channel';

  return {
    id,
    name: typeof data.name === 'string' ? data.name : '',
    platform,
    group,
    url: typeof data.url === 'string' ? data.url : '',
    handle: typeof data.handle === 'string' ? data.handle : '',
    description: typeof data.description === 'string' ? data.description : '',
    ctaText: typeof data.ctaText === 'string' ? data.ctaText : 'Acessar',
    isPrimary: Boolean(data.isPrimary),
    published: Boolean(data.published),
    displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : 0,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}

// Public read listeners (strictly filtered by published == true to match Pillar 8 rules)
export function subscribePublishedWorks(
  onData: (items: StudioWorkRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'works';
  const q = query(collection(db, 'works'), where('published', '==', true), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapWorkDoc(d.id, d.data()))
        .sort((a, b) => a.displayOrder - b.displayOrder);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export function subscribePublishedCharacters(
  onData: (items: StudioCharacterRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'characters';
  const q = query(collection(db, 'characters'), where('published', '==', true), limit(60));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapCharacterDoc(d.id, d.data()))
        .sort((a, b) => a.displayOrder - b.displayOrder);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export function subscribePublishedArticles(
  onData: (items: StudioArticleRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'articles';
  const q = query(collection(db, 'articles'), where('published', '==', true), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapArticleDoc(d.id, d.data()))
        .sort((a, b) => {
          const ta = a.createdAt?.getTime() || 0;
          const tb = b.createdAt?.getTime() || 0;
          return tb - ta;
        });
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export function subscribePublishedStudioSettings(
  onData: (settings: StudioSettingsRecord | null) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'studio_settings';
  const q = query(collection(db, 'studio_settings'), where('published', '==', true), limit(5));
  return onSnapshot(
    q,
    (snapshot) => {
      const mainDoc = snapshot.docs.find((d) => d.id === 'main') || snapshot.docs[0];
      onData(mainDoc ? mapStudioSettingsDoc(mainDoc.id, mainDoc.data()) : null);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export function subscribePublishedFatecProjects(
  onData: (items: FatecProjectDbRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'fatec_projects';
  const q = query(collection(db, 'fatec_projects'), where('published', '==', true), limit(80));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapFatecProjectDoc(d.id, d.data()))
        .sort((a, b) => a.displayOrder - b.displayOrder);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export function subscribePublishedSocialLinks(
  onData: (items: SocialLinkRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'social_links';
  const q = query(collection(db, 'social_links'), where('published', '==', true), limit(40));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs
        .map((d) => mapSocialLinkDoc(d.id, d.data()))
        .sort((a, b) => a.displayOrder - b.displayOrder);
      onData(items);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

// Admin listeners (full collection including unpublished drafts)
export function subscribeAdminWorks(
  onData: (items: StudioWorkRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'works';
  const q = query(collection(db, 'works'), orderBy('displayOrder', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => mapWorkDoc(d.id, d.data())));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export function subscribeAdminCharacters(
  onData: (items: StudioCharacterRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'characters';
  const q = query(collection(db, 'characters'), orderBy('displayOrder', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => mapCharacterDoc(d.id, d.data())));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export function subscribeAdminArticles(
  onData: (items: StudioArticleRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'articles';
  const q = query(collection(db, 'articles'), orderBy('updatedAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => mapArticleDoc(d.id, d.data())));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export function subscribeAdminStudioSettings(
  onData: (settings: StudioSettingsRecord | null) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'studio_settings/main';
  return onSnapshot(
    doc(db, 'studio_settings', 'main'),
    (snapshot) => {
      onData(snapshot.exists() ? mapStudioSettingsDoc(snapshot.id, snapshot.data()) : null);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export function subscribeAdminFatecProjects(
  onData: (items: FatecProjectDbRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'fatec_projects';
  const q = query(collection(db, 'fatec_projects'), orderBy('displayOrder', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => mapFatecProjectDoc(d.id, d.data())));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

export function subscribeAdminSocialLinks(
  onData: (items: SocialLinkRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'social_links';
  const q = query(collection(db, 'social_links'), orderBy('displayOrder', 'asc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => mapSocialLinkDoc(d.id, d.data())));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

// ============================================================================
// ADMIN AUDIT LOG (/audit_logs)
// ============================================================================

const VALID_AUDIT_ENTITIES: AuditEntityType[] = [
  'work',
  'character',
  'article',
  'settings',
  'fatec_project',
  'social_link',
  'admin',
];
const VALID_AUDIT_ACTIONS: AuditActionType[] = [
  'create',
  'update',
  'publish',
  'unpublish',
  'delete',
  'seed',
];

function mapAuditLogDoc(id: string, data: Record<string, unknown>): AuditLogRecord {
  const entityType = VALID_AUDIT_ENTITIES.includes(data.entityType as AuditEntityType)
    ? (data.entityType as AuditEntityType)
    : 'work';
  const action = VALID_AUDIT_ACTIONS.includes(data.action as AuditActionType)
    ? (data.action as AuditActionType)
    : 'update';

  return {
    id,
    actorUid: typeof data.actorUid === 'string' ? data.actorUid : '',
    actorEmail: typeof data.actorEmail === 'string' ? data.actorEmail : '',
    actorName: typeof data.actorName === 'string' ? data.actorName : 'Administrador',
    entityType,
    entityId: typeof data.entityId === 'string' ? data.entityId : '',
    entityTitle: typeof data.entityTitle === 'string' ? data.entityTitle : '',
    action,
    details: typeof data.details === 'string' ? data.details : '',
    createdAt: toDate(data.createdAt),
  };
}

function buildAuditPayload(params: {
  entityType: AuditEntityType;
  entityId: string;
  entityTitle: string;
  action: AuditActionType;
  details?: string;
}) {
  const currentUser = auth.currentUser;
  if (!currentUser || !VALID_ID_REGEX.test(currentUser.uid)) {
    throw new Error('Sessão administrativa inválida para registrar auditoria.');
  }

  const actorEmail = (currentUser.email || '').trim().slice(0, 160);
  if (actorEmail.length < 5 || !EMAIL_REGEX.test(actorEmail)) {
    throw new Error('E-mail do administrador inválido para auditoria.');
  }

  const actorName =
    (currentUser.displayName || actorEmail.split('@')[0] || 'Administrador')
      .trim()
      .slice(0, 80) || 'Administrador';

  const cleanEntityId = params.entityId.trim().slice(0, 80);
  const safeEntityId = VALID_ID_REGEX.test(cleanEntityId)
    ? cleanEntityId
    : slugifyStudioId(cleanEntityId);
  const entityTitle = params.entityTitle.trim().slice(0, 160) || safeEntityId;
  const details = (params.details || '').trim().slice(0, 300);

  return {
    actorUid: currentUser.uid,
    actorEmail,
    actorName,
    entityType: params.entityType,
    entityId: safeEntityId,
    entityTitle,
    action: params.action,
    details,
    createdAt: serverTimestamp(),
  };
}

export function subscribeAdminAuditLogs(
  onData: (items: AuditLogRecord[]) => void,
  onError?: (err: Error) => void
): () => void {
  const path = 'audit_logs';
  const q = query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(snapshot.docs.map((d) => mapAuditLogDoc(d.id, d.data())));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, path);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) onError(wrapped);
      }
    }
  );
}

// ============================================================================
// STUDIO SETTINGS SAVE (/studio_settings/main)
// ============================================================================

export type SaveStudioSettingsInput = Omit<StudioSettingsRecord, 'id' | 'updatedAt'>;

export async function saveStudioSettings(
  input: SaveStudioSettingsInput,
  options?: { skipAudit?: boolean }
): Promise<void> {
  const name = input.name.trim().slice(0, 100);
  if (name.length < 2) throw new Error('Informe o nome do estúdio (mín. 2 caracteres).');

  const tagline = input.tagline.trim().slice(0, 220);
  if (tagline.length < 2) throw new Error('Informe a frase de destaque do estúdio.');

  const heroDescription = input.heroDescription.trim().slice(0, 1200);
  if (heroDescription.length < 10) {
    throw new Error('A descrição principal (Hero) deve ter pelo menos 10 caracteres.');
  }

  const aboutTitle = input.aboutTitle.trim().slice(0, 140);
  if (aboutTitle.length < 2) throw new Error('Informe o título da seção Sobre.');

  const aboutText = input.aboutText.trim().slice(0, 2000);
  if (aboutText.length < 10) {
    throw new Error('O texto institucional Sobre deve ter pelo menos 10 caracteres.');
  }

  const creator = input.creator.trim().slice(0, 100);
  if (creator.length < 2) throw new Error('Informe o nome do criador.');

  const area = input.area.trim().slice(0, 140);
  if (area.length < 2) throw new Error('Informe a área de atuação do estúdio.');

  const identity = input.identity.trim().slice(0, 140);
  if (identity.length < 2) throw new Error('Informe a identidade do estúdio.');

  const footerQuote = input.footerQuote.trim().slice(0, 220);
  if (footerQuote.length < 2) throw new Error('Informe a frase do rodapé.');

  const copyright = input.copyright.trim().slice(0, 160);
  if (copyright.length < 2) throw new Error('Informe o texto de direitos autorais.');

  const payload = {
    name,
    tagline,
    heroBannerSubtitle: input.heroBannerSubtitle.trim().slice(0, 120),
    heroBannerTitle: input.heroBannerTitle.trim().slice(0, 160),
    heroDescription,
    heroCoverImage: input.heroCoverImage.trim().slice(0, 500),
    aboutTitle,
    aboutText,
    creator,
    creatorImage: input.creatorImage.trim().slice(0, 500),
    bioLine1: input.bioLine1.trim().slice(0, 160),
    bioLine2: input.bioLine2.trim().slice(0, 220),
    area,
    identity,
    footerQuote,
    copyright,
    published: Boolean(input.published),
  };

  const ref = doc(db, 'studio_settings', 'main');
  const path = 'studio_settings/main';

  try {
    const existingSnap = await getDoc(ref);
    const isUpdate = existingSnap.exists();
    const batch = writeBatch(db);

    if (isUpdate) {
      batch.update(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(ref, {
        id: 'main',
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }

    if (!options?.skipAudit) {
      batch.set(
        doc(collection(db, 'audit_logs')),
        buildAuditPayload({
          entityType: 'settings',
          entityId: 'main',
          entityTitle: name,
          action: isUpdate ? 'update' : 'create',
          details: payload.published
            ? 'Informações institucionais e textos atualizados no site'
            : 'Informações salvas como rascunho',
        })
      );
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ============================================================================
// FATEC PROJECTS CRUD (/fatec_projects)
// ============================================================================

export interface SaveFatecProjectInput {
  id?: string;
  title: string;
  subtitle: string;
  category: FatecSubject;
  subject: string;
  professor: string;
  course: string;
  institution: string;
  author: string;
  description: string;
  highlights: string[];
  technologies: string[];
  codeSnippet: string;
  codeLanguage: string;
  diagramImage: string;
  galleryImages: string[];
  pdfPath: string;
  githubUrl: string;
  date: string;
  published: boolean;
  displayOrder: number;
}

export async function saveFatecProject(
  input: SaveFatecProjectInput,
  isEditingExisting = false,
  options?: { skipAudit?: boolean }
): Promise<string> {
  const title = input.title.trim().slice(0, 180);
  if (title.length < 2) throw new Error('O título do projeto deve ter pelo menos 2 caracteres.');

  const projectId = (input.id ? slugifyStudioId(input.id) : slugifyStudioId(title)).slice(0, 80);
  if (!VALID_ID_REGEX.test(projectId)) {
    throw new Error('Identificador do projeto inválido.');
  }

  const description = input.description.trim().slice(0, 3000);
  if (description.length < 10) {
    throw new Error('A descrição do projeto deve ter pelo menos 10 caracteres.');
  }

  const category = FATEC_SUBJECT_LIST.includes(input.category)
    ? input.category
    : 'Bancos de Dados & SQL';

  const payload = {
    title,
    subtitle: input.subtitle.trim().slice(0, 240),
    category,
    subject: (input.subject.trim() || category).slice(0, 140),
    professor: input.professor.trim().slice(0, 120),
    course: (input.course.trim() || 'Sistemas para Internet').slice(0, 140),
    institution: (input.institution.trim() || 'Fatec Jahu').slice(0, 140),
    author: (input.author.trim() || 'Josué Rodrigues dos Santos').slice(0, 140),
    description,
    highlights: sanitizeStringArray(input.highlights, 12, 240),
    technologies: sanitizeStringArray(input.technologies, 15, 60),
    codeSnippet: input.codeSnippet.slice(0, 8000),
    codeLanguage: input.codeLanguage.trim().slice(0, 40),
    diagramImage: input.diagramImage.trim().slice(0, 500),
    galleryImages: sanitizeStringArray(input.galleryImages, 20, 500),
    pdfPath: input.pdfPath.trim().slice(0, 500),
    githubUrl: input.githubUrl.trim().slice(0, 500),
    date: input.date.trim().slice(0, 40),
    published: Boolean(input.published),
    displayOrder: Math.min(999, Math.max(0, Math.round(Number(input.displayOrder) || 0))),
  };

  const ref = doc(db, 'fatec_projects', projectId);
  const path = `fatec_projects/${projectId}`;

  try {
    const existingSnap = isEditingExisting ? await getDoc(ref) : null;
    const isUpdate = Boolean(existingSnap && existingSnap.exists());
    const batch = writeBatch(db);

    if (isUpdate) {
      batch.update(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(ref, {
        id: projectId,
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (!options?.skipAudit) {
      batch.set(
        doc(collection(db, 'audit_logs')),
        buildAuditPayload({
          entityType: 'fatec_project',
          entityId: projectId,
          entityTitle: title,
          action: isUpdate ? 'update' : 'create',
          details: `${category} · ${payload.published ? 'Publicado' : 'Rascunho'}`,
        })
      );
    }

    await batch.commit();
    return projectId;
  } catch (error) {
    handleFirestoreError(error, isEditingExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleFatecProjectPublished(
  projectId: string,
  published: boolean,
  title?: string
): Promise<void> {
  if (!VALID_ID_REGEX.test(projectId)) return;
  const ref = doc(db, 'fatec_projects', projectId);
  const path = `fatec_projects/${projectId}`;
  try {
    const batch = writeBatch(db);
    batch.update(ref, {
      published: Boolean(published),
      updatedAt: serverTimestamp(),
    });
    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'fatec_project',
        entityId: projectId,
        entityTitle: title?.trim() || projectId,
        action: published ? 'publish' : 'unpublish',
        details: published ? 'Projeto Fatec publicado no site' : 'Projeto Fatec movido para rascunho',
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFatecProject(projectId: string, title?: string): Promise<void> {
  if (!VALID_ID_REGEX.test(projectId)) return;
  const ref = doc(db, 'fatec_projects', projectId);
  const path = `fatec_projects/${projectId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(ref);
    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'fatec_project',
        entityId: projectId,
        entityTitle: title?.trim() || projectId,
        action: 'delete',
        details: 'Projeto acadêmico Fatec excluído permanentemente',
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================================
// SOCIAL LINKS CRUD (/social_links)
// ============================================================================

export interface SaveSocialLinkInput {
  id?: string;
  name: string;
  platform: SocialPlatform;
  group: SocialGroup;
  url: string;
  handle: string;
  description: string;
  ctaText: string;
  isPrimary: boolean;
  published: boolean;
  displayOrder: number;
}

export async function saveSocialLink(
  input: SaveSocialLinkInput,
  isEditingExisting = false,
  options?: { skipAudit?: boolean }
): Promise<string> {
  const name = input.name.trim().slice(0, 120);
  if (name.length < 2) throw new Error('Informe o nome da rede ou canal.');

  const linkId = (input.id ? slugifyStudioId(input.id) : slugifyStudioId(name)).slice(0, 80);
  if (!VALID_ID_REGEX.test(linkId)) {
    throw new Error('Identificador da rede social inválido.');
  }

  const url = input.url.trim().slice(0, 500);
  if (url.length < 5 || !/^https?:\/\//i.test(url)) {
    throw new Error('Informe uma URL válida iniciando com http:// ou https://.');
  }

  const handle = input.handle.trim().slice(0, 100);
  if (handle.length < 1) throw new Error('Informe o @handle ou identificador do perfil.');

  const ctaText = (input.ctaText.trim() || 'Acessar Perfil').slice(0, 80);
  const platform = SOCIAL_PLATFORMS.includes(input.platform) ? input.platform : 'Outro';
  const group = SOCIAL_GROUPS.includes(input.group) ? input.group : 'channel';

  const payload = {
    name,
    platform,
    group,
    url,
    handle,
    description: input.description.trim().slice(0, 400),
    ctaText,
    isPrimary: Boolean(input.isPrimary),
    published: Boolean(input.published),
    displayOrder: Math.min(999, Math.max(0, Math.round(Number(input.displayOrder) || 0))),
  };

  const ref = doc(db, 'social_links', linkId);
  const path = `social_links/${linkId}`;

  try {
    const existingSnap = isEditingExisting ? await getDoc(ref) : null;
    const isUpdate = Boolean(existingSnap && existingSnap.exists());
    const batch = writeBatch(db);

    if (isUpdate) {
      batch.update(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(ref, {
        id: linkId,
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (!options?.skipAudit) {
      batch.set(
        doc(collection(db, 'audit_logs')),
        buildAuditPayload({
          entityType: 'social_link',
          entityId: linkId,
          entityTitle: name,
          action: isUpdate ? 'update' : 'create',
          details: `${platform} (${handle}) · ${payload.published ? 'Publicado' : 'Oculto'}`,
        })
      );
    }

    await batch.commit();
    return linkId;
  } catch (error) {
    handleFirestoreError(error, isEditingExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleSocialLinkPublished(
  linkId: string,
  published: boolean,
  name?: string
): Promise<void> {
  if (!VALID_ID_REGEX.test(linkId)) return;
  const ref = doc(db, 'social_links', linkId);
  const path = `social_links/${linkId}`;
  try {
    const batch = writeBatch(db);
    batch.update(ref, {
      published: Boolean(published),
      updatedAt: serverTimestamp(),
    });
    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'social_link',
        entityId: linkId,
        entityTitle: name?.trim() || linkId,
        action: published ? 'publish' : 'unpublish',
        details: published ? 'Rede social publicada no site' : 'Rede social ocultada do site',
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSocialLink(linkId: string, name?: string): Promise<void> {
  if (!VALID_ID_REGEX.test(linkId)) return;
  const ref = doc(db, 'social_links', linkId);
  const path = `social_links/${linkId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(ref);
    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'social_link',
        entityId: linkId,
        entityTitle: name?.trim() || linkId,
        action: 'delete',
        details: 'Rede social removida permanentemente',
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ============================================================================
// WORKS, CHARACTERS & ARTICLES WRITE OPERATIONS
// ============================================================================

export interface SaveStudioWorkInput {
  id?: string;
  title: string;
  japaneseTitle: string;
  category: string;
  tagline: string;
  synopsis: string;
  coverImage: string;
  status: WorkStatus;
  stage: string;
  genres: string[];
  published: boolean;
  displayOrder: number;
}

export async function saveStudioWork(
  input: SaveStudioWorkInput,
  isEditingExisting = false,
  options?: { skipAudit?: boolean }
): Promise<string> {
  const title = input.title.trim().slice(0, 140);
  if (title.length < 2) {
    throw new Error('O título da obra deve ter pelo menos 2 caracteres.');
  }

  const workId = (input.id ? slugifyStudioId(input.id) : slugifyStudioId(title)).slice(0, 80);
  if (!VALID_ID_REGEX.test(workId)) {
    throw new Error('O identificador (slug) da obra deve conter apenas letras, números, hífens ou underline.');
  }

  const category = input.category.trim().slice(0, 80);
  if (category.length < 2) {
    throw new Error('Informe a categoria da obra (mínimo de 2 caracteres).');
  }

  const synopsis = input.synopsis.trim().slice(0, 2500);
  if (synopsis.length < 10) {
    throw new Error('A sinopse da obra deve ter pelo menos 10 caracteres.');
  }

  const payload = {
    title,
    japaneseTitle: input.japaneseTitle.trim().slice(0, 140),
    category,
    tagline: input.tagline.trim().slice(0, 220),
    synopsis,
    coverImage: input.coverImage.trim().slice(0, 500),
    status: WORK_STATUSES.includes(input.status) ? input.status : 'Em Desenvolvimento',
    stage: input.stage.trim().slice(0, 120),
    genres: sanitizeStringArray(input.genres, 8, 40),
    published: Boolean(input.published),
    displayOrder: Math.min(999, Math.max(0, Math.round(Number(input.displayOrder) || 0))),
  };

  const ref = doc(db, 'works', workId);
  const path = `works/${workId}`;

  try {
    const existingSnap = isEditingExisting ? await getDoc(ref) : null;
    const isUpdate = Boolean(existingSnap && existingSnap.exists());
    const batch = writeBatch(db);

    if (isUpdate) {
      batch.update(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(ref, {
        id: workId,
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (!options?.skipAudit) {
      const auditRef = doc(collection(db, 'audit_logs'));
      batch.set(
        auditRef,
        buildAuditPayload({
          entityType: 'work',
          entityId: workId,
          entityTitle: title,
          action: isUpdate ? 'update' : 'create',
          details: `${payload.status} · ${payload.published ? 'Publicada' : 'Rascunho'}`,
        })
      );
    }

    await batch.commit();
    return workId;
  } catch (error) {
    handleFirestoreError(error, isEditingExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleWorkPublished(
  workId: string,
  published: boolean,
  workTitle?: string
): Promise<void> {
  if (!VALID_ID_REGEX.test(workId)) return;
  const path = `works/${workId}`;
  const ref = doc(db, 'works', workId);
  try {
    let resolvedTitle = workTitle?.trim() || '';
    if (!resolvedTitle) {
      const snap = await getDoc(ref);
      resolvedTitle = typeof snap.data()?.title === 'string' ? snap.data()!.title : workId;
    }

    const batch = writeBatch(db);
    batch.update(ref, {
      published: Boolean(published),
      updatedAt: serverTimestamp(),
    });
    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'work',
        entityId: workId,
        entityTitle: resolvedTitle,
        action: published ? 'publish' : 'unpublish',
        details: published ? 'Obra publicada no site' : 'Obra movida para rascunho',
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudioWork(workId: string, workTitle?: string): Promise<void> {
  if (!VALID_ID_REGEX.test(workId)) return;
  const path = `works/${workId}`;
  const ref = doc(db, 'works', workId);
  try {
    let resolvedTitle = workTitle?.trim() || '';
    if (!resolvedTitle) {
      const snap = await getDoc(ref);
      resolvedTitle = typeof snap.data()?.title === 'string' ? snap.data()!.title : workId;
    }

    const batch = writeBatch(db);
    batch.delete(ref);
    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'work',
        entityId: workId,
        entityTitle: resolvedTitle,
        action: 'delete',
        details: 'Obra excluída permanentemente do catálogo',
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface SaveStudioCharacterInput {
  id?: string;
  workId: string;
  name: string;
  japaneseName: string;
  role: string;
  description: string;
  imageUrl: string;
  traits: string[];
  published: boolean;
  displayOrder: number;
}

export async function saveStudioCharacter(
  input: SaveStudioCharacterInput,
  isEditingExisting = false,
  options?: { skipAudit?: boolean }
): Promise<string> {
  const name = input.name.trim().slice(0, 120);
  if (name.length < 2) {
    throw new Error('O nome do personagem deve ter pelo menos 2 caracteres.');
  }

  const characterId = (input.id ? slugifyStudioId(input.id) : slugifyStudioId(name)).slice(0, 80);
  if (!VALID_ID_REGEX.test(characterId)) {
    throw new Error('O identificador (slug) do personagem é inválido.');
  }

  const workId = slugifyStudioId(input.workId || MAIN_PROJECT.id).slice(0, 80);
  if (!VALID_ID_REGEX.test(workId)) {
    throw new Error('Selecione uma obra válida para o personagem.');
  }

  const role = input.role.trim().slice(0, 160);
  if (role.length < 2) {
    throw new Error('Informe o papel narrativo ou título do personagem.');
  }

  const description = input.description.trim().slice(0, 1500);
  if (description.length < 10) {
    throw new Error('A descrição do personagem deve ter pelo menos 10 caracteres.');
  }

  const payload = {
    workId,
    name,
    japaneseName: input.japaneseName.trim().slice(0, 120),
    role,
    description,
    imageUrl: input.imageUrl.trim().slice(0, 500),
    traits: sanitizeStringArray(input.traits, 10, 120),
    published: Boolean(input.published),
    displayOrder: Math.min(999, Math.max(0, Math.round(Number(input.displayOrder) || 0))),
  };

  const ref = doc(db, 'characters', characterId);
  const path = `characters/${characterId}`;

  try {
    const existingSnap = isEditingExisting ? await getDoc(ref) : null;
    const isUpdate = Boolean(existingSnap && existingSnap.exists());
    const batch = writeBatch(db);

    if (isUpdate) {
      batch.update(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(ref, {
        id: characterId,
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (!options?.skipAudit) {
      batch.set(
        doc(collection(db, 'audit_logs')),
        buildAuditPayload({
          entityType: 'character',
          entityId: characterId,
          entityTitle: name,
          action: isUpdate ? 'update' : 'create',
          details: `${role.slice(0, 80)} · ${payload.published ? 'Publicado' : 'Rascunho'}`,
        })
      );
    }

    await batch.commit();
    return characterId;
  } catch (error) {
    handleFirestoreError(error, isEditingExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleCharacterPublished(
  characterId: string,
  published: boolean,
  characterName?: string
): Promise<void> {
  if (!VALID_ID_REGEX.test(characterId)) return;
  const path = `characters/${characterId}`;
  const ref = doc(db, 'characters', characterId);
  try {
    let resolvedName = characterName?.trim() || '';
    if (!resolvedName) {
      const snap = await getDoc(ref);
      resolvedName = typeof snap.data()?.name === 'string' ? snap.data()!.name : characterId;
    }

    const batch = writeBatch(db);
    batch.update(ref, {
      published: Boolean(published),
      updatedAt: serverTimestamp(),
    });
    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'character',
        entityId: characterId,
        entityTitle: resolvedName,
        action: published ? 'publish' : 'unpublish',
        details: published ? 'Personagem publicado no elenco' : 'Personagem movido para rascunho',
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudioCharacter(
  characterId: string,
  characterName?: string
): Promise<void> {
  if (!VALID_ID_REGEX.test(characterId)) return;
  const path = `characters/${characterId}`;
  const ref = doc(db, 'characters', characterId);
  try {
    let resolvedName = characterName?.trim() || '';
    if (!resolvedName) {
      const snap = await getDoc(ref);
      resolvedName = typeof snap.data()?.name === 'string' ? snap.data()!.name : characterId;
    }

    const batch = writeBatch(db);
    batch.delete(ref);
    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'character',
        entityId: characterId,
        entityTitle: resolvedName,
        action: 'delete',
        details: 'Personagem excluído permanentemente do elenco',
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export interface SaveStudioArticleInput {
  id?: string;
  title: string;
  subtitle: string;
  category: ArticleCategory;
  summary: string;
  content: string;
  coverImage: string;
  authorName: string;
  readTimeMinutes: number;
  tags: string[];
  published: boolean;
}

export async function saveStudioArticle(
  input: SaveStudioArticleInput,
  isEditingExisting = false,
  options?: { skipAudit?: boolean }
): Promise<string> {
  const title = input.title.trim().slice(0, 160);
  if (title.length < 3) {
    throw new Error('O título do artigo deve ter pelo menos 3 caracteres.');
  }

  const articleId = (input.id ? slugifyStudioId(input.id) : slugifyStudioId(title)).slice(0, 80);
  if (!VALID_ID_REGEX.test(articleId)) {
    throw new Error('O identificador (slug) do artigo é inválido.');
  }

  const summary = input.summary.trim().slice(0, 500);
  if (summary.length < 10) {
    throw new Error('O resumo do artigo deve ter pelo menos 10 caracteres.');
  }

  const content = input.content.trim().slice(0, 8000);
  if (content.length < 20) {
    throw new Error('O conteúdo completo do artigo deve ter pelo menos 20 caracteres.');
  }

  const authorName = (input.authorName.trim() || 'Josué Rodrigues').slice(0, 80);
  if (authorName.length < 2) {
    throw new Error('Informe o nome do autor (mínimo de 2 caracteres).');
  }

  const payload = {
    title,
    subtitle: input.subtitle.trim().slice(0, 220),
    category: ARTICLE_CATEGORIES.includes(input.category) ? input.category : 'Bastidores',
    summary,
    content,
    coverImage: input.coverImage.trim().slice(0, 500),
    authorName,
    readTimeMinutes: Math.min(120, Math.max(1, Math.round(Number(input.readTimeMinutes) || 3))),
    tags: sanitizeStringArray(input.tags, 8, 40),
    published: Boolean(input.published),
  };

  const ref = doc(db, 'articles', articleId);
  const path = `articles/${articleId}`;

  try {
    const existingSnap = isEditingExisting ? await getDoc(ref) : null;
    const isUpdate = Boolean(existingSnap && existingSnap.exists());
    const batch = writeBatch(db);

    if (isUpdate) {
      batch.update(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(ref, {
        id: articleId,
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (!options?.skipAudit) {
      batch.set(
        doc(collection(db, 'audit_logs')),
        buildAuditPayload({
          entityType: 'article',
          entityId: articleId,
          entityTitle: title,
          action: isUpdate ? 'update' : 'create',
          details: `${payload.category} · ${payload.published ? 'Publicado' : 'Rascunho'}`,
        })
      );
    }

    await batch.commit();
    return articleId;
  } catch (error) {
    handleFirestoreError(error, isEditingExisting ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleArticlePublished(
  articleId: string,
  published: boolean,
  articleTitle?: string
): Promise<void> {
  if (!VALID_ID_REGEX.test(articleId)) return;
  const path = `articles/${articleId}`;
  const ref = doc(db, 'articles', articleId);
  try {
    let resolvedTitle = articleTitle?.trim() || '';
    if (!resolvedTitle) {
      const snap = await getDoc(ref);
      resolvedTitle = typeof snap.data()?.title === 'string' ? snap.data()!.title : articleId;
    }

    const batch = writeBatch(db);
    batch.update(ref, {
      published: Boolean(published),
      updatedAt: serverTimestamp(),
    });
    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'article',
        entityId: articleId,
        entityTitle: resolvedTitle,
        action: published ? 'publish' : 'unpublish',
        details: published ? 'Artigo publicado no site' : 'Artigo movido para rascunho',
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStudioArticle(
  articleId: string,
  articleTitle?: string
): Promise<void> {
  if (!VALID_ID_REGEX.test(articleId)) return;
  const path = `articles/${articleId}`;
  const ref = doc(db, 'articles', articleId);
  try {
    let resolvedTitle = articleTitle?.trim() || '';
    if (!resolvedTitle) {
      const snap = await getDoc(ref);
      resolvedTitle = typeof snap.data()?.title === 'string' ? snap.data()!.title : articleId;
    }

    const batch = writeBatch(db);
    batch.delete(ref);
    batch.set(
      doc(collection(db, 'audit_logs')),
      buildAuditPayload({
        entityType: 'article',
        entityId: articleId,
        entityTitle: resolvedTitle,
        action: 'delete',
        details: 'Artigo excluído permanentemente',
      })
    );
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInitialStudioCatalog(): Promise<{
  worksCreated: number;
  charactersCreated: number;
  articlesCreated: number;
  fatecCreated: number;
  socialsCreated: number;
  settingsCreated: number;
}> {
  let worksCreated = 0;
  let charactersCreated = 0;
  let articlesCreated = 0;
  let fatecCreated = 0;
  let socialsCreated = 0;
  let settingsCreated = 0;

  // 0. Seed Studio Settings (/studio_settings/main)
  try {
    const settingsSnap = await getDoc(doc(db, 'studio_settings', 'main'));
    if (!settingsSnap.exists()) {
      await saveStudioSettings(
        {
          name: DEFAULT_STUDIO_SETTINGS.name,
          tagline: DEFAULT_STUDIO_SETTINGS.tagline,
          heroBannerSubtitle: DEFAULT_STUDIO_SETTINGS.heroBannerSubtitle,
          heroBannerTitle: DEFAULT_STUDIO_SETTINGS.heroBannerTitle,
          heroDescription: DEFAULT_STUDIO_SETTINGS.heroDescription,
          heroCoverImage: DEFAULT_STUDIO_SETTINGS.heroCoverImage,
          aboutTitle: DEFAULT_STUDIO_SETTINGS.aboutTitle,
          aboutText: DEFAULT_STUDIO_SETTINGS.aboutText,
          creator: DEFAULT_STUDIO_SETTINGS.creator,
          creatorImage: DEFAULT_STUDIO_SETTINGS.creatorImage,
          bioLine1: DEFAULT_STUDIO_SETTINGS.bioLine1,
          bioLine2: DEFAULT_STUDIO_SETTINGS.bioLine2,
          area: DEFAULT_STUDIO_SETTINGS.area,
          identity: DEFAULT_STUDIO_SETTINGS.identity,
          footerQuote: DEFAULT_STUDIO_SETTINGS.footerQuote,
          copyright: DEFAULT_STUDIO_SETTINGS.copyright,
          published: true,
        },
        { skipAudit: true }
      );
      settingsCreated = 1;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'studio_settings/main');
  }

  // 1. Seed Main Work + Future Projects
  const worksToSeed: Array<{ id: string; data: SaveStudioWorkInput }> = [
    {
      id: MAIN_PROJECT.id,
      data: {
        id: MAIN_PROJECT.id,
        title: MAIN_PROJECT.title,
        japaneseTitle: MAIN_PROJECT.japaneseTitle || '',
        category: 'HQ Autoral Completa · 23 Páginas',
        tagline: MAIN_PROJECT.tagline,
        synopsis: MAIN_PROJECT.synopsis,
        coverImage: MAIN_PROJECT.coverImage,
        status: 'Obra Principal',
        stage: 'Lançamento Oficial Disponível',
        genres: MAIN_PROJECT.genre,
        published: true,
        displayOrder: 0,
      },
    },
    ...FUTURE_PROJECTS.map((proj, idx) => ({
      id: proj.id,
      data: {
        id: proj.id,
        title: proj.title,
        japaneseTitle: proj.japaneseTitle,
        category: proj.category,
        tagline: proj.stage,
        synopsis: proj.description,
        coverImage: '/assets/manga/page_21.webp',
        status: 'Em Desenvolvimento' as WorkStatus,
        stage: proj.stage,
        genres: ['Dark Fantasy', 'Ação', 'Drama'],
        published: true,
        displayOrder: idx + 1,
      },
    })),
  ];

  for (const item of worksToSeed) {
    const ref = doc(db, 'works', item.id);
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await saveStudioWork(item.data, false, { skipAudit: true });
        worksCreated += 1;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `works/${item.id}`);
    }
  }

  // 2. Seed Main Characters
  for (let i = 0; i < MAIN_PROJECT.characters.length; i++) {
    const ch = MAIN_PROJECT.characters[i];
    const ref = doc(db, 'characters', ch.id);
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await saveStudioCharacter(
          {
            id: ch.id,
            workId: MAIN_PROJECT.id,
            name: ch.name,
            japaneseName: ch.japaneseName || '',
            role: ch.role,
            description: ch.description,
            imageUrl: ch.imageUrl,
            traits: ch.traits,
            published: true,
            displayOrder: i,
          },
          false,
          { skipAudit: true }
        );
        charactersCreated += 1;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `characters/${ch.id}`);
    }
  }

  // 3. Seed Starter Studio Articles
  const starterArticles: SaveStudioArticleInput[] = [
    {
      id: 'bastidores-ultima-lamina',
      title: 'Bastidores de A Última Lâmina — Sombras do Sangue',
      subtitle: 'Da concepção de Yuuto e Stella até a publicação da edição completa de 23 páginas',
      category: 'Bastidores',
      summary:
        'Conheça como nasceu a primeira HQ autoral da Tomoshi Works, combinando narrativa dramática de fantasia sombria, design de personagens e trilha sonora original.',
      content: `${CREATIVE_STEPS[0].description}\n\n${CREATIVE_STEPS[3].description}\n\n${CREATIVE_STEPS[4].description}`,
      coverImage: '/assets/manga/page_09.webp',
      authorName: 'Josué Rodrigues (Tomoshi Works)',
      readTimeMinutes: 4,
      tags: ['Bastidores', 'A Última Lâmina', 'HQ Independente'],
      published: true,
    },
    {
      id: 'mitologia-dark-sword',
      title: 'Mitologia da Dark Sword e a Guerra do Dragão Primordial',
      subtitle: 'As regras místicas e o preço vital por trás da lâmina amaldiçoada',
      category: 'Lore & Universo',
      summary:
        'Um mergulho na mitologia milenar que sustenta o universo da saga: a forja nas chamas azuis e o juramento de Yuuto e Stella rumo ao norte de Britânia.',
      content: `${CREATIVE_STEPS[2].description}\n\nFundamentos do universo:\n• ${CREATIVE_STEPS[2].details.join('\n• ')}\n\n${CREATIVE_STEPS[1].description}`,
      coverImage: '/assets/manga/page_11.webp',
      authorName: 'Josué Rodrigues (Tomoshi Works)',
      readTimeMinutes: 5,
      tags: ['Lore', 'Dark Sword', 'Fantasia Sombria'],
      published: true,
    },
  ];

  for (const article of starterArticles) {
    const ref = doc(db, 'articles', article.id!);
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await saveStudioArticle(article, false, { skipAudit: true });
        articlesCreated += 1;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `articles/${article.id}`);
    }
  }

  // 4. Seed Fatec Jahu Projects
  for (let i = 0; i < FATEC_PROJECTS.length; i++) {
    const p = FATEC_PROJECTS[i];
    const safeId = slugifyStudioId(p.id);
    const ref = doc(db, 'fatec_projects', safeId);
    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await saveFatecProject(
          {
            id: safeId,
            title: p.title,
            subtitle: p.subtitle,
            category: p.category,
            subject: p.subject,
            professor: p.professor || '',
            course: p.course,
            institution: p.institution,
            author: p.author,
            description: p.description,
            highlights: p.highlights,
            technologies: p.technologies,
            codeSnippet: p.codeSnippet || '',
            codeLanguage: p.codeLanguage || '',
            diagramImage: p.diagramImage || '',
            galleryImages: p.galleryImages || [],
            pdfPath: p.pdfPath || '',
            githubUrl: p.githubUrl || '',
            date: p.date || '',
            published: true,
            displayOrder: i,
          },
          false,
          { skipAudit: true }
        );
        fatecCreated += 1;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `fatec_projects/${safeId}`);
    }
  }

  // 5. Seed Social Channels
  for (let i = 0; i < SOCIAL_CHANNELS.length; i++) {
    const ch = SOCIAL_CHANNELS[i];
    const safeId = slugifyStudioId(`${ch.platform}-${ch.handle}`);
    const ref = doc(db, 'social_links', safeId);
    let group: SocialGroup = 'channel';
    if (ch.handle.includes('tomoshi_works')) group = 'professional';
    else if (ch.handle.includes('atlas_sonata')) group = 'editorial';

    try {
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        await saveSocialLink(
          {
            id: safeId,
            name: ch.name,
            platform: ch.platform,
            group,
            url: ch.url,
            handle: ch.handle,
            description: ch.description,
            ctaText: ch.ctaText,
            isPrimary: Boolean(ch.isPrimary),
            published: true,
            displayOrder: i,
          },
          false,
          { skipAudit: true }
        );
        socialsCreated += 1;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `social_links/${safeId}`);
    }
  }

  // Record concise seed audit entries
  try {
    const seedEntries: Array<{
      count: number;
      entityType: AuditEntityType;
      entityId: string;
      entityTitle: string;
      details: string;
    }> = [
      {
        count: settingsCreated,
        entityType: 'settings',
        entityId: 'catalog-seed-settings',
        entityTitle: 'Informações do Estúdio',
        details: 'Configurações institucionais iniciais sincronizadas',
      },
      {
        count: worksCreated,
        entityType: 'work',
        entityId: 'catalog-seed-works',
        entityTitle: 'Catálogo Base de Obras',
        details: `${worksCreated} obra(s) importada(s) na sincronização inicial`,
      },
      {
        count: charactersCreated,
        entityType: 'character',
        entityId: 'catalog-seed-characters',
        entityTitle: 'Elenco Base de Personagens',
        details: `${charactersCreated} personagem(ns) importado(s) na sincronização inicial`,
      },
      {
        count: articlesCreated,
        entityType: 'article',
        entityId: 'catalog-seed-articles',
        entityTitle: 'Artigos Iniciais do Estúdio',
        details: `${articlesCreated} artigo(s) importado(s) na sincronização inicial`,
      },
      {
        count: fatecCreated,
        entityType: 'fatec_project',
        entityId: 'catalog-seed-fatec',
        entityTitle: 'Projetos Acadêmicos Fatec Jahu',
        details: `${fatecCreated} projeto(s) importado(s) na sincronização inicial`,
      },
      {
        count: socialsCreated,
        entityType: 'social_link',
        entityId: 'catalog-seed-socials',
        entityTitle: 'Redes Sociais Oficiais',
        details: `${socialsCreated} perfil(is) importado(s) na sincronização inicial`,
      },
    ];

    const pending = seedEntries.filter((entry) => entry.count > 0);
    if (pending.length > 0) {
      const batch = writeBatch(db);
      for (const entry of pending) {
        batch.set(
          doc(collection(db, 'audit_logs')),
          buildAuditPayload({
            entityType: entry.entityType,
            entityId: entry.entityId,
            entityTitle: entry.entityTitle,
            action: 'seed',
            details: entry.details,
          })
        );
      }
      await batch.commit();
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'audit_logs');
  }

  return {
    worksCreated,
    charactersCreated,
    articlesCreated,
    fatecCreated,
    socialsCreated,
    settingsCreated,
  };
}
