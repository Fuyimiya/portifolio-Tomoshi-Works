import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  BookOpen,
  Users,
  FileText,
  Mail,
  MessageSquare,
  Star,
  Plus,
  Pencil,
  Trash2,
  Search,
  LogIn,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  ArrowLeft,
  Check,
  Copy,
  Eye,
  EyeOff,
  Save,
  X,
  UploadCloud,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Image as ImageIcon,
  History,
  Settings,
  GraduationCap,
  Share2,
  KeyRound,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { useAccessibility } from '../contexts/AccessibilityContext';
import {
  FirestoreConnectionState,
  firebaseConfigStatus,
  formatFirestoreError,
  getFirestoreConnectionState,
  isEmbeddedIframe,
  subscribeFirestoreConnectionState,
  testConnection,
} from '../firebase';
import { MAIN_PROJECT } from '../data/studioData';
import { FatecSubject } from '../types';
import {
  WORK_STATUSES,
  ARTICLE_CATEGORIES,
  FATEC_SUBJECT_LIST,
  SOCIAL_PLATFORMS,
  SOCIAL_GROUPS,
  DEFAULT_STUDIO_SETTINGS,
  WorkStatus,
  ArticleCategory,
  ProposalStatus,
  SocialPlatform,
  SocialGroup,
  AdminRole,
  StudioAdminRecord,
  StudioSettingsRecord,
  FatecProjectDbRecord,
  SocialLinkRecord,
  StudioWorkRecord,
  StudioCharacterRecord,
  StudioArticleRecord,
  StudioProposalRecord,
  NewsletterSubscriberRecord,
  WorkCommentRecord,
  AuditLogRecord,
  AuditEntityType,
  AuditActionType,
  subscribeAdminWorks,
  subscribeAdminCharacters,
  subscribeAdminArticles,
  subscribeAdminStudioSettings,
  subscribeAdminFatecProjects,
  subscribeAdminSocialLinks,
  subscribeAdminUsers,
  subscribeAdminProposals,
  subscribeAdminSubscribers,
  subscribeAdminComments,
  subscribeAdminAuditLogs,
  saveStudioWork,
  toggleWorkPublished,
  deleteStudioWork,
  saveStudioCharacter,
  toggleCharacterPublished,
  deleteStudioCharacter,
  saveStudioArticle,
  toggleArticlePublished,
  deleteStudioArticle,
  saveStudioSettings,
  saveFatecProject,
  toggleFatecProjectPublished,
  deleteFatecProject,
  saveSocialLink,
  toggleSocialLinkPublished,
  deleteSocialLink,
  saveStudioAdmin,
  toggleStudioAdminActive,
  deleteStudioAdmin,
  updateProposalStatus,
  deleteProposal,
  deleteSubscriber,
  deleteWorkComment,
  seedInitialStudioCatalog,
  slugifyStudioId,
} from '../services/studioDatabase';

interface StudioAdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

type DashboardSection =
  | 'overview'
  | 'settings'
  | 'works'
  | 'characters'
  | 'articles'
  | 'fatec'
  | 'socials'
  | 'admins'
  | 'audit'
  | 'proposals'
  | 'subscribers'
  | 'comments';

type PublishFilter = 'all' | 'published' | 'draft';

type PreviewPayload =
  | {
      kind: 'work';
      title: string;
      japaneseTitle: string;
      category: string;
      status: string;
      stage: string;
      tagline: string;
      synopsis: string;
      coverImage: string;
      genres: string[];
      published: boolean;
    }
  | {
      kind: 'character';
      name: string;
      japaneseName: string;
      role: string;
      description: string;
      imageUrl: string;
      traits: string[];
      published: boolean;
    }
  | {
      kind: 'article';
      title: string;
      subtitle: string;
      category: string;
      summary: string;
      content: string;
      coverImage: string;
      authorName: string;
      readTimeMinutes: number;
      tags: string[];
      published: boolean;
    }
  | {
      kind: 'settings';
      data: Omit<StudioSettingsRecord, 'id' | 'updatedAt'>;
    }
  | {
      kind: 'fatec';
      title: string;
      subtitle: string;
      category: string;
      subject: string;
      professor: string;
      author: string;
      institution: string;
      description: string;
      diagramImage: string;
      technologies: string[];
      highlights: string[];
      githubUrl: string;
      pdfPath: string;
      date: string;
      published: boolean;
    }
  | {
      kind: 'social';
      name: string;
      platform: SocialPlatform;
      group: SocialGroup;
      url: string;
      handle: string;
      description: string;
      ctaText: string;
      published: boolean;
    };

const SECTION_LABELS: Record<DashboardSection, string> = {
  overview: 'Visão Geral',
  settings: 'Info & Textos do Estúdio',
  works: 'Obras, Mangás & Capas',
  characters: 'Personagens',
  articles: 'Artigos & Textos',
  fatec: 'Projetos Fatec Jaú',
  socials: 'Redes Sociais',
  admins: 'Administradores (RBAC)',
  audit: 'Histórico de Alterações',
  proposals: 'Propostas Recebidas',
  subscribers: 'Inscritos (Newsletter)',
  comments: 'Moderação de Comentários',
};

const AUDIT_ENTITY_LABELS: Record<AuditEntityType, string> = {
  work: 'Obra',
  character: 'Personagem',
  article: 'Artigo',
  settings: 'Info Estúdio',
  fatec_project: 'Projeto Fatec',
  social_link: 'Rede Social',
  admin: 'Admin',
};

const AUDIT_ACTION_META: Record<AuditActionType, { label: string; className: string }> = {
  create: { label: 'Criou', className: 'text-emerald-400' },
  update: { label: 'Editou', className: 'text-sky-400' },
  publish: { label: 'Publicou', className: 'text-emerald-300' },
  unpublish: { label: 'Ocultou', className: 'text-amber-400' },
  delete: { label: 'Excluiu', className: 'text-red-400' },
  seed: { label: 'Importou', className: 'text-purple-300' },
};

const SOCIAL_GROUP_LABELS: Record<SocialGroup, string> = {
  professional: 'Perfil Profissional do Autor',
  channel: 'Perfis Oficiais do Canal',
  editorial: 'Design Gráfico & Editorial',
  partner: 'Parceiro Oficial',
};

const QUICK_IMAGE_PRESETS = [
  { label: 'Capa A Última Lâmina', url: '/assets/manga/page_01.webp' },
  { label: 'Arte Panorâmica HQ', url: '/assets/manga/page_09.webp' },
  { label: 'Forja da Dark Sword', url: '/assets/manga/page_11.webp' },
  { label: 'Lâmina Sob o Luar', url: '/assets/manga/page_21.webp' },
  { label: 'Yuuto (Personagem)', url: '/assets/manga/char_yutto_sombras.webp' },
  { label: 'Stella (Personagem)', url: '/assets/manga/char_stella_sombras.webp' },
  { label: 'Cavaleiro das Sombras', url: '/assets/manga/char_dark_knight.webp' },
  { label: 'Ferreiro Ancestral', url: '/assets/manga/char_ferreiro.webp' },
  { label: 'Foto Criador (Josué)', url: '/assets/aistudio/foto_de_perfil_7a626215.jpeg' },
];

export const StudioAdminDashboard: React.FC<StudioAdminDashboardProps> = ({
  isOpen,
  onClose,
}) => {
  const {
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
    loginWithGoogle,
    logout,
  } = useAccessibility();

  const [section, setSection] = useState<DashboardSection>('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [publishFilter, setPublishFilter] = useState<PublishFilter>('all');
  const [auditEntityFilter, setAuditEntityFilter] = useState<'all' | AuditEntityType>('all');

  // Firestore real-time state
  const [works, setWorks] = useState<StudioWorkRecord[]>([]);
  const [characters, setCharacters] = useState<StudioCharacterRecord[]>([]);
  const [articles, setArticles] = useState<StudioArticleRecord[]>([]);
  const [fatecProjects, setFatecProjects] = useState<FatecProjectDbRecord[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLinkRecord[]>([]);
  const [admins, setAdmins] = useState<StudioAdminRecord[]>([]);
  const [proposals, setProposals] = useState<StudioProposalRecord[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberRecord[]>([]);
  const [comments, setComments] = useState<WorkCommentRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);

  // Feedback & Seed states
  const [globalError, setGlobalError] = useState<string | null>(null);
  const [globalSuccess, setGlobalSuccess] = useState<string | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [copiedEmails, setCopiedEmails] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);

  // Preview Modal state
  const [previewItem, setPreviewItem] = useState<PreviewPayload | null>(null);

  // Studio Settings Form state
  const [settingsForm, setSettingsForm] = useState<Omit<StudioSettingsRecord, 'id' | 'updatedAt'>>({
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
    published: DEFAULT_STUDIO_SETTINGS.published,
  });

  // Form Modal / Drawer State for Works
  const [editingWorkId, setEditingWorkId] = useState<string | null>(null);
  const [isWorkFormOpen, setIsWorkFormOpen] = useState(false);
  const [workForm, setWorkForm] = useState({
    id: '',
    title: '',
    japaneseTitle: '',
    category: 'HQ / Mangá',
    tagline: '',
    synopsis: '',
    coverImage: '/assets/manga/page_01.webp',
    status: 'Em Desenvolvimento' as WorkStatus,
    stage: '',
    genresText: 'Dark Fantasy, Ação',
    displayOrder: 0,
    published: true,
  });

  // Form Drawer State for Characters
  const [editingCharacterId, setEditingCharacterId] = useState<string | null>(null);
  const [isCharacterFormOpen, setIsCharacterFormOpen] = useState(false);
  const [characterForm, setCharacterForm] = useState({
    id: '',
    workId: MAIN_PROJECT.id,
    name: '',
    japaneseName: '',
    role: '',
    description: '',
    imageUrl: '/assets/manga/char_yutto_sombras.webp',
    traitsText: '',
    displayOrder: 0,
    published: true,
  });

  // Form Drawer State for Articles
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [isArticleFormOpen, setIsArticleFormOpen] = useState(false);
  const [articleForm, setArticleForm] = useState({
    id: '',
    title: '',
    subtitle: '',
    category: 'Bastidores' as ArticleCategory,
    summary: '',
    content: '',
    coverImage: '/assets/manga/page_09.webp',
    authorName: 'Josué Rodrigues (Tomoshi Works)',
    readTimeMinutes: 4,
    tagsText: 'Bastidores, Tomoshi Works',
    published: true,
  });

  // Form Drawer State for Fatec Projects
  const [editingFatecId, setEditingFatecId] = useState<string | null>(null);
  const [isFatecFormOpen, setIsFatecFormOpen] = useState(false);
  const [fatecForm, setFatecForm] = useState({
    id: '',
    title: '',
    subtitle: '',
    category: FATEC_SUBJECT_LIST[0] as FatecSubject,
    subject: String(FATEC_SUBJECT_LIST[0]),
    professor: '',
    course: 'Sistemas para Internet',
    institution: 'Fatec Jahu',
    author: 'Josué Rodrigues dos Santos',
    description: '',
    highlightsText: '',
    technologiesText: '',
    codeSnippet: '',
    codeLanguage: 'sql',
    diagramImage: '',
    galleryImagesText: '',
    pdfPath: '',
    githubUrl: '',
    date: '2025',
    displayOrder: 0,
    published: true,
  });

  // Form Drawer State for Social Links
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null);
  const [isSocialFormOpen, setIsSocialFormOpen] = useState(false);
  const [socialForm, setSocialForm] = useState({
    id: '',
    name: '',
    platform: 'Instagram' as SocialPlatform,
    group: 'channel' as SocialGroup,
    url: 'https://',
    handle: '@',
    description: '',
    ctaText: 'Abrir Perfil',
    isPrimary: false,
    displayOrder: 0,
    published: true,
  });

  // Form Drawer State for Admins
  const [editingAdminUid, setEditingAdminUid] = useState<string | null>(null);
  const [isAdminFormOpen, setIsAdminFormOpen] = useState(false);
  const [adminForm, setAdminForm] = useState({
    uid: '',
    email: '',
    displayName: '',
    role: 'admin' as AdminRole,
    active: true,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [connectionState, setConnectionState] = useState<FirestoreConnectionState>(() =>
    getFirestoreConnectionState()
  );
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const autoBootstrapAttemptedUidRef = useRef<string | null>(null);

  const isVerifiedAdmin = Boolean(user && isAdmin && adminCheckStatus === 'authorized');

  useEffect(() => {
    if (!isOpen) return;
    return subscribeFirestoreConnectionState(setConnectionState);
  }, [isOpen]);

  // If the owner already had an active Firebase Auth session before opening the dashboard,
  // automatically run the authoritative bootstrap check once for this UID.
  useEffect(() => {
    if (!user) {
      autoBootstrapAttemptedUidRef.current = null;
      return;
    }
    if (!isOpen || !authReady || authLoading || isVerifiedAdmin) return;
    if (adminCheckStatus === 'unauthorized' && autoBootstrapAttemptedUidRef.current !== user.uid) {
      autoBootstrapAttemptedUidRef.current = user.uid;
      void refreshAdminAccess(true);
    }
  }, [isOpen, authReady, authLoading, user, isVerifiedAdmin, adminCheckStatus, refreshAdminAccess]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (previewItem) setPreviewItem(null);
        else if (isWorkFormOpen) setIsWorkFormOpen(false);
        else if (isCharacterFormOpen) setIsCharacterFormOpen(false);
        else if (isArticleFormOpen) setIsArticleFormOpen(false);
        else if (isFatecFormOpen) setIsFatecFormOpen(false);
        else if (isSocialFormOpen) setIsSocialFormOpen(false);
        else if (isAdminFormOpen) setIsAdminFormOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [
    isOpen,
    previewItem,
    isWorkFormOpen,
    isCharacterFormOpen,
    isArticleFormOpen,
    isFatecFormOpen,
    isSocialFormOpen,
    isAdminFormOpen,
    onClose,
  ]);

  useEffect(() => {
    if (!isOpen || !isVerifiedAdmin) return;

    const handleErr = (err: Error) => {
      setGlobalError(
        formatFirestoreError(err, 'Erro de permissão ou conexão ao sincronizar dados com o Firestore.')
      );
    };

    const unsubWorks = subscribeAdminWorks(setWorks, handleErr);
    const unsubChars = subscribeAdminCharacters(setCharacters, handleErr);
    const unsubArticles = subscribeAdminArticles(setArticles, handleErr);
    const unsubSettings = subscribeAdminStudioSettings((data) => {
      if (data) {
        setSettingsForm({
          name: data.name,
          tagline: data.tagline,
          heroBannerSubtitle: data.heroBannerSubtitle,
          heroBannerTitle: data.heroBannerTitle,
          heroDescription: data.heroDescription,
          heroCoverImage: data.heroCoverImage,
          aboutTitle: data.aboutTitle,
          aboutText: data.aboutText,
          creator: data.creator,
          creatorImage: data.creatorImage,
          bioLine1: data.bioLine1,
          bioLine2: data.bioLine2,
          area: data.area,
          identity: data.identity,
          footerQuote: data.footerQuote,
          copyright: data.copyright,
          published: data.published,
        });
      }
    }, handleErr);
    const unsubFatec = subscribeAdminFatecProjects(setFatecProjects, handleErr);
    const unsubSocials = subscribeAdminSocialLinks(setSocialLinks, handleErr);
    const unsubAdmins = subscribeAdminUsers(setAdmins, handleErr);
    const unsubProposals = subscribeAdminProposals(setProposals, handleErr);
    const unsubSubscribers = subscribeAdminSubscribers(setSubscribers, handleErr);
    const unsubComments = subscribeAdminComments(setComments, handleErr);
    const unsubAuditLogs = subscribeAdminAuditLogs(setAuditLogs, handleErr);

    return () => {
      unsubWorks();
      unsubChars();
      unsubArticles();
      unsubSettings();
      unsubFatec();
      unsubSocials();
      unsubAdmins();
      unsubProposals();
      unsubSubscribers();
      unsubComments();
      unsubAuditLogs();
    };
  }, [isOpen, isVerifiedAdmin]);

  const showToast = (msg: string) => {
    setGlobalError(null);
    setGlobalSuccess(msg);
    setTimeout(() => setGlobalSuccess(null), 5000);
  };

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filteredWorks = useMemo(() => {
    return works.filter((w) => {
      if (publishFilter === 'published' && !w.published) return false;
      if (publishFilter === 'draft' && w.published) return false;
      if (!normalizedSearch) return true;
      return (
        w.title.toLowerCase().includes(normalizedSearch) ||
        w.category.toLowerCase().includes(normalizedSearch) ||
        w.id.toLowerCase().includes(normalizedSearch) ||
        w.genres.some((g) => g.toLowerCase().includes(normalizedSearch))
      );
    });
  }, [works, publishFilter, normalizedSearch]);

  const filteredCharacters = useMemo(() => {
    return characters.filter((c) => {
      if (publishFilter === 'published' && !c.published) return false;
      if (publishFilter === 'draft' && c.published) return false;
      if (!normalizedSearch) return true;
      return (
        c.name.toLowerCase().includes(normalizedSearch) ||
        c.role.toLowerCase().includes(normalizedSearch) ||
        c.id.toLowerCase().includes(normalizedSearch)
      );
    });
  }, [characters, publishFilter, normalizedSearch]);

  const filteredArticles = useMemo(() => {
    return articles.filter((a) => {
      if (publishFilter === 'published' && !a.published) return false;
      if (publishFilter === 'draft' && a.published) return false;
      if (!normalizedSearch) return true;
      return (
        a.title.toLowerCase().includes(normalizedSearch) ||
        a.category.toLowerCase().includes(normalizedSearch) ||
        a.tags.some((t) => t.toLowerCase().includes(normalizedSearch))
      );
    });
  }, [articles, publishFilter, normalizedSearch]);

  const filteredFatec = useMemo(() => {
    return fatecProjects.filter((p) => {
      if (publishFilter === 'published' && !p.published) return false;
      if (publishFilter === 'draft' && p.published) return false;
      if (!normalizedSearch) return true;
      return (
        p.title.toLowerCase().includes(normalizedSearch) ||
        p.subject.toLowerCase().includes(normalizedSearch) ||
        p.category.toLowerCase().includes(normalizedSearch) ||
        p.technologies.some((t) => t.toLowerCase().includes(normalizedSearch))
      );
    });
  }, [fatecProjects, publishFilter, normalizedSearch]);

  const filteredSocials = useMemo(() => {
    return socialLinks.filter((s) => {
      if (publishFilter === 'published' && !s.published) return false;
      if (publishFilter === 'draft' && s.published) return false;
      if (!normalizedSearch) return true;
      return (
        s.name.toLowerCase().includes(normalizedSearch) ||
        s.handle.toLowerCase().includes(normalizedSearch) ||
        s.platform.toLowerCase().includes(normalizedSearch)
      );
    });
  }, [socialLinks, publishFilter, normalizedSearch]);

  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter((log) => {
      if (auditEntityFilter !== 'all' && log.entityType !== auditEntityFilter) return false;
      if (!normalizedSearch) return true;
      return (
        log.entityTitle.toLowerCase().includes(normalizedSearch) ||
        log.entityId.toLowerCase().includes(normalizedSearch) ||
        log.actorName.toLowerCase().includes(normalizedSearch) ||
        log.actorEmail.toLowerCase().includes(normalizedSearch) ||
        log.details.toLowerCase().includes(normalizedSearch)
      );
    });
  }, [auditLogs, auditEntityFilter, normalizedSearch]);

  if (!isOpen) return null;

  const formatDate = (d: Date | null) => {
    if (!d) return 'Recente';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  };

  const handleCopyUid = (uid: string) => {
    navigator.clipboard.writeText(uid);
    setCopiedUid(true);
    setTimeout(() => setCopiedUid(false), 2500);
  };

  const handleSeedCatalog = async () => {
    if (isSeeding) return;
    setIsSeeding(true);
    setGlobalError(null);
    try {
      const res = await seedInitialStudioCatalog();
      const total =
        res.settingsCreated +
        res.worksCreated +
        res.charactersCreated +
        res.articlesCreated +
        res.fatecCreated +
        res.socialsCreated;
      if (total === 0) {
        showToast('Todos os módulos iniciais do estúdio já estão sincronizados no Firestore.');
      } else {
        showToast(
          `Catálogo sincronizado: ${res.worksCreated} obra(s), ${res.charactersCreated} personagem(ns), ${res.articlesCreated} artigo(s), ${res.fatecCreated} Fatec e ${res.socialsCreated} rede(s).`
        );
      }
    } catch (err) {
      setGlobalError(formatFirestoreError(err, 'Não foi possível importar o catálogo inicial.'));
    } finally {
      setIsSeeding(false);
    }
  };

  // --- STUDIO SETTINGS HANDLER ---
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError(null);
    setIsSaving(true);
    try {
      await saveStudioSettings(settingsForm);
      showToast(
        settingsForm.published
          ? 'Informações da TOMOSHI WORKS salvas e publicadas no site.'
          : 'Informações da TOMOSHI WORKS salvas como rascunho.'
      );
    } catch (err) {
      setFormError(formatFirestoreError(err, 'Erro ao salvar as configurações do estúdio.'));
    } finally {
      setIsSaving(false);
    }
  };

  // --- WORK CRUD HANDLERS ---
  const openNewWorkForm = () => {
    setEditingWorkId(null);
    setFormError(null);
    setWorkForm({
      id: '',
      title: '',
      japaneseTitle: '',
      category: 'HQ / Mangá',
      tagline: '',
      synopsis: '',
      coverImage: '/assets/manga/page_01.webp',
      status: 'Em Desenvolvimento',
      stage: '',
      genresText: 'Dark Fantasy, Ação',
      displayOrder: works.length + 1,
      published: true,
    });
    setSection('works');
    setIsWorkFormOpen(true);
  };

  const openEditWorkForm = (work: StudioWorkRecord) => {
    setEditingWorkId(work.id);
    setFormError(null);
    setWorkForm({
      id: work.id,
      title: work.title,
      japaneseTitle: work.japaneseTitle,
      category: work.category,
      tagline: work.tagline,
      synopsis: work.synopsis,
      coverImage: work.coverImage,
      status: work.status,
      stage: work.stage,
      genresText: work.genres.join(', '),
      displayOrder: work.displayOrder,
      published: work.published,
    });
    setIsWorkFormOpen(true);
  };

  const handleSaveWork = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError(null);
    setIsSaving(true);
    try {
      const savedId = await saveStudioWork(
        {
          id: editingWorkId || workForm.id || slugifyStudioId(workForm.title),
          title: workForm.title,
          japaneseTitle: workForm.japaneseTitle,
          category: workForm.category,
          tagline: workForm.tagline,
          synopsis: workForm.synopsis,
          coverImage: workForm.coverImage,
          status: workForm.status,
          stage: workForm.stage,
          genres: workForm.genresText.split(','),
          displayOrder: Number(workForm.displayOrder) || 0,
          published: workForm.published,
        },
        Boolean(editingWorkId)
      );
      setIsWorkFormOpen(false);
      showToast(
        editingWorkId
          ? `Obra "${workForm.title}" atualizada no Firestore.`
          : `Obra "${savedId}" criada no Firestore.`
      );
    } catch (err) {
      setFormError(
        formatFirestoreError(err, 'Erro ao salvar a obra. Verifique os campos e sua permissão.')
      );
    } finally {
      setIsSaving(false);
    }
  };

  // --- CHARACTER CRUD HANDLERS ---
  const openNewCharacterForm = () => {
    setEditingCharacterId(null);
    setFormError(null);
    setCharacterForm({
      id: '',
      workId: works[0]?.id || MAIN_PROJECT.id,
      name: '',
      japaneseName: '',
      role: '',
      description: '',
      imageUrl: '/assets/manga/char_yutto_sombras.webp',
      traitsText: '',
      displayOrder: characters.length + 1,
      published: true,
    });
    setSection('characters');
    setIsCharacterFormOpen(true);
  };

  const openEditCharacterForm = (char: StudioCharacterRecord) => {
    setEditingCharacterId(char.id);
    setFormError(null);
    setCharacterForm({
      id: char.id,
      workId: char.workId,
      name: char.name,
      japaneseName: char.japaneseName,
      role: char.role,
      description: char.description,
      imageUrl: char.imageUrl,
      traitsText: char.traits.join(', '),
      displayOrder: char.displayOrder,
      published: char.published,
    });
    setIsCharacterFormOpen(true);
  };

  const handleSaveCharacter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError(null);
    setIsSaving(true);
    try {
      const savedId = await saveStudioCharacter(
        {
          id: editingCharacterId || characterForm.id || slugifyStudioId(characterForm.name),
          workId: characterForm.workId,
          name: characterForm.name,
          japaneseName: characterForm.japaneseName,
          role: characterForm.role,
          description: characterForm.description,
          imageUrl: characterForm.imageUrl,
          traits: characterForm.traitsText.split(','),
          displayOrder: Number(characterForm.displayOrder) || 0,
          published: characterForm.published,
        },
        Boolean(editingCharacterId)
      );
      setIsCharacterFormOpen(false);
      showToast(
        editingCharacterId
          ? `Personagem "${characterForm.name}" atualizado no Firestore.`
          : `Personagem "${savedId}" adicionado ao elenco.`
      );
    } catch (err) {
      setFormError(formatFirestoreError(err, 'Erro ao salvar personagem. Verifique os campos.'));
    } finally {
      setIsSaving(false);
    }
  };

  // --- ARTICLE CRUD HANDLERS ---
  const openNewArticleForm = () => {
    setEditingArticleId(null);
    setFormError(null);
    setArticleForm({
      id: '',
      title: '',
      subtitle: '',
      category: 'Bastidores',
      summary: '',
      content: '',
      coverImage: '/assets/manga/page_09.webp',
      authorName: 'Josué Rodrigues (Tomoshi Works)',
      readTimeMinutes: 4,
      tagsText: 'Bastidores, Tomoshi Works',
      published: true,
    });
    setSection('articles');
    setIsArticleFormOpen(true);
  };

  const openEditArticleForm = (art: StudioArticleRecord) => {
    setEditingArticleId(art.id);
    setFormError(null);
    setArticleForm({
      id: art.id,
      title: art.title,
      subtitle: art.subtitle,
      category: art.category,
      summary: art.summary,
      content: art.content,
      coverImage: art.coverImage,
      authorName: art.authorName,
      readTimeMinutes: art.readTimeMinutes,
      tagsText: art.tags.join(', '),
      published: art.published,
    });
    setIsArticleFormOpen(true);
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError(null);
    setIsSaving(true);
    try {
      const savedId = await saveStudioArticle(
        {
          id: editingArticleId || articleForm.id || slugifyStudioId(articleForm.title),
          title: articleForm.title,
          subtitle: articleForm.subtitle,
          category: articleForm.category,
          summary: articleForm.summary,
          content: articleForm.content,
          coverImage: articleForm.coverImage,
          authorName: articleForm.authorName,
          readTimeMinutes: Number(articleForm.readTimeMinutes) || 3,
          tags: articleForm.tagsText.split(','),
          published: articleForm.published,
        },
        Boolean(editingArticleId)
      );
      setIsArticleFormOpen(false);
      showToast(
        editingArticleId
          ? `Artigo "${articleForm.title}" atualizado no Firestore.`
          : `Artigo "${savedId}" publicado no Firestore.`
      );
    } catch (err) {
      setFormError(formatFirestoreError(err, 'Erro ao salvar artigo. Verifique os campos.'));
    } finally {
      setIsSaving(false);
    }
  };

  // --- FATEC PROJECT CRUD HANDLERS ---
  const openNewFatecForm = () => {
    setEditingFatecId(null);
    setFormError(null);
    setFatecForm({
      id: '',
      title: '',
      subtitle: '',
      category: FATEC_SUBJECT_LIST[0],
      subject: String(FATEC_SUBJECT_LIST[0]),
      professor: '',
      course: 'Sistemas para Internet',
      institution: 'Fatec Jahu',
      author: 'Josué Rodrigues dos Santos',
      description: '',
      highlightsText: 'Desenvolvimento completo e documentação acadêmica',
      technologiesText: 'React, TypeScript',
      codeSnippet: '',
      codeLanguage: 'sql',
      diagramImage: '',
      galleryImagesText: '',
      pdfPath: '',
      githubUrl: 'https://github.com/Fuyimiya',
      date: String(new Date().getFullYear()),
      displayOrder: fatecProjects.length + 1,
      published: true,
    });
    setSection('fatec');
    setIsFatecFormOpen(true);
  };

  const openEditFatecForm = (fp: FatecProjectDbRecord) => {
    setEditingFatecId(fp.id);
    setFormError(null);
    setFatecForm({
      id: fp.id,
      title: fp.title,
      subtitle: fp.subtitle,
      category: fp.category,
      subject: fp.subject,
      professor: fp.professor,
      course: fp.course,
      institution: fp.institution,
      author: fp.author,
      description: fp.description,
      highlightsText: fp.highlights.join('\n'),
      technologiesText: fp.technologies.join(', '),
      codeSnippet: fp.codeSnippet,
      codeLanguage: fp.codeLanguage || 'sql',
      diagramImage: fp.diagramImage,
      galleryImagesText: fp.galleryImages.join('\n'),
      pdfPath: fp.pdfPath,
      githubUrl: fp.githubUrl,
      date: fp.date,
      displayOrder: fp.displayOrder,
      published: fp.published,
    });
    setIsFatecFormOpen(true);
  };

  const handleSaveFatec = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError(null);
    setIsSaving(true);
    try {
      const savedId = await saveFatecProject(
        {
          id: editingFatecId || fatecForm.id || slugifyStudioId(fatecForm.title),
          title: fatecForm.title,
          subtitle: fatecForm.subtitle,
          category: fatecForm.category,
          subject: fatecForm.subject,
          professor: fatecForm.professor,
          course: fatecForm.course,
          institution: fatecForm.institution,
          author: fatecForm.author,
          description: fatecForm.description,
          highlights: fatecForm.highlightsText.split('\n'),
          technologies: fatecForm.technologiesText.split(','),
          codeSnippet: fatecForm.codeSnippet,
          codeLanguage: fatecForm.codeLanguage,
          diagramImage: fatecForm.diagramImage,
          galleryImages: fatecForm.galleryImagesText.split('\n'),
          pdfPath: fatecForm.pdfPath,
          githubUrl: fatecForm.githubUrl,
          date: fatecForm.date,
          displayOrder: Number(fatecForm.displayOrder) || 0,
          published: fatecForm.published,
        },
        Boolean(editingFatecId)
      );
      setIsFatecFormOpen(false);
      showToast(
        editingFatecId
          ? `Projeto Fatec "${fatecForm.title}" atualizado no Firestore.`
          : `Projeto Fatec "${savedId}" salvo no Firestore.`
      );
    } catch (err) {
      setFormError(formatFirestoreError(err, 'Erro ao salvar projeto da Fatec Jaú.'));
    } finally {
      setIsSaving(false);
    }
  };

  // --- SOCIAL LINK CRUD HANDLERS ---
  const openNewSocialForm = () => {
    setEditingSocialId(null);
    setFormError(null);
    setSocialForm({
      id: '',
      name: '',
      platform: 'Instagram',
      group: 'channel',
      url: 'https://',
      handle: '@',
      description: '',
      ctaText: 'Abrir Perfil',
      isPrimary: false,
      displayOrder: socialLinks.length + 1,
      published: true,
    });
    setSection('socials');
    setIsSocialFormOpen(true);
  };

  const openEditSocialForm = (s: SocialLinkRecord) => {
    setEditingSocialId(s.id);
    setFormError(null);
    setSocialForm({
      id: s.id,
      name: s.name,
      platform: s.platform,
      group: s.group,
      url: s.url,
      handle: s.handle,
      description: s.description,
      ctaText: s.ctaText,
      isPrimary: s.isPrimary,
      displayOrder: s.displayOrder,
      published: s.published,
    });
    setIsSocialFormOpen(true);
  };

  const handleSaveSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError(null);
    setIsSaving(true);
    try {
      const savedId = await saveSocialLink(
        {
          id:
            editingSocialId ||
            socialForm.id ||
            slugifyStudioId(`${socialForm.platform}-${socialForm.handle}`),
          name: socialForm.name,
          platform: socialForm.platform,
          group: socialForm.group,
          url: socialForm.url,
          handle: socialForm.handle,
          description: socialForm.description,
          ctaText: socialForm.ctaText,
          isPrimary: socialForm.isPrimary,
          displayOrder: Number(socialForm.displayOrder) || 0,
          published: socialForm.published,
        },
        Boolean(editingSocialId)
      );
      setIsSocialFormOpen(false);
      showToast(
        editingSocialId
          ? `Rede social "${socialForm.name}" atualizada no Firestore.`
          : `Rede social "${savedId}" adicionada ao site.`
      );
    } catch (err) {
      setFormError(formatFirestoreError(err, 'Erro ao salvar rede social.'));
    } finally {
      setIsSaving(false);
    }
  };

  // --- ADMIN RBAC CRUD HANDLERS ---
  const openNewAdminForm = () => {
    setEditingAdminUid(null);
    setFormError(null);
    setAdminForm({
      uid: '',
      email: '',
      displayName: '',
      role: 'admin',
      active: true,
    });
    setSection('admins');
    setIsAdminFormOpen(true);
  };

  const openEditAdminForm = (adm: StudioAdminRecord) => {
    setEditingAdminUid(adm.uid);
    setFormError(null);
    setAdminForm({
      uid: adm.uid,
      email: adm.email,
      displayName: adm.displayName,
      role: adm.role,
      active: adm.active,
    });
    setIsAdminFormOpen(true);
  };

  const handleSaveAdminUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving) return;
    setFormError(null);
    setIsSaving(true);
    try {
      await saveStudioAdmin({
        uid: editingAdminUid || adminForm.uid,
        email: adminForm.email,
        displayName: adminForm.displayName,
        role: adminForm.role,
        active: adminForm.active,
      });
      setIsAdminFormOpen(false);
      showToast(
        editingAdminUid
          ? `Permissões de "${adminForm.displayName}" atualizadas.`
          : `Administrador "${adminForm.displayName}" autorizado no Firestore.`
      );
    } catch (err) {
      setFormError(
        formatFirestoreError(err, 'Erro ao salvar administrador. Verifique o UID e o e-mail.')
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopyAllEmails = () => {
    const list = subscribers.map((s) => s.email).join(', ');
    if (!list) return;
    navigator.clipboard.writeText(list);
    setCopiedEmails(true);
    setTimeout(() => setCopiedEmails(false), 2500);
  };

  const handleStatusChange = async (id: string, status: ProposalStatus) => {
    setGlobalError(null);
    try {
      await updateProposalStatus(id, status);
      showToast('Status da proposta atualizado.');
    } catch (err) {
      setGlobalError(formatFirestoreError(err, 'Não foi possível atualizar o status da proposta.'));
    }
  };

  const handleRunConnectionTest = async () => {
    setIsTestingConnection(true);
    try {
      await testConnection(0);
    } finally {
      setIsTestingConnection(false);
    }
  };

  const inIframe = isEmbeddedIframe();
  const currentAppUrl = typeof window !== 'undefined' ? window.location.href : '/';

  // --- RESTRICTED ACCESS & DIAGNOSTIC AUTH SCREENS ---
  if (!authReady || authLoading || (user && adminCheckStatus === 'checking')) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="restricted-admin-loading"
        className="fixed inset-0 z-[95] bg-[#07080c]/95 backdrop-blur-md flex items-center justify-center p-6"
      >
        <div className="w-full max-w-md rounded-2xl bg-[#0e1017] border border-white/10 p-8 text-center space-y-5 shadow-2xl">
          <div className="w-12 h-12 rounded-xl bg-purple-600/15 border border-purple-500/30 flex items-center justify-center mx-auto text-purple-300">
            <Loader2 className="w-6 h-6 animate-spin" />
          </div>
          <div className="space-y-2">
            <h2 id="restricted-admin-loading" className="font-cinzel text-xl font-bold text-white">
              Validando Acesso Administrativo
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed">
              {authLoading
                ? 'Conectando sua conta Google com o Firebase Authentication...'
                : 'Verificando sessão, Custom Claims e permissões no Firestore (/admins)...'}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {authLoading && (
              <button
                type="button"
                onClick={cancelAuthAttempt}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 text-xs font-semibold border border-amber-500/30 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Cancelar Tentativa de Login</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-semibold border border-white/10 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Voltar ao Portfólio</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!user || !isVerifiedAdmin) {
    const firestoreStatusLabel =
      connectionState.status === 'checking'
        ? 'Verificando...'
        : connectionState.status === 'ok'
        ? 'Conectado'
        : connectionState.status === 'permission-denied'
        ? 'Alcançável (permission-denied)'
        : connectionState.code;

    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="restricted-admin-title"
        className="fixed inset-0 z-[95] bg-[#07080c]/95 backdrop-blur-md flex items-center justify-center p-6 overflow-y-auto"
      >
        <div className="w-full max-w-lg rounded-2xl bg-[#0e1017] border border-white/10 p-8 text-center space-y-5 shadow-2xl my-6">
          {!user ? (
            <>
              <div className="w-12 h-12 rounded-xl bg-purple-600/15 border border-purple-500/30 flex items-center justify-center mx-auto text-purple-300">
                <LayoutDashboard className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h2 id="restricted-admin-title" className="font-cinzel text-xl font-bold text-white">
                  Dashboard do Estúdio
                </h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Área administrativa protegida pelo Firebase Authentication e controle de acesso por função (RBAC) no Firestore para gerenciar obras, capas, personagens, Fatec Jaú e redes sociais.
                </p>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="p-4 rounded-xl bg-red-950/50 border border-red-500/40 text-left space-y-2 text-xs text-red-200"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{authError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={clearAuthError}
                      aria-label="Fechar aviso de erro"
                      className="text-red-300 hover:text-white shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => void loginWithGoogle({ adminPortal: true })}
                  disabled={authLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 to-purple-700 hover:from-red-500 hover:to-purple-600 text-white text-xs font-semibold uppercase tracking-wider transition-all border border-white/15 disabled:opacity-60"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Entrar com Google (Administrador)</span>
                </button>
                {inIframe && (
                  <a
                    href={currentAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-purple-600/15 hover:bg-purple-600/25 text-purple-200 text-xs font-semibold border border-purple-500/30 transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Abrir em Nova Aba (se o pop-up for bloqueado)</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-semibold border border-white/10 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Voltar ao Portfólio</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                <ShieldAlert className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <h2 id="restricted-admin-title" className="font-cinzel text-xl font-bold text-white">
                  {adminCheckStatus === 'error'
                    ? 'Falha ao Validar Permissão'
                    : adminCheckStatus === 'unverified'
                    ? 'E-mail Ainda Não Verificado'
                    : adminCheckStatus === 'inactive'
                    ? 'Conta Administrativa Desativada'
                    : 'Acesso Restrito ao Administrador'}
                </h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Você está conectado como{' '}
                  <strong className="text-white">{user.email || 'usuário sem e-mail'}</strong>.{' '}
                  {adminCheckError ||
                    'Esta conta não possui autorização ativa na coleção /admins do Firestore. Apenas administradores autorizados podem editar conteúdos ou visualizar dados privados.'}
                </p>
              </div>

              {/* UID reference box to help authorize additional admin accounts safely */}
              <div className="p-3.5 rounded-xl bg-black/50 border border-white/10 text-left space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-zinc-400">
                  <span className="flex items-center gap-1.5 font-medium">
                    <KeyRound className="w-3.5 h-3.5 text-purple-400" />
                    UID da Conta Autenticada
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyUid(user.uid)}
                    className="inline-flex items-center gap-1 text-purple-300 hover:text-purple-200 font-medium"
                  >
                    {copiedUid ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Copiado</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copiar UID</span>
                      </>
                    )}
                  </button>
                </div>
                <p className="font-mono text-xs text-zinc-200 break-all">{user.uid}</p>
              </div>

              {authError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-200 text-left"
                >
                  {authError}
                </div>
              )}

              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => void refreshAdminAccess(true)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-purple-600/25 hover:bg-purple-600/35 text-purple-100 text-xs font-semibold border border-purple-500/40 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>Verificar Acesso Novamente</span>
                </button>
                <button
                  type="button"
                  onClick={logout}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold border border-white/15 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sair e trocar de conta</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-transparent hover:bg-white/5 text-zinc-400 text-xs font-semibold border border-white/10 transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Voltar ao Portfólio</span>
                </button>
              </div>
            </>
          )}

          {/* Safe Diagnostic Summary Strip */}
          <div className="pt-4 border-t border-white/10 text-left space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Diagnóstico Firebase
              </span>
              <button
                type="button"
                onClick={() => void handleRunConnectionTest()}
                disabled={isTestingConnection}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-purple-300 hover:text-purple-200 disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${isTestingConnection ? 'animate-spin' : ''}`} />
                <span>{isTestingConnection ? 'Testando...' : 'Testar Conexão'}</span>
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="p-2 rounded-lg bg-black/40 border border-white/[0.06]">
                <span className="text-zinc-500 block">Config</span>
                <span className={firebaseConfigStatus.valid ? 'text-emerald-400 font-medium' : 'text-red-400 font-medium'}>
                  {firebaseConfigStatus.valid ? 'Válida' : 'Incompleta'}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-black/40 border border-white/[0.06]">
                <span className="text-zinc-500 block">Auth</span>
                <span className={authReady ? 'text-emerald-400 font-medium' : 'text-amber-300 font-medium'}>
                  {user ? (user.emailVerified ? 'Verificado' : 'Não verif.') : authReady ? 'Pronto' : 'Iniciando'}
                </span>
              </div>
              <div className="p-2 rounded-lg bg-black/40 border border-white/[0.06]">
                <span className="text-zinc-500 block">Firestore</span>
                <span
                  className={
                    connectionState.status === 'offline' || connectionState.status === 'not-found' || connectionState.status === 'error'
                      ? 'text-red-400 font-medium'
                      : 'text-zinc-200 font-medium'
                  }
                  title={connectionState.message}
                >
                  {firestoreStatusLabel}
                </span>
              </div>
            </div>
            {connectionState.status !== 'ok' && connectionState.status !== 'checking' && (
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                {connectionState.status === 'permission-denied'
                  ? 'Servidor Cloud Firestore respondeu (a rota de sonda /test/connection é bloqueada pelas regras de segurança padrão).'
                  : connectionState.message}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- AUTHENTICATED STUDIO ADMIN WORKSPACE ---
  const navItems: Array<{
    key: DashboardSection;
    label: string;
    icon: React.ElementType;
    count?: number;
  }> = [
    { key: 'overview', label: 'Visão Geral', icon: LayoutDashboard },
    { key: 'settings', label: 'TOMOSHI WORKS (Info)', icon: Settings },
    { key: 'works', label: 'Obras & Capas', icon: BookOpen, count: works.length },
    { key: 'characters', label: 'Personagens', icon: Users, count: characters.length },
    { key: 'articles', label: 'Artigos & Textos', icon: FileText, count: articles.length },
    { key: 'fatec', label: 'Fatec Jaú', icon: GraduationCap, count: fatecProjects.length },
    { key: 'socials', label: 'Redes Sociais', icon: Share2, count: socialLinks.length },
    { key: 'admins', label: 'Administradores', icon: ShieldCheck, count: admins.length },
    { key: 'audit', label: 'Histórico', icon: History, count: auditLogs.length },
  ];

  const crmItems: Array<{
    key: DashboardSection;
    label: string;
    icon: React.ElementType;
    count: number;
  }> = [
    { key: 'proposals', label: 'Propostas', icon: MessageSquare, count: proposals.length },
    { key: 'subscribers', label: 'Inscritos', icon: Mail, count: subscribers.length },
    { key: 'comments', label: 'Comentários', icon: Star, count: comments.length },
  ];

  const workOptions = Array.from(
    new Map(
      [
        { id: MAIN_PROJECT.id, title: MAIN_PROJECT.title },
        ...works.map((w) => ({ id: w.id, title: w.title })),
      ].map((item) => [item.id, item])
    ).values()
  );

  const showSearchInput =
    section === 'works' ||
    section === 'characters' ||
    section === 'articles' ||
    section === 'fatec' ||
    section === 'socials' ||
    section === 'audit';

  const showPublishFilterBar =
    section === 'works' ||
    section === 'characters' ||
    section === 'articles' ||
    section === 'fatec' ||
    section === 'socials';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="studio-dashboard-heading"
      className="fixed inset-0 z-[95] bg-[#08090d] text-zinc-100 flex flex-col lg:flex-row overflow-hidden"
    >
      {/* Sidebar Navigation */}
      <aside className="lg:w-64 shrink-0 bg-[#0d0e14] border-b lg:border-b-0 lg:border-r border-white/[0.08] flex flex-col justify-between overflow-y-auto">
        <div>
          {/* Brand Header */}
          <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
            <div>
              <span className="font-cinzel text-base font-bold tracking-wider text-white block">
                TOMOSHI WORKS
              </span>
              <span className="text-xs text-zinc-400">Painel Administrativo</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar dashboard e voltar ao site"
              className="lg:hidden p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Primary CMS Navigation */}
          <nav
            aria-label="Seções do Dashboard"
            className="p-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setSection(item.key);
                    setConfirmDeleteId(null);
                    setFormError(null);
                  }}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-purple-600/20 text-white border border-purple-500/40'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-purple-300' : 'text-zinc-500'}`} />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.count === 'number' && (
                    <span className="font-mono tabular-nums text-[11px] text-zinc-400">
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}

            <div className="hidden lg:block my-2 border-t border-white/[0.06]" />

            {crmItems.map((item) => {
              const Icon = item.icon;
              const isActive = section === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setSection(item.key);
                    setConfirmDeleteId(null);
                    setFormError(null);
                  }}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-purple-600/20 text-white border border-purple-500/40'
                      : 'text-zinc-400 hover:text-white hover:bg-white/[0.04] border border-transparent'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-purple-300' : 'text-zinc-500'}`} />
                    <span>{item.label}</span>
                  </span>
                  <span className="font-mono tabular-nums text-[11px] text-zinc-400">
                    {item.count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Account & Return Footer */}
        <div className="hidden lg:block p-4 border-t border-white/[0.08] space-y-3">
          <div className="text-xs space-y-0.5">
            <span className="text-zinc-500 block">
              {adminRole === 'owner' ? 'Proprietário autenticado' : 'Administrador autenticado'}
            </span>
            <span className="text-zinc-200 font-medium truncate block">{user.email}</span>
            <span className="text-[10px] text-emerald-400/90 block">
              {adminAuthSource === 'custom_claims'
                ? 'Verificado via Custom Claims + RBAC'
                : 'Verificado via RBAC (/admins)'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-200 border border-white/10 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Ver Site</span>
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-red-950/50 text-xs font-medium text-zinc-300 hover:text-red-200 border border-white/10 transition-colors"
              title="Sair da conta"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Contextual Header */}
        <header className="px-6 py-4 bg-[#0b0c12] border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs text-zinc-400">
              <span>Dashboard</span>
              <span aria-hidden="true">/</span>
              <span className="text-zinc-200 font-medium">{SECTION_LABELS[section]}</span>
            </div>
            <h1 id="studio-dashboard-heading" className="font-cinzel text-xl font-bold text-white mt-0.5 truncate">
              {SECTION_LABELS[section]}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {showSearchInput && (
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    section === 'audit'
                      ? 'Filtrar por item, admin ou ação...'
                      : 'Filtrar por título, matéria ou tag...'
                  }
                  className="pl-9 pr-3 py-2 w-52 sm:w-64 rounded-lg bg-[#08090d] border border-white/10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
                />
              </div>
            )}

            {section === 'settings' && (
              <button
                type="button"
                onClick={() => setPreviewItem({ kind: 'settings', data: settingsForm })}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold whitespace-nowrap shrink-0 border border-white/15 transition-colors"
              >
                <Eye className="w-4 h-4 text-purple-300" />
                <span>Pré-visualizar Site</span>
              </button>
            )}

            {section === 'works' && (
              <button
                type="button"
                onClick={openNewWorkForm}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-red-600 to-purple-700 hover:from-red-500 hover:to-purple-600 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Nova Obra</span>
              </button>
            )}

            {section === 'characters' && (
              <button
                type="button"
                onClick={openNewCharacterForm}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-red-600 to-purple-700 hover:from-red-500 hover:to-purple-600 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Personagem</span>
              </button>
            )}

            {section === 'articles' && (
              <button
                type="button"
                onClick={openNewArticleForm}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-red-600 to-purple-700 hover:from-red-500 hover:to-purple-600 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Artigo</span>
              </button>
            )}

            {section === 'fatec' && (
              <button
                type="button"
                onClick={openNewFatecForm}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Projeto Fatec</span>
              </button>
            )}

            {section === 'socials' && (
              <button
                type="button"
                onClick={openNewSocialForm}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-pink-600 to-purple-700 hover:from-pink-500 hover:to-purple-600 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Nova Rede Social</span>
              </button>
            )}

            {section === 'admins' && (
              <button
                type="button"
                onClick={openNewAdminForm}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Autorizar Administrador</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-200 border border-white/10 whitespace-nowrap shrink-0 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Visualizar Site Público</span>
            </button>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {globalError && (
            <div
              role="alert"
              className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 flex items-center justify-between gap-3 text-xs text-red-200"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{globalError}</span>
              </div>
              <button
                type="button"
                onClick={() => setGlobalError(null)}
                className="text-red-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {globalSuccess && (
            <div
              role="status"
              className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between gap-3 text-xs text-emerald-200"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{globalSuccess}</span>
              </div>
              <button
                type="button"
                onClick={() => setGlobalSuccess(null)}
                className="text-emerald-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* SECTION: OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-8 max-w-6xl">
              {/* 6-card KPI strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="p-5 rounded-xl bg-[#0e1017] border border-white/[0.08]">
                  <span className="text-xs text-zinc-400">Obras & Mangás</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-bold font-mono tabular-nums text-white">
                      {works.length}
                    </span>
                    <span className="text-xs text-zinc-500 font-mono tabular-nums">
                      {works.filter((w) => w.published).length} publicadas
                    </span>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-[#0e1017] border border-white/[0.08]">
                  <span className="text-xs text-zinc-400">Personagens</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-bold font-mono tabular-nums text-white">
                      {characters.length}
                    </span>
                    <span className="text-xs text-zinc-500 font-mono tabular-nums">
                      {characters.filter((c) => c.published).length} ativos
                    </span>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-[#0e1017] border border-white/[0.08]">
                  <span className="text-xs text-zinc-400">Artigos & Bastidores</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-bold font-mono tabular-nums text-white">
                      {articles.length}
                    </span>
                    <span className="text-xs text-zinc-500 font-mono tabular-nums">
                      {articles.filter((a) => a.published).length} publicados
                    </span>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-[#0e1017] border border-white/[0.08]">
                  <span className="text-xs text-zinc-400">Projetos Fatec Jaú</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-bold font-mono tabular-nums text-white">
                      {fatecProjects.length}
                    </span>
                    <span className="text-xs text-zinc-500 font-mono tabular-nums">
                      {fatecProjects.filter((p) => p.published).length} publicados
                    </span>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-[#0e1017] border border-white/[0.08]">
                  <span className="text-xs text-zinc-400">Redes Sociais</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-bold font-mono tabular-nums text-white">
                      {socialLinks.length}
                    </span>
                    <span className="text-xs text-zinc-500 font-mono tabular-nums">
                      {socialLinks.filter((s) => s.published).length} visíveis
                    </span>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-[#0e1017] border border-white/[0.08]">
                  <span className="text-xs text-zinc-400">Propostas & Inscritos</span>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="text-2xl font-bold font-mono tabular-nums text-white">
                      {proposals.length}
                    </span>
                    <span className="text-xs text-zinc-500 font-mono tabular-nums">
                      {subscribers.length} e-mails · {admins.filter((a) => a.active).length} admin(s)
                    </span>
                  </div>
                </div>
              </div>

              {/* Catalog Seed & Quick Actions */}
              <div className="p-6 rounded-xl bg-[#0e1017] border border-white/[0.08] flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1.5 max-w-2xl">
                  <h2 className="text-base font-bold text-white">
                    Sincronização Completa do Site com o Firestore
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                    Importe textos institucionais da TOMOSHI WORKS, obras, personagens, artigos, projetos da Fatec Jaú e redes sociais para o banco de dados sem duplicar registros já salvos.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleSeedCatalog}
                  disabled={isSeeding}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold border border-white/15 whitespace-nowrap shrink-0 transition-colors disabled:opacity-50"
                >
                  {isSeeding ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sincronizando...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-4 h-4 text-purple-300" />
                      <span>Sincronizar Todo o Site</span>
                    </>
                  )}
                </button>
              </div>

              {/* Quick Actions Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setSection('settings')}
                  className="p-5 rounded-xl bg-[#0e1017] hover:bg-[#131621] border border-white/[0.08] hover:border-purple-500/40 text-left transition-colors space-y-2"
                >
                  <Settings className="w-5 h-5 text-amber-300" />
                  <h3 className="text-sm font-bold text-white">Editar Info da TOMOSHI WORKS</h3>
                  <p className="text-xs text-zinc-400">
                    Atualize textos da Hero, biografia, foto do criador, capa principal e rodapé.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={openNewWorkForm}
                  className="p-5 rounded-xl bg-[#0e1017] hover:bg-[#131621] border border-white/[0.08] hover:border-purple-500/40 text-left transition-colors space-y-2"
                >
                  <BookOpen className="w-5 h-5 text-red-400" />
                  <h3 className="text-sm font-bold text-white">Gerenciar Obras & Capas</h3>
                  <p className="text-xs text-zinc-400">
                    Cadastre novos mangás, spin-offs e atualize as capas oficiais.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={openNewCharacterForm}
                  className="p-5 rounded-xl bg-[#0e1017] hover:bg-[#131621] border border-white/[0.08] hover:border-purple-500/40 text-left transition-colors space-y-2"
                >
                  <Users className="w-5 h-5 text-purple-400" />
                  <h3 className="text-sm font-bold text-white">Adicionar Personagem</h3>
                  <p className="text-xs text-zinc-400">
                    Inclua fichas, biografias, traços e arte oficial no elenco.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={openNewArticleForm}
                  className="p-5 rounded-xl bg-[#0e1017] hover:bg-[#131621] border border-white/[0.08] hover:border-purple-500/40 text-left transition-colors space-y-2"
                >
                  <FileText className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-sm font-bold text-white">Publicar Novo Artigo</h3>
                  <p className="text-xs text-zinc-400">
                    Escreva notas de bastidores, lore do universo ou anúncios oficiais.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={openNewFatecForm}
                  className="p-5 rounded-xl bg-[#0e1017] hover:bg-[#131621] border border-white/[0.08] hover:border-blue-500/40 text-left transition-colors space-y-2"
                >
                  <GraduationCap className="w-5 h-5 text-blue-400" />
                  <h3 className="text-sm font-bold text-white">Novo Projeto Fatec Jaú</h3>
                  <p className="text-xs text-zinc-400">
                    Adicione trabalhos acadêmicos por disciplina, imagens, SQL e GitHub.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={openNewSocialForm}
                  className="p-5 rounded-xl bg-[#0e1017] hover:bg-[#131621] border border-white/[0.08] hover:border-pink-500/40 text-left transition-colors space-y-2"
                >
                  <Share2 className="w-5 h-5 text-pink-400" />
                  <h3 className="text-sm font-bold text-white">Gerenciar Redes Sociais</h3>
                  <p className="text-xs text-zinc-400">
                    Edite links, @handles e descrições do YouTube, Instagram, TikTok e Kwai.
                  </p>
                </button>
              </div>

              {/* Recent Audit Log Table */}
              <div className="rounded-xl bg-[#0e1017] border border-white/[0.08] overflow-hidden">
                <div className="px-5 py-4 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-white flex items-center gap-2">
                      <History className="w-4 h-4 text-purple-300" />
                      <span>Alterações Recentes (Auditoria)</span>
                    </h2>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      Registro automático de quem e quando modificou conteúdos ou permissões do estúdio.
                    </p>
                  </div>
                  {auditLogs.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSection('audit')}
                      className="text-xs font-medium text-purple-300 hover:text-purple-200 transition-colors self-start sm:self-center"
                    >
                      Ver histórico completo ({auditLogs.length}) →
                    </button>
                  )}
                </div>

                {auditLogs.length === 0 ? (
                  <div className="px-5 py-8 text-center text-xs text-zinc-400">
                    Nenhuma alteração registrada ainda. Crie, edite ou publique qualquer conteúdo para iniciar o histórico.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-zinc-400 bg-white/[0.02]">
                          <th className="py-2.5 px-4 font-medium">Data / Hora</th>
                          <th className="py-2.5 px-4 font-medium">Administrador</th>
                          <th className="py-2.5 px-4 font-medium">Ação</th>
                          <th className="py-2.5 px-4 font-medium">Tipo</th>
                          <th className="py-2.5 px-4 font-medium">Item Modificado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {auditLogs.slice(0, 8).map((log) => {
                          const actionMeta = AUDIT_ACTION_META[log.action];
                          return (
                            <tr key={log.id} className="hover:bg-white/[0.02] transition-colors">
                              <td className="py-3 px-4 font-mono tabular-nums text-zinc-400 whitespace-nowrap">
                                {formatDate(log.createdAt)}
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span className="text-zinc-100 font-medium block">
                                  {log.actorName}
                                </span>
                                <span className="text-[11px] text-zinc-500">{log.actorEmail}</span>
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span className={`font-semibold ${actionMeta.className}`}>
                                  {actionMeta.label}
                                </span>
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap text-zinc-300">
                                {AUDIT_ENTITY_LABELS[log.entityType] || log.entityType}
                              </td>
                              <td className="py-3 px-4 min-w-[200px]">
                                <span className="text-white font-medium block truncate max-w-xs">
                                  {log.entityTitle}
                                </span>
                                {log.details && (
                                  <span className="text-[11px] text-zinc-500 block truncate max-w-xs">
                                    {log.details}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION: STUDIO SETTINGS (TEXTS, COVERS & ABOUT INFO) */}
          {section === 'settings' && (
            <form onSubmit={handleSaveSettings} className="space-y-6 max-w-4xl">
              {formError && (
                <div className="p-3.5 rounded-xl bg-red-950/50 border border-red-500/40 text-xs text-red-200">
                  {formError}
                </div>
              )}

              {/* Identidade & Hero */}
              <div className="p-6 rounded-xl bg-[#0e1017] border border-white/[0.08] space-y-4">
                <div className="flex items-center justify-between gap-4 border-b border-white/[0.06] pb-3">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Identidade Principal & Capa de Abertura (Hero)
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Textos e imagem principal exibidos no topo da TOMOSHI WORKS.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-zinc-200 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settingsForm.published}
                      onChange={(e) =>
                        setSettingsForm((f) => ({ ...f, published: e.target.checked }))
                      }
                      className="w-4 h-4 accent-purple-600"
                    />
                    <span>Publicado no site</span>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Nome do Estúdio *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={settingsForm.name}
                      onChange={(e) => setSettingsForm((f) => ({ ...f, name: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Subtítulo / Identidade *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={140}
                      value={settingsForm.identity}
                      onChange={(e) => setSettingsForm((f) => ({ ...f, identity: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Tagline / Lema do Estúdio *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={220}
                    value={settingsForm.tagline}
                    onChange={(e) => setSettingsForm((f) => ({ ...f, tagline: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Rótulo do Banner Superior
                    </label>
                    <input
                      type="text"
                      maxLength={120}
                      value={settingsForm.heroBannerSubtitle}
                      onChange={(e) =>
                        setSettingsForm((f) => ({ ...f, heroBannerSubtitle: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Título do Banner Superior
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={settingsForm.heroBannerTitle}
                      onChange={(e) =>
                        setSettingsForm((f) => ({ ...f, heroBannerTitle: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Descrição da Abertura (Hero) *
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    maxLength={1200}
                    value={settingsForm.heroDescription}
                    onChange={(e) =>
                      setSettingsForm((f) => ({ ...f, heroDescription: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Imagem de Fundo / Capa da Hero (URL ou /assets/...)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3 items-start">
                    <div className="flex-1 w-full">
                      <input
                        type="text"
                        maxLength={500}
                        value={settingsForm.heroCoverImage}
                        onChange={(e) =>
                          setSettingsForm((f) => ({ ...f, heroCoverImage: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-white"
                      />
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {QUICK_IMAGE_PRESETS.slice(0, 4).map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() =>
                              setSettingsForm((f) => ({ ...f, heroCoverImage: preset.url }))
                            }
                            className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] text-zinc-300 border border-white/10"
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                    {settingsForm.heroCoverImage && (
                      <img
                        src={settingsForm.heroCoverImage}
                        alt="Prévia capa Hero"
                        className="w-28 h-16 rounded-lg object-cover border border-white/15 shrink-0 bg-black"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Seção Sobre & Criador */}
              <div className="p-6 rounded-xl bg-[#0e1017] border border-white/[0.08] space-y-4">
                <h2 className="text-base font-bold text-white border-b border-white/[0.06] pb-3">
                  Sobre a Tomoshi Works & Perfil do Criador
                </h2>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Título da Seção Sobre *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={140}
                    value={settingsForm.aboutTitle}
                    onChange={(e) =>
                      setSettingsForm((f) => ({ ...f, aboutTitle: e.target.value }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Manifesto / Texto Institucional *
                  </label>
                  <textarea
                    rows={4}
                    required
                    minLength={10}
                    maxLength={2000}
                    value={settingsForm.aboutText}
                    onChange={(e) =>
                      setSettingsForm((f) => ({ ...f, aboutText: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Criador / Direção *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={100}
                      value={settingsForm.creator}
                      onChange={(e) =>
                        setSettingsForm((f) => ({ ...f, creator: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Área de Atuação *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={140}
                      value={settingsForm.area}
                      onChange={(e) => setSettingsForm((f) => ({ ...f, area: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Linha de Apresentação 1
                    </label>
                    <input
                      type="text"
                      maxLength={160}
                      value={settingsForm.bioLine1}
                      onChange={(e) =>
                        setSettingsForm((f) => ({ ...f, bioLine1: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Linha de Apresentação 2
                    </label>
                    <input
                      type="text"
                      maxLength={220}
                      value={settingsForm.bioLine2}
                      onChange={(e) =>
                        setSettingsForm((f) => ({ ...f, bioLine2: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Foto do Criador (URL ou caminho local)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-3 items-start">
                    <div className="flex-1 w-full">
                      <input
                        type="text"
                        maxLength={500}
                        value={settingsForm.creatorImage}
                        onChange={(e) =>
                          setSettingsForm((f) => ({ ...f, creatorImage: e.target.value }))
                        }
                        className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-white"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSettingsForm((f) => ({
                            ...f,
                            creatorImage: '/assets/aistudio/foto_de_perfil_7a626215.jpeg',
                          }))
                        }
                        className="mt-2 px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] text-zinc-300 border border-white/10"
                      >
                        Usar Foto Oficial do Criador
                      </button>
                    </div>
                    {settingsForm.creatorImage && (
                      <img
                        src={settingsForm.creatorImage}
                        alt="Prévia foto criador"
                        className="w-16 h-20 rounded-lg object-cover border border-white/15 shrink-0 bg-black"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Rodapé */}
              <div className="p-6 rounded-xl bg-[#0e1017] border border-white/[0.08] space-y-4">
                <h2 className="text-base font-bold text-white border-b border-white/[0.06] pb-3">
                  Rodapé Institucional
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Frase / Citação do Rodapé *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={220}
                      value={settingsForm.footerQuote}
                      onChange={(e) =>
                        setSettingsForm((f) => ({ ...f, footerQuote: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-300 mb-1">
                      Texto de Copyright *
                    </label>
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={160}
                      value={settingsForm.copyright}
                      onChange={(e) =>
                        setSettingsForm((f) => ({ ...f, copyright: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setPreviewItem({ kind: 'settings', data: settingsForm })}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-200 border border-white/15"
                >
                  <Eye className="w-4 h-4 text-purple-300" />
                  <span>Visualizar Alterações</span>
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-purple-700 hover:from-red-500 hover:to-purple-600 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Salvando...' : 'Salvar e Publicar Informações'}</span>
                </button>
              </div>
            </form>
          )}

          {/* FILTER BAR FOR CMS SECTIONS */}
          {showPublishFilterBar && (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0e1017] border border-white/[0.08]">
                {(
                  [
                    { key: 'all', label: 'Todos' },
                    { key: 'published', label: 'Publicados' },
                    { key: 'draft', label: 'Rascunhos' },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    onClick={() => setPublishFilter(f.key)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      publishFilter === f.key
                        ? 'bg-purple-600 text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={handleSeedCatalog}
                disabled={isSeeding}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 border border-white/10 transition-colors"
              >
                <UploadCloud className="w-3.5 h-3.5 text-purple-400" />
                <span>Sincronizar Catálogo Base</span>
              </button>
            </div>
          )}

          {/* SECTION: OBRAS */}
          {section === 'works' && (
            <div className="space-y-3">
              {filteredWorks.length === 0 ? (
                <div className="p-10 text-center rounded-xl bg-[#0e1017] border border-white/[0.08] space-y-3">
                  <BookOpen className="w-8 h-8 text-zinc-500 mx-auto" />
                  <p className="text-sm text-zinc-300 font-medium">
                    Nenhuma obra encontrada neste filtro.
                  </p>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    Clique em &ldquo;Sincronizar Catálogo Base&rdquo; para importar as obras atuais para o Firestore ou crie uma nova obra.
                  </p>
                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={openNewWorkForm}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Criar Primeira Obra</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06] rounded-xl bg-[#0e1017] border border-white/[0.08] overflow-hidden">
                  {filteredWorks.map((work) => (
                    <div
                      key={work.id}
                      className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-12 h-16 rounded-lg overflow-hidden bg-black/50 border border-white/10 shrink-0 flex items-center justify-center">
                          {work.coverImage ? (
                            <img
                              src={work.coverImage}
                              alt={work.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <ImageIcon className="w-5 h-5 text-zinc-600" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                            <span className="font-mono text-zinc-500 tabular-nums">
                              #{work.displayOrder}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{work.status}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                work.published ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'
                              }
                            >
                              {work.published ? 'Publicado' : 'Rascunho'}
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-white truncate">
                            {work.title}
                          </h3>
                          <p className="text-xs text-zinc-400 line-clamp-1">
                            {work.category}
                            {work.stage ? ` · ${work.stage}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-center">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewItem({
                              kind: 'work',
                              title: work.title,
                              japaneseTitle: work.japaneseTitle,
                              category: work.category,
                              status: work.status,
                              stage: work.stage,
                              tagline: work.tagline,
                              synopsis: work.synopsis,
                              coverImage: work.coverImage,
                              genres: work.genres,
                              published: work.published,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-200 border border-white/10 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-purple-300" />
                          <span>Visualizar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleWorkPublished(work.id, !work.published, work.title)}
                          title={work.published ? 'Ocultar do site (Rascunho)' : 'Publicar no site'}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 border border-white/10 transition-colors"
                        >
                          {work.published ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                              <span>Ocultar</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Publicar</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditWorkForm(work)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-purple-600/30 text-xs text-zinc-200 border border-white/10 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>

                        {confirmDeleteId === `work:${work.id}` ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteStudioWork(work.id, work.title);
                              setConfirmDeleteId(null);
                              showToast(`Obra "${work.title}" removida.`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white transition-colors"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(`work:${work.id}`)}
                            aria-label={`Excluir ${work.title}`}
                            className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-white/5 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION: PERSONAGENS */}
          {section === 'characters' && (
            <div className="space-y-3">
              {filteredCharacters.length === 0 ? (
                <div className="p-10 text-center rounded-xl bg-[#0e1017] border border-white/[0.08] space-y-3">
                  <Users className="w-8 h-8 text-zinc-500 mx-auto" />
                  <p className="text-sm text-zinc-300 font-medium">
                    Nenhum personagem encontrado neste filtro.
                  </p>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    Importe o elenco principal para o Firestore ou crie um novo personagem para a galeria.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={openNewCharacterForm}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Novo Personagem</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06] rounded-xl bg-[#0e1017] border border-white/[0.08] overflow-hidden">
                  {filteredCharacters.map((char) => (
                    <div
                      key={char.id}
                      className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-14 h-14 rounded-xl overflow-hidden bg-black/50 border border-white/10 shrink-0 flex items-center justify-center">
                          {char.imageUrl ? (
                            <img
                              src={char.imageUrl}
                              alt={char.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <Users className="w-5 h-5 text-zinc-600" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                            <span className="font-mono text-zinc-500 tabular-nums">
                              #{char.displayOrder}
                            </span>
                            {char.japaneseName && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-kanji">{char.japaneseName}</span>
                              </>
                            )}
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                char.published ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'
                              }
                            >
                              {char.published ? 'Publicado' : 'Rascunho'}
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-white truncate">
                            {char.name}
                          </h3>
                          <p className="text-xs text-zinc-400 line-clamp-1">{char.role}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-center">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewItem({
                              kind: 'character',
                              name: char.name,
                              japaneseName: char.japaneseName,
                              role: char.role,
                              description: char.description,
                              imageUrl: char.imageUrl,
                              traits: char.traits,
                              published: char.published,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-200 border border-white/10 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-purple-300" />
                          <span>Visualizar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            toggleCharacterPublished(char.id, !char.published, char.name)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 border border-white/10 transition-colors"
                        >
                          {char.published ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                              <span>Ocultar</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Publicar</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditCharacterForm(char)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-purple-600/30 text-xs text-zinc-200 border border-white/10 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>

                        {confirmDeleteId === `char:${char.id}` ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteStudioCharacter(char.id, char.name);
                              setConfirmDeleteId(null);
                              showToast(`Personagem "${char.name}" removido.`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white transition-colors"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(`char:${char.id}`)}
                            aria-label={`Excluir ${char.name}`}
                            className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-white/5 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION: ARTIGOS */}
          {section === 'articles' && (
            <div className="space-y-3">
              {filteredArticles.length === 0 ? (
                <div className="p-10 text-center rounded-xl bg-[#0e1017] border border-white/[0.08] space-y-3">
                  <FileText className="w-8 h-8 text-zinc-500 mx-auto" />
                  <p className="text-sm text-zinc-300 font-medium">
                    Nenhum artigo encontrado neste filtro.
                  </p>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    Crie notas de bastidores, artigos de lore ou importe os artigos iniciais para o Firestore.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={openNewArticleForm}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Escrever Artigo</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06] rounded-xl bg-[#0e1017] border border-white/[0.08] overflow-hidden">
                  {filteredArticles.map((art) => (
                    <div
                      key={art.id}
                      className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-16 h-12 rounded-lg overflow-hidden bg-black/50 border border-white/10 shrink-0 flex items-center justify-center">
                          {art.coverImage ? (
                            <img
                              src={art.coverImage}
                              alt={art.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <FileText className="w-5 h-5 text-zinc-600" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                            <span>{art.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">{art.readTimeMinutes} min</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                art.published ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'
                              }
                            >
                              {art.published ? 'Publicado' : 'Rascunho'}
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-white truncate">
                            {art.title}
                          </h3>
                          <p className="text-xs text-zinc-400 line-clamp-1">{art.summary}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-center">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewItem({
                              kind: 'article',
                              title: art.title,
                              subtitle: art.subtitle,
                              category: art.category,
                              summary: art.summary,
                              content: art.content,
                              coverImage: art.coverImage,
                              authorName: art.authorName,
                              readTimeMinutes: art.readTimeMinutes,
                              tags: art.tags,
                              published: art.published,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-200 border border-white/10 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-purple-300" />
                          <span>Visualizar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            toggleArticlePublished(art.id, !art.published, art.title)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 border border-white/10 transition-colors"
                        >
                          {art.published ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                              <span>Ocultar</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Publicar</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditArticleForm(art)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-purple-600/30 text-xs text-zinc-200 border border-white/10 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>

                        {confirmDeleteId === `art:${art.id}` ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteStudioArticle(art.id, art.title);
                              setConfirmDeleteId(null);
                              showToast(`Artigo "${art.title}" removido.`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white transition-colors"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(`art:${art.id}`)}
                            aria-label={`Excluir ${art.title}`}
                            className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-white/5 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION: PROJETOS FATEC JAÚ */}
          {section === 'fatec' && (
            <div className="space-y-3">
              {filteredFatec.length === 0 ? (
                <div className="p-10 text-center rounded-xl bg-[#0e1017] border border-white/[0.08] space-y-3">
                  <GraduationCap className="w-8 h-8 text-blue-400 mx-auto" />
                  <p className="text-sm text-zinc-300 font-medium">
                    Nenhum projeto da Fatec Jaú sincronizado neste filtro.
                  </p>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    Clique em &ldquo;Sincronizar Catálogo Base&rdquo; para importar todos os trabalhos da Fatec Jahu para o Firestore e editá-los por aqui, ou crie um novo projeto.
                  </p>
                  <div className="pt-2 flex justify-center gap-3">
                    <button
                      type="button"
                      onClick={openNewFatecForm}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Criar Projeto Fatec</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06] rounded-xl bg-[#0e1017] border border-white/[0.08] overflow-hidden">
                  {filteredFatec.map((fp) => (
                    <div
                      key={fp.id}
                      className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <div className="w-16 h-12 rounded-lg overflow-hidden bg-black/50 border border-white/10 shrink-0 flex items-center justify-center">
                          {fp.diagramImage ? (
                            <img
                              src={fp.diagramImage}
                              alt={fp.title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <GraduationCap className="w-5 h-5 text-blue-400" />
                          )}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                            <span className="font-mono text-zinc-500 tabular-nums">
                              #{fp.displayOrder}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="text-blue-300">{fp.subject}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                fp.published ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'
                              }
                            >
                              {fp.published ? 'Publicado' : 'Rascunho'}
                            </span>
                          </div>
                          <h3 className="text-sm sm:text-base font-bold text-white truncate">
                            {fp.title}
                          </h3>
                          <p className="text-xs text-zinc-400 line-clamp-1">{fp.subtitle}</p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-center">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewItem({
                              kind: 'fatec',
                              title: fp.title,
                              subtitle: fp.subtitle,
                              category: fp.category,
                              subject: fp.subject,
                              professor: fp.professor,
                              author: fp.author,
                              institution: fp.institution,
                              description: fp.description,
                              diagramImage: fp.diagramImage,
                              technologies: fp.technologies,
                              highlights: fp.highlights,
                              githubUrl: fp.githubUrl,
                              pdfPath: fp.pdfPath,
                              date: fp.date,
                              published: fp.published,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-200 border border-white/10 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-blue-300" />
                          <span>Visualizar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            toggleFatecProjectPublished(fp.id, !fp.published, fp.title)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 border border-white/10 transition-colors"
                        >
                          {fp.published ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                              <span>Ocultar</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Publicar</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditFatecForm(fp)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-blue-600/30 text-xs text-zinc-200 border border-white/10 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>

                        {confirmDeleteId === `fatec:${fp.id}` ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteFatecProject(fp.id, fp.title);
                              setConfirmDeleteId(null);
                              showToast(`Projeto Fatec "${fp.title}" removido.`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white transition-colors"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(`fatec:${fp.id}`)}
                            aria-label={`Excluir ${fp.title}`}
                            className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-white/5 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION: REDES SOCIAIS */}
          {section === 'socials' && (
            <div className="space-y-3">
              {filteredSocials.length === 0 ? (
                <div className="p-10 text-center rounded-xl bg-[#0e1017] border border-white/[0.08] space-y-3">
                  <Share2 className="w-8 h-8 text-pink-400 mx-auto" />
                  <p className="text-sm text-zinc-300 font-medium">
                    Nenhuma rede social encontrada neste filtro.
                  </p>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    Sincronize os perfis atuais (@tomoshi_works, @TomoshiAnimes76, @atlas_sonata, TikTok, Kwai) ou adicione uma nova rede.
                  </p>
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={openNewSocialForm}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-semibold"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Adicionar Rede Social</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06] rounded-xl bg-[#0e1017] border border-white/[0.08] overflow-hidden">
                  {filteredSocials.map((s) => (
                    <div
                      key={s.id}
                      className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                          <span className="font-mono text-zinc-500 tabular-nums">
                            #{s.displayOrder}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="text-pink-300 font-medium">{s.platform}</span>
                          <span aria-hidden="true">·</span>
                          <span>{SOCIAL_GROUP_LABELS[s.group]}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              s.published ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'
                            }
                          >
                            {s.published ? 'Publicado' : 'Oculto'}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-white truncate">
                          {s.name} <span className="font-mono text-xs text-zinc-400">{s.handle}</span>
                        </h3>
                        <p className="text-xs text-zinc-400 truncate max-w-xl">{s.url}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0 self-end md:self-center">
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewItem({
                              kind: 'social',
                              name: s.name,
                              platform: s.platform,
                              group: s.group,
                              url: s.url,
                              handle: s.handle,
                              description: s.description,
                              ctaText: s.ctaText,
                              published: s.published,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-200 border border-white/10 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5 text-pink-300" />
                          <span>Visualizar</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            toggleSocialLinkPublished(s.id, !s.published, s.name)
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 border border-white/10 transition-colors"
                        >
                          {s.published ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5 text-amber-400" />
                              <span>Ocultar</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Publicar</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditSocialForm(s)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-pink-600/30 text-xs text-zinc-200 border border-white/10 transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Editar</span>
                        </button>

                        {confirmDeleteId === `social:${s.id}` ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteSocialLink(s.id, s.name);
                              setConfirmDeleteId(null);
                              showToast(`Rede social "${s.name}" removida.`);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white transition-colors"
                          >
                            Confirmar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(`social:${s.id}`)}
                            aria-label={`Excluir ${s.name}`}
                            className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-white/5 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION: ADMINISTRADORES (RBAC) */}
          {section === 'admins' && (
            <div className="space-y-4 max-w-4xl">
              {/* Current session card */}
              <div className="p-5 rounded-xl bg-[#0e1017] border border-emerald-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-emerald-300 font-semibold">
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      Sessão Ativa · Função: {adminRole === 'owner' ? 'Proprietário (Owner)' : 'Administrador'}
                    </span>
                  </div>
                  <p className="text-sm text-white font-medium truncate">{user.email}</p>
                  <p className="text-xs font-mono text-zinc-400 truncate">UID: {user.uid}</p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyUid(user.uid)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-200 border border-white/10 shrink-0"
                >
                  {copiedUid ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>UID Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar meu UID</span>
                    </>
                  )}
                </button>
              </div>

              <div className="divide-y divide-white/[0.06] rounded-xl bg-[#0e1017] border border-white/[0.08] overflow-hidden">
                {admins.length === 0 ? (
                  <div className="p-8 text-center text-xs text-zinc-400">
                    Nenhum registro encontrado em /admins.
                  </div>
                ) : (
                  admins.map((adm) => {
                    const isSelf = adm.uid === user.uid;
                    return (
                      <div
                        key={adm.uid}
                        className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span
                              className={`px-2 py-0.5 rounded font-semibold ${
                                adm.role === 'owner'
                                  ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                  : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                              }`}
                            >
                              {adm.role === 'owner' ? 'Proprietário' : 'Administrador'}
                            </span>
                            <span
                              className={
                                adm.active ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'
                              }
                            >
                              {adm.active ? 'Ativo' : 'Desativado'}
                            </span>
                            {isSelf && (
                              <span className="text-[11px] text-zinc-400 font-mono">(você)</span>
                            )}
                          </div>
                          <h3 className="text-sm font-bold text-white truncate">
                            {adm.displayName}{' '}
                            <span className="font-normal text-zinc-400">({adm.email})</span>
                          </h3>
                          <p className="text-[11px] font-mono text-zinc-500 truncate">
                            UID: {adm.uid}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={isSelf}
                            onClick={() =>
                              toggleStudioAdminActive(adm.uid, !adm.active, adm.displayName)
                            }
                            title={
                              isSelf
                                ? 'Você não pode desativar sua própria conta ativa'
                                : adm.active
                                ? 'Suspender acesso'
                                : 'Reativar acesso'
                            }
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-300 border border-white/10 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            {adm.active ? 'Suspender' : 'Ativar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditAdminForm(adm)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-purple-600/30 text-xs text-zinc-200 border border-white/10"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Editar</span>
                          </button>
                          {!isSelf && (
                            confirmDeleteId === `admin:${adm.uid}` ? (
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteStudioAdmin(adm.uid, adm.displayName);
                                  setConfirmDeleteId(null);
                                  showToast(`Administrador "${adm.displayName}" removido.`);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-xs font-semibold text-white"
                              >
                                Confirmar
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(`admin:${adm.uid}`)}
                                aria-label={`Remover ${adm.displayName}`}
                                className="p-2 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-white/5"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* SECTION: HISTÓRICO DE ALTERAÇÕES (AUDIT LOG) */}
          {section === 'audit' && (
            <div className="space-y-4 max-w-6xl">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#0e1017] border border-white/[0.08]">
                  {(
                    [
                      { key: 'all', label: 'Todos' },
                      { key: 'settings', label: 'Estúdio' },
                      { key: 'work', label: 'Obras' },
                      { key: 'character', label: 'Personagens' },
                      { key: 'article', label: 'Artigos' },
                      { key: 'fatec_project', label: 'Fatec' },
                      { key: 'social_link', label: 'Redes' },
                      { key: 'admin', label: 'Admins' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setAuditEntityFilter(f.key)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        auditEntityFilter === f.key
                          ? 'bg-purple-600 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <span className="text-xs text-zinc-400 font-mono tabular-nums">
                  {filteredAuditLogs.length} registro(s)
                </span>
              </div>

              {filteredAuditLogs.length === 0 ? (
                <div className="p-10 text-center rounded-xl bg-[#0e1017] border border-white/[0.08] space-y-2">
                  <History className="w-8 h-8 text-zinc-500 mx-auto" />
                  <p className="text-sm text-zinc-300 font-medium">
                    Nenhum registro de auditoria encontrado.
                  </p>
                  <p className="text-xs text-zinc-500 max-w-md mx-auto">
                    Todas as criações, edições, mudanças de visibilidade e exclusões ficam registradas automaticamente aqui.
                  </p>
                </div>
              ) : (
                <div className="rounded-xl bg-[#0e1017] border border-white/[0.08] overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-zinc-400 bg-white/[0.02]">
                          <th className="py-3 px-4 font-medium">Data / Hora</th>
                          <th className="py-3 px-4 font-medium">Administrador</th>
                          <th className="py-3 px-4 font-medium">Ação</th>
                          <th className="py-3 px-4 font-medium">Tipo</th>
                          <th className="py-3 px-4 font-medium">Item Modificado</th>
                          <th className="py-3 px-4 font-medium">Detalhes</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {filteredAuditLogs.map((log) => {
                          const actionMeta = AUDIT_ACTION_META[log.action];
                          return (
                            <tr key={log.id} className="hover:bg-white/[0.02] transition-colors">
                              <td className="py-3 px-4 font-mono tabular-nums text-zinc-400 whitespace-nowrap">
                                {formatDate(log.createdAt)}
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span className="text-zinc-100 font-medium block">
                                  {log.actorName}
                                </span>
                                <span className="text-[11px] text-zinc-500">{log.actorEmail}</span>
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap">
                                <span className={`font-semibold ${actionMeta.className}`}>
                                  {actionMeta.label}
                                </span>
                              </td>
                              <td className="py-3 px-4 whitespace-nowrap text-zinc-300">
                                {AUDIT_ENTITY_LABELS[log.entityType] || log.entityType}
                              </td>
                              <td className="py-3 px-4">
                                <span className="text-white font-medium block">
                                  {log.entityTitle}
                                </span>
                                <span className="text-[11px] font-mono text-zinc-500">
                                  {log.entityId}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-zinc-400 max-w-xs">
                                {log.details || '—'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* SECTION: PROPOSTAS */}
          {section === 'proposals' && (
            <div className="space-y-3 max-w-4xl">
              {proposals.length === 0 ? (
                <div className="p-10 text-center rounded-xl bg-[#0e1017] border border-white/[0.08] text-sm text-zinc-400">
                  Nenhuma proposta recebida ainda.
                </div>
              ) : (
                proposals.map((prop) => (
                  <div
                    key={prop.id}
                    className="p-5 rounded-xl bg-[#0e1017] border border-white/[0.08] space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                          <span className="font-bold text-white text-sm">{prop.senderName}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-purple-300">{prop.senderEmail}</span>
                          <span aria-hidden="true">·</span>
                          <span>{prop.proposalType}</span>
                        </div>
                        <span className="text-[11px] text-zinc-500 font-mono tabular-nums block mt-0.5">
                          Enviado em {formatDate(prop.createdAt)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <select
                          value={prop.status}
                          onChange={(e) =>
                            handleStatusChange(prop.id, e.target.value as ProposalStatus)
                          }
                          aria-label={`Status da proposta de ${prop.senderName}`}
                          className="px-2.5 py-1.5 rounded-lg bg-[#08090d] border border-white/15 text-xs text-white focus:outline-none focus:border-purple-400"
                        >
                          <option value="nova">Nova</option>
                          <option value="em_analise">Em Análise</option>
                          <option value="respondida">Respondida</option>
                        </select>

                        <button
                          type="button"
                          onClick={() => deleteProposal(prop.id)}
                          aria-label="Excluir proposta"
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-white/5 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line">
                      {prop.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          )}

          {/* SECTION: INSCRITOS */}
          {section === 'subscribers' && (
            <div className="space-y-4 max-w-4xl">
              {subscribers.length > 0 && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleCopyAllEmails}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-200 border border-white/10 transition-colors"
                  >
                    {copiedEmails ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Lista Copiada</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copiar Todos os E-mails</span>
                      </>
                    )}
                  </button>
                </div>
              )}

              {subscribers.length === 0 ? (
                <div className="p-10 text-center rounded-xl bg-[#0e1017] border border-white/[0.08] text-sm text-zinc-400">
                  Nenhum e-mail cadastrado ainda.
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06] rounded-xl bg-[#0e1017] border border-white/[0.08] overflow-hidden">
                  {subscribers.map((sub) => (
                    <div
                      key={sub.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-4 text-sm"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Mail className="w-4 h-4 text-purple-400 shrink-0" />
                        <div className="min-w-0">
                          <p className="text-white font-medium truncate">{sub.email}</p>
                          <p className="text-xs text-zinc-500 font-mono tabular-nums">
                            {formatDate(sub.createdAt)} · {sub.source}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => deleteSubscriber(sub.id)}
                        aria-label={`Remover ${sub.email}`}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-white/5 transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION: COMENTÁRIOS */}
          {section === 'comments' && (
            <div className="space-y-3 max-w-4xl">
              {comments.length === 0 ? (
                <div className="p-10 text-center rounded-xl bg-[#0e1017] border border-white/[0.08] text-sm text-zinc-400">
                  Nenhum comentário registrado ainda.
                </div>
              ) : (
                comments.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-xl bg-[#0e1017] border border-white/[0.08] flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                        <MessageSquare className="w-3.5 h-3.5 text-purple-400" />
                        <span className="font-bold text-white">{c.authorName}</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-0.5 text-amber-400 font-mono tabular-nums">
                          <Star className="w-3 h-3 fill-amber-400" />
                          {c.rating}/5
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{formatDate(c.createdAt)}</span>
                      </div>
                      <p className="text-sm text-zinc-200">{c.content}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteWorkComment(c.id)}
                      aria-label="Excluir comentário"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-red-400 hover:bg-white/5 transition-colors shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* SLIDE-OVER EDITOR: WORK */}
      {isWorkFormOpen && (
        <div
          className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex justify-end"
          onClick={() => setIsWorkFormOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#0d0e15] border-l border-white/10 h-full overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="font-cinzel text-lg font-bold text-white">
                {editingWorkId ? 'Editar Obra' : 'Adicionar Nova Obra'}
              </h2>
              <button
                type="button"
                onClick={() => setIsWorkFormOpen(false)}
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveWork} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-200">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Título da Obra *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={140}
                  value={workForm.title}
                  onChange={(e) => setWorkForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Ex: A Última Lâmina — Capítulo 2"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Slug / ID no Firestore
                  </label>
                  <input
                    type="text"
                    disabled={Boolean(editingWorkId)}
                    maxLength={80}
                    value={editingWorkId || workForm.id}
                    onChange={(e) => setWorkForm((f) => ({ ...f, id: e.target.value }))}
                    placeholder={slugifyStudioId(workForm.title || 'nova-obra')}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-zinc-200 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Título em Japonês
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={workForm.japaneseTitle}
                    onChange={(e) => setWorkForm((f) => ({ ...f, japaneseTitle: e.target.value }))}
                    placeholder="最後の刃"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Status *
                  </label>
                  <select
                    value={workForm.status}
                    onChange={(e) =>
                      setWorkForm((f) => ({ ...f, status: e.target.value as WorkStatus }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  >
                    {WORK_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Ordem de Exibição
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={workForm.displayOrder}
                    onChange={(e) =>
                      setWorkForm((f) => ({ ...f, displayOrder: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm font-mono tabular-nums text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Categoria *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={workForm.category}
                    onChange={(e) => setWorkForm((f) => ({ ...f, category: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Etapa de Produção
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={workForm.stage}
                    onChange={(e) => setWorkForm((f) => ({ ...f, stage: e.target.value }))}
                    placeholder="Ex: Planejamento de Roteiro"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Frase de Destaque (Tagline)
                </label>
                <input
                  type="text"
                  maxLength={220}
                  value={workForm.tagline}
                  onChange={(e) => setWorkForm((f) => ({ ...f, tagline: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Sinopse * ({workForm.synopsis.length}/2500)
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  maxLength={2500}
                  value={workForm.synopsis}
                  onChange={(e) => setWorkForm((f) => ({ ...f, synopsis: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Gêneros (separados por vírgula, máx. 8)
                </label>
                <input
                  type="text"
                  value={workForm.genresText}
                  onChange={(e) => setWorkForm((f) => ({ ...f, genresText: e.target.value }))}
                  placeholder="Dark Fantasy, Ação, Romance"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Imagem de Capa (URL ou caminho local)
                </label>
                <div className="flex gap-3 items-start">
                  <div className="flex-1">
                    <input
                      type="text"
                      maxLength={500}
                      value={workForm.coverImage}
                      onChange={(e) => setWorkForm((f) => ({ ...f, coverImage: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-white"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {QUICK_IMAGE_PRESETS.slice(0, 4).map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => setWorkForm((f) => ({ ...f, coverImage: preset.url }))}
                          className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] text-zinc-300 border border-white/10"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {workForm.coverImage && (
                    <img
                      src={workForm.coverImage}
                      alt="Prévia da capa"
                      className="w-16 h-20 rounded-lg object-cover border border-white/15 shrink-0 bg-black"
                    />
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={workForm.published}
                  onChange={(e) => setWorkForm((f) => ({ ...f, published: e.target.checked }))}
                  className="w-4 h-4 accent-purple-600"
                />
                <span>Publicar visivelmente no site</span>
              </label>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewItem({
                      kind: 'work',
                      title: workForm.title || 'Prévia da Obra',
                      japaneseTitle: workForm.japaneseTitle,
                      category: workForm.category,
                      status: workForm.status,
                      stage: workForm.stage,
                      tagline: workForm.tagline,
                      synopsis: workForm.synopsis,
                      coverImage: workForm.coverImage,
                      genres: workForm.genresText.split(',').map((g) => g.trim()).filter(Boolean),
                      published: workForm.published,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-200 border border-white/15"
                >
                  <Eye className="w-3.5 h-3.5 text-purple-300" />
                  <span>Visualizar</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsWorkFormOpen(false)}
                    className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-gradient-to-r from-red-600 to-purple-700 hover:from-red-500 hover:to-purple-600 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSaving ? 'Salvando...' : 'Salvar Obra'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SLIDE-OVER EDITOR: CHARACTER */}
      {isCharacterFormOpen && (
        <div
          className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex justify-end"
          onClick={() => setIsCharacterFormOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#0d0e15] border-l border-white/10 h-full overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="font-cinzel text-lg font-bold text-white">
                {editingCharacterId ? 'Editar Personagem' : 'Adicionar Novo Personagem'}
              </h2>
              <button
                type="button"
                onClick={() => setIsCharacterFormOpen(false)}
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCharacter} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-200">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Nome do Personagem *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={characterForm.name}
                  onChange={(e) => setCharacterForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Ex: Yuuto (ユット)"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Slug / ID no Firestore
                  </label>
                  <input
                    type="text"
                    disabled={Boolean(editingCharacterId)}
                    maxLength={80}
                    value={editingCharacterId || characterForm.id}
                    onChange={(e) => setCharacterForm((f) => ({ ...f, id: e.target.value }))}
                    placeholder={slugifyStudioId(characterForm.name || 'personagem')}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-zinc-200 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Nome / Título em Japonês
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={characterForm.japaneseName}
                    onChange={(e) =>
                      setCharacterForm((f) => ({ ...f, japaneseName: e.target.value }))
                    }
                    placeholder="白き鎧の戦士"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Obra Vinculada *
                  </label>
                  <select
                    value={characterForm.workId}
                    onChange={(e) => setCharacterForm((f) => ({ ...f, workId: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  >
                    {workOptions.map((wo) => (
                      <option key={wo.id} value={wo.id}>
                        {wo.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Ordem no Elenco
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={characterForm.displayOrder}
                    onChange={(e) =>
                      setCharacterForm((f) => ({ ...f, displayOrder: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm font-mono tabular-nums text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Papel na Trama *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={160}
                  value={characterForm.role}
                  onChange={(e) => setCharacterForm((f) => ({ ...f, role: e.target.value }))}
                  placeholder="Ex: Protagonista · Guerreiro do Brasão Vermelho"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Biografia / Descrição * ({characterForm.description.length}/1500)
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  maxLength={1500}
                  value={characterForm.description}
                  onChange={(e) =>
                    setCharacterForm((f) => ({ ...f, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Características (separadas por vírgula, máx. 10)
                </label>
                <input
                  type="text"
                  value={characterForm.traitsText}
                  onChange={(e) =>
                    setCharacterForm((f) => ({ ...f, traitsText: e.target.value }))
                  }
                  placeholder="Armadura prateada, Espadachim, Lealdade"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Imagem do Personagem (URL ou caminho local)
                </label>
                <div className="flex gap-3 items-start">
                  <div className="flex-1">
                    <input
                      type="text"
                      maxLength={500}
                      value={characterForm.imageUrl}
                      onChange={(e) =>
                        setCharacterForm((f) => ({ ...f, imageUrl: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-white"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {QUICK_IMAGE_PRESETS.slice(4, 8).map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() =>
                            setCharacterForm((f) => ({ ...f, imageUrl: preset.url }))
                          }
                          className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] text-zinc-300 border border-white/10"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {characterForm.imageUrl && (
                    <img
                      src={characterForm.imageUrl}
                      alt="Prévia personagem"
                      className="w-16 h-16 rounded-xl object-cover border border-white/15 shrink-0 bg-black"
                    />
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={characterForm.published}
                  onChange={(e) =>
                    setCharacterForm((f) => ({ ...f, published: e.target.checked }))
                  }
                  className="w-4 h-4 accent-purple-600"
                />
                <span>Publicar visivelmente no elenco</span>
              </label>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewItem({
                      kind: 'character',
                      name: characterForm.name || 'Prévia do Personagem',
                      japaneseName: characterForm.japaneseName,
                      role: characterForm.role,
                      description: characterForm.description,
                      imageUrl: characterForm.imageUrl,
                      traits: characterForm.traitsText.split(',').map((t) => t.trim()).filter(Boolean),
                      published: characterForm.published,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-200 border border-white/15"
                >
                  <Eye className="w-3.5 h-3.5 text-purple-300" />
                  <span>Visualizar</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsCharacterFormOpen(false)}
                    className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-gradient-to-r from-red-600 to-purple-700 hover:from-red-500 hover:to-purple-600 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSaving ? 'Salvando...' : 'Salvar Personagem'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SLIDE-OVER EDITOR: ARTICLE */}
      {isArticleFormOpen && (
        <div
          className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex justify-end"
          onClick={() => setIsArticleFormOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#0d0e15] border-l border-white/10 h-full overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="font-cinzel text-lg font-bold text-white">
                {editingArticleId ? 'Editar Artigo' : 'Publicar Novo Artigo'}
              </h2>
              <button
                type="button"
                onClick={() => setIsArticleFormOpen(false)}
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveArticle} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-200">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Título do Artigo *
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={160}
                  value={articleForm.title}
                  onChange={(e) => setArticleForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Ex: Bastidores da Arte de Sombras do Sangue"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Slug / ID no Firestore
                  </label>
                  <input
                    type="text"
                    disabled={Boolean(editingArticleId)}
                    maxLength={80}
                    value={editingArticleId || articleForm.id}
                    onChange={(e) => setArticleForm((f) => ({ ...f, id: e.target.value }))}
                    placeholder={slugifyStudioId(articleForm.title || 'novo-artigo')}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-zinc-200 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Categoria *
                  </label>
                  <select
                    value={articleForm.category}
                    onChange={(e) =>
                      setArticleForm((f) => ({
                        ...f,
                        category: e.target.value as ArticleCategory,
                      }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  >
                    {ARTICLE_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Subtítulo
                </label>
                <input
                  type="text"
                  maxLength={220}
                  value={articleForm.subtitle}
                  onChange={(e) => setArticleForm((f) => ({ ...f, subtitle: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Autor *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={articleForm.authorName}
                    onChange={(e) => setArticleForm((f) => ({ ...f, authorName: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Tempo de Leitura (min)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={120}
                    value={articleForm.readTimeMinutes}
                    onChange={(e) =>
                      setArticleForm((f) => ({ ...f, readTimeMinutes: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm font-mono tabular-nums text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Resumo * ({articleForm.summary.length}/500)
                </label>
                <textarea
                  rows={2}
                  required
                  minLength={10}
                  maxLength={500}
                  value={articleForm.summary}
                  onChange={(e) => setArticleForm((f) => ({ ...f, summary: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Conteúdo Completo * ({articleForm.content.length}/8000)
                </label>
                <textarea
                  rows={6}
                  required
                  minLength={20}
                  maxLength={8000}
                  value={articleForm.content}
                  onChange={(e) => setArticleForm((f) => ({ ...f, content: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Tags (separadas por vírgula, máx. 8)
                </label>
                <input
                  type="text"
                  value={articleForm.tagsText}
                  onChange={(e) => setArticleForm((f) => ({ ...f, tagsText: e.target.value }))}
                  placeholder="Bastidores, HQ, Dark Fantasy"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Imagem de Capa (URL ou caminho local)
                </label>
                <div className="flex gap-3 items-start">
                  <div className="flex-1">
                    <input
                      type="text"
                      maxLength={500}
                      value={articleForm.coverImage}
                      onChange={(e) =>
                        setArticleForm((f) => ({ ...f, coverImage: e.target.value }))
                      }
                      className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-white"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {QUICK_IMAGE_PRESETS.slice(0, 4).map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() =>
                            setArticleForm((f) => ({ ...f, coverImage: preset.url }))
                          }
                          className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] text-zinc-300 border border-white/10"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {articleForm.coverImage && (
                    <img
                      src={articleForm.coverImage}
                      alt="Prévia capa artigo"
                      className="w-20 h-14 rounded-lg object-cover border border-white/15 shrink-0 bg-black"
                    />
                  )}
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={articleForm.published}
                  onChange={(e) =>
                    setArticleForm((f) => ({ ...f, published: e.target.checked }))
                  }
                  className="w-4 h-4 accent-purple-600"
                />
                <span>Publicar visivelmente no site</span>
              </label>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewItem({
                      kind: 'article',
                      title: articleForm.title || 'Prévia do Artigo',
                      subtitle: articleForm.subtitle,
                      category: articleForm.category,
                      summary: articleForm.summary,
                      content: articleForm.content,
                      coverImage: articleForm.coverImage,
                      authorName: articleForm.authorName,
                      readTimeMinutes: articleForm.readTimeMinutes,
                      tags: articleForm.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
                      published: articleForm.published,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-200 border border-white/15"
                >
                  <Eye className="w-3.5 h-3.5 text-purple-300" />
                  <span>Visualizar</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsArticleFormOpen(false)}
                    className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-gradient-to-r from-red-600 to-purple-700 hover:from-red-500 hover:to-purple-600 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSaving ? 'Salvando...' : 'Salvar Artigo'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SLIDE-OVER EDITOR: FATEC PROJECT */}
      {isFatecFormOpen && (
        <div
          className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex justify-end"
          onClick={() => setIsFatecFormOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#0d0e15] border-l border-white/10 h-full overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="font-cinzel text-lg font-bold text-white">
                {editingFatecId ? 'Editar Projeto Fatec Jaú' : 'Novo Projeto Fatec Jaú'}
              </h2>
              <button
                type="button"
                onClick={() => setIsFatecFormOpen(false)}
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFatec} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-200">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Título do Projeto *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={180}
                  value={fatecForm.title}
                  onChange={(e) => setFatecForm((f) => ({ ...f, title: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Slug / ID no Firestore
                  </label>
                  <input
                    type="text"
                    disabled={Boolean(editingFatecId)}
                    maxLength={80}
                    value={editingFatecId || fatecForm.id}
                    onChange={(e) => setFatecForm((f) => ({ ...f, id: e.target.value }))}
                    placeholder={slugifyStudioId(fatecForm.title || 'projeto-fatec')}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-zinc-200 disabled:opacity-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Ordem de Exibição
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={fatecForm.displayOrder}
                    onChange={(e) =>
                      setFatecForm((f) => ({ ...f, displayOrder: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm font-mono tabular-nums text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Categoria / Disciplina Principal *
                </label>
                <select
                  value={fatecForm.category}
                  onChange={(e) =>
                    setFatecForm((f) => ({
                      ...f,
                      category: e.target.value as FatecSubject,
                      subject: f.subject === f.category ? e.target.value : f.subject,
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                >
                  {FATEC_SUBJECT_LIST.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Matéria Específica
                  </label>
                  <input
                    type="text"
                    maxLength={140}
                    value={fatecForm.subject}
                    onChange={(e) => setFatecForm((f) => ({ ...f, subject: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Professor(a) / Ano
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={120}
                      value={fatecForm.professor}
                      onChange={(e) => setFatecForm((f) => ({ ...f, professor: e.target.value }))}
                      placeholder="Professor(a)"
                      className="flex-1 px-3 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs text-white"
                    />
                    <input
                      type="text"
                      maxLength={40}
                      value={fatecForm.date}
                      onChange={(e) => setFatecForm((f) => ({ ...f, date: e.target.value }))}
                      placeholder="2025"
                      className="w-20 px-2.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Subtítulo</label>
                <input
                  type="text"
                  maxLength={240}
                  value={fatecForm.subtitle}
                  onChange={(e) => setFatecForm((f) => ({ ...f, subtitle: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Descrição Completa * ({fatecForm.description.length}/3000)
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={10}
                  maxLength={3000}
                  value={fatecForm.description}
                  onChange={(e) => setFatecForm((f) => ({ ...f, description: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Destaques (1 por linha)
                </label>
                <textarea
                  rows={3}
                  value={fatecForm.highlightsText}
                  onChange={(e) =>
                    setFatecForm((f) => ({ ...f, highlightsText: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs text-white resize-y"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Tecnologias (separadas por vírgula)
                </label>
                <input
                  type="text"
                  value={fatecForm.technologiesText}
                  onChange={(e) =>
                    setFatecForm((f) => ({ ...f, technologiesText: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Imagem / Diagrama Principal (URL ou caminho local)
                </label>
                <div className="flex gap-3 items-start">
                  <input
                    type="text"
                    maxLength={500}
                    value={fatecForm.diagramImage}
                    onChange={(e) =>
                      setFatecForm((f) => ({ ...f, diagramImage: e.target.value }))
                    }
                    className="flex-1 px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-white"
                  />
                  {fatecForm.diagramImage && (
                    <img
                      src={fatecForm.diagramImage}
                      alt="Prévia diagrama"
                      className="w-16 h-12 rounded-lg object-cover border border-white/15 shrink-0 bg-black"
                    />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Caminho do PDF (opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={500}
                    value={fatecForm.pdfPath}
                    onChange={(e) => setFatecForm((f) => ({ ...f, pdfPath: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Link do GitHub (opcional)
                  </label>
                  <input
                    type="text"
                    maxLength={500}
                    value={fatecForm.githubUrl}
                    onChange={(e) => setFatecForm((f) => ({ ...f, githubUrl: e.target.value }))}
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-white"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={fatecForm.published}
                  onChange={(e) => setFatecForm((f) => ({ ...f, published: e.target.checked }))}
                  className="w-4 h-4 accent-blue-600"
                />
                <span>Publicar visivelmente na aba Fatec Jaú</span>
              </label>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewItem({
                      kind: 'fatec',
                      title: fatecForm.title || 'Prévia Projeto Fatec',
                      subtitle: fatecForm.subtitle,
                      category: fatecForm.category,
                      subject: fatecForm.subject,
                      professor: fatecForm.professor,
                      author: fatecForm.author,
                      institution: fatecForm.institution,
                      description: fatecForm.description,
                      diagramImage: fatecForm.diagramImage,
                      technologies: fatecForm.technologiesText
                        .split(',')
                        .map((t) => t.trim())
                        .filter(Boolean),
                      highlights: fatecForm.highlightsText
                        .split('\n')
                        .map((h) => h.trim())
                        .filter(Boolean),
                      githubUrl: fatecForm.githubUrl,
                      pdfPath: fatecForm.pdfPath,
                      date: fatecForm.date,
                      published: fatecForm.published,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-200 border border-white/15"
                >
                  <Eye className="w-3.5 h-3.5 text-blue-300" />
                  <span>Visualizar</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsFatecFormOpen(false)}
                    className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSaving ? 'Salvando...' : 'Salvar Projeto'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SLIDE-OVER EDITOR: SOCIAL LINK */}
      {isSocialFormOpen && (
        <div
          className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex justify-end"
          onClick={() => setIsSocialFormOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#0d0e15] border-l border-white/10 h-full overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="font-cinzel text-lg font-bold text-white">
                {editingSocialId ? 'Editar Rede Social' : 'Nova Rede Social'}
              </h2>
              <button
                type="button"
                onClick={() => setIsSocialFormOpen(false)}
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSocial} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-200">
                  {formError}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Nome de Exibição *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={socialForm.name}
                  onChange={(e) => setSocialForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Ex: Instagram Oficial Tomoshi Works"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Plataforma *
                  </label>
                  <select
                    value={socialForm.platform}
                    onChange={(e) =>
                      setSocialForm((f) => ({ ...f, platform: e.target.value as SocialPlatform }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  >
                    {SOCIAL_PLATFORMS.map((plat) => (
                      <option key={plat} value={plat}>
                        {plat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    Seção na Aba Redes Sociais *
                  </label>
                  <select
                    value={socialForm.group}
                    onChange={(e) =>
                      setSocialForm((f) => ({ ...f, group: e.target.value as SocialGroup }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                  >
                    {SOCIAL_GROUPS.map((grp) => (
                      <option key={grp} value={grp}>
                        {SOCIAL_GROUP_LABELS[grp]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">
                    @Handle / Identificador *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={1}
                    maxLength={100}
                    value={socialForm.handle}
                    onChange={(e) => setSocialForm((f) => ({ ...f, handle: e.target.value }))}
                    placeholder="@tomoshi_works"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm font-mono text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300 mb-1">Ordem</label>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={socialForm.displayOrder}
                    onChange={(e) =>
                      setSocialForm((f) => ({ ...f, displayOrder: Number(e.target.value) }))
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm font-mono tabular-nums text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  URL Completa (https://...) *
                </label>
                <input
                  type="url"
                  required
                  maxLength={500}
                  value={socialForm.url}
                  onChange={(e) => setSocialForm((f) => ({ ...f, url: e.target.value }))}
                  placeholder="https://www.instagram.com/..."
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Texto do Botão (CTA) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={socialForm.ctaText}
                  onChange={(e) => setSocialForm((f) => ({ ...f, ctaText: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Descrição ({socialForm.description.length}/400)
                </label>
                <textarea
                  rows={3}
                  maxLength={400}
                  value={socialForm.description}
                  onChange={(e) =>
                    setSocialForm((f) => ({ ...f, description: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={socialForm.published}
                  onChange={(e) => setSocialForm((f) => ({ ...f, published: e.target.checked }))}
                  className="w-4 h-4 accent-pink-600"
                />
                <span>Exibir publicamente na aba Redes Sociais e Rodapé</span>
              </label>

              <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewItem({
                      kind: 'social',
                      name: socialForm.name || 'Prévia Rede Social',
                      platform: socialForm.platform,
                      group: socialForm.group,
                      url: socialForm.url,
                      handle: socialForm.handle,
                      description: socialForm.description,
                      ctaText: socialForm.ctaText,
                      published: socialForm.published,
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-200 border border-white/15"
                >
                  <Eye className="w-3.5 h-3.5 text-pink-300" />
                  <span>Visualizar</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsSocialFormOpen(false)}
                    className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-300"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-gradient-to-r from-pink-600 to-purple-700 hover:from-pink-500 hover:to-purple-600 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSaving ? 'Salvando...' : 'Salvar Rede Social'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* SLIDE-OVER EDITOR: ADMIN RBAC */}
      {isAdminFormOpen && (
        <div
          className="fixed inset-0 z-[105] bg-black/75 backdrop-blur-xs flex justify-end"
          onClick={() => setIsAdminFormOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#0d0e15] border-l border-white/10 h-full overflow-y-auto p-6 space-y-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <h2 className="font-cinzel text-lg font-bold text-white">
                {editingAdminUid ? 'Editar Administrador' : 'Autorizar Novo Administrador'}
              </h2>
              <button
                type="button"
                onClick={() => setIsAdminFormOpen(false)}
                className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdminUser} className="space-y-4">
              {formError && (
                <div className="p-3 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-200">
                  {formError}
                </div>
              )}

              <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-zinc-300 leading-relaxed">
                Para autorizar outro administrador, peça que a pessoa faça login uma vez pelo Google no site para obter o <strong>UID do Firebase Auth</strong> e preencha abaixo.
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  UID do Firebase Authentication *
                </label>
                <input
                  type="text"
                  required
                  disabled={Boolean(editingAdminUid)}
                  maxLength={128}
                  value={editingAdminUid || adminForm.uid}
                  onChange={(e) => setAdminForm((f) => ({ ...f, uid: e.target.value }))}
                  placeholder="Ex: xK9aB2..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-xs font-mono text-white disabled:opacity-50"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  E-mail da Conta Google *
                </label>
                <input
                  type="email"
                  required
                  maxLength={160}
                  value={adminForm.email}
                  onChange={(e) => setAdminForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="admin@exemplo.com"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">
                  Nome de Exibição *
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={adminForm.displayName}
                  onChange={(e) => setAdminForm((f) => ({ ...f, displayName: e.target.value }))}
                  placeholder="Nome do Administrador"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1">Função</label>
                <select
                  value={adminForm.role}
                  onChange={(e) =>
                    setAdminForm((f) => ({ ...f, role: e.target.value as AdminRole }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#07080c] border border-white/15 text-sm text-white"
                >
                  <option value="admin">Administrador (CMS completo)</option>
                  <option value="owner">Proprietário (Owner)</option>
                </select>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-zinc-200 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={adminForm.active}
                  onChange={(e) => setAdminForm((f) => ({ ...f, active: e.target.checked }))}
                  className="w-4 h-4 accent-emerald-600"
                />
                <span>Acesso administrativo ativo</span>
              </label>

              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAdminFormOpen(false)}
                  className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-zinc-300"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 text-xs font-semibold text-white disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isSaving ? 'Salvando...' : 'Salvar Administrador'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* LIVE PREVIEW MODAL ("VISUALIZAR") */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pré-visualização do Conteúdo"
          className="fixed inset-0 z-[120] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-[#0e1017] border border-purple-500/40 shadow-2xl overflow-hidden my-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-[#0a0b10]">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-300">
                <Eye className="w-4 h-4" />
                <span>Pré-visualização no Site Público</span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Fechar pré-visualização"
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
              {previewItem.kind === 'work' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-5">
                    {previewItem.coverImage && (
                      <img
                        src={previewItem.coverImage}
                        alt={previewItem.title}
                        className="w-36 h-52 object-cover rounded-xl border border-white/15 shrink-0 bg-black mx-auto sm:mx-0"
                      />
                    )}
                    <div className="space-y-2">
                      <span className="inline-block px-2.5 py-0.5 rounded bg-red-600/20 border border-red-500/40 text-[11px] font-semibold text-red-300">
                        {previewItem.status} · {previewItem.published ? 'Publicado' : 'Rascunho'}
                      </span>
                      <h3 className="font-cinzel text-2xl font-bold text-white">
                        {previewItem.title}
                      </h3>
                      {previewItem.japaneseTitle && (
                        <p className="font-kanji text-sm text-purple-300">
                          {previewItem.japaneseTitle}
                        </p>
                      )}
                      {previewItem.tagline && (
                        <p className="font-serif italic text-sm text-zinc-300">
                          &ldquo;{previewItem.tagline}&rdquo;
                        </p>
                      )}
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {previewItem.genres.map((g) => (
                          <span
                            key={g}
                            className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] text-zinc-300"
                          >
                            {g}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
                    {previewItem.synopsis}
                  </p>
                </div>
              )}

              {previewItem.kind === 'character' && (
                <div className="flex flex-col sm:flex-row gap-5">
                  {previewItem.imageUrl && (
                    <img
                      src={previewItem.imageUrl}
                      alt={previewItem.name}
                      className="w-40 h-48 object-cover rounded-xl border border-white/15 shrink-0 bg-black mx-auto sm:mx-0"
                    />
                  )}
                  <div className="space-y-2.5">
                    <span className="inline-block px-2.5 py-0.5 rounded bg-purple-600/20 border border-purple-500/40 text-[11px] font-semibold text-purple-300">
                      {previewItem.published ? 'Publicado no Elenco' : 'Rascunho'}
                    </span>
                    <h3 className="font-cinzel text-2xl font-bold text-white">
                      {previewItem.name}
                    </h3>
                    {previewItem.japaneseName && (
                      <p className="font-kanji text-xs text-zinc-400">{previewItem.japaneseName}</p>
                    )}
                    <p className="text-xs font-semibold text-red-300">{previewItem.role}</p>
                    <p className="text-sm text-zinc-300 leading-relaxed">
                      {previewItem.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {previewItem.traits.map((t) => (
                        <span
                          key={t}
                          className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] text-zinc-300"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {previewItem.kind === 'article' && (
                <div className="space-y-4">
                  {previewItem.coverImage && (
                    <img
                      src={previewItem.coverImage}
                      alt={previewItem.title}
                      className="w-full h-48 object-cover rounded-xl border border-white/15 bg-black"
                    />
                  )}
                  <div className="flex items-center gap-2 text-xs text-zinc-400">
                    <span className="text-purple-300 font-semibold">{previewItem.category}</span>
                    <span>·</span>
                    <span>{previewItem.readTimeMinutes} min</span>
                    <span>·</span>
                    <span>{previewItem.authorName}</span>
                  </div>
                  <h3 className="font-cinzel text-2xl font-bold text-white">{previewItem.title}</h3>
                  {previewItem.subtitle && (
                    <p className="text-sm text-zinc-400">{previewItem.subtitle}</p>
                  )}
                  <p className="text-sm text-zinc-200 leading-relaxed whitespace-pre-line border-t border-white/10 pt-3">
                    {previewItem.content || previewItem.summary}
                  </p>
                </div>
              )}

              {previewItem.kind === 'settings' && (
                <div className="space-y-5">
                  <div className="relative rounded-2xl overflow-hidden border border-white/15 p-6 text-center space-y-2 bg-black">
                    {previewItem.data.heroCoverImage && (
                      <img
                        src={previewItem.data.heroCoverImage}
                        alt="Capa Hero"
                        className="absolute inset-0 w-full h-full object-cover opacity-30"
                      />
                    )}
                    <div className="relative z-10 space-y-2">
                      <span className="inline-block px-3 py-1 rounded-full bg-red-950/80 border border-red-500/50 text-[11px] font-semibold text-red-200">
                        {previewItem.data.heroBannerSubtitle} · {previewItem.data.heroBannerTitle}
                      </span>
                      <h3 className="font-cinzel text-3xl font-bold text-white">
                        {previewItem.data.name}
                      </h3>
                      <p className="font-serif italic text-sm text-purple-300">
                        {previewItem.data.tagline}
                      </p>
                      <p className="text-xs text-zinc-300 max-w-lg mx-auto">
                        {previewItem.data.heroDescription}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 rounded-xl bg-[#090a0f] border border-white/10 flex flex-col sm:flex-row gap-4 items-center">
                    {previewItem.data.creatorImage && (
                      <img
                        src={previewItem.data.creatorImage}
                        alt={previewItem.data.creator}
                        className="w-20 h-24 rounded-lg object-cover border border-cyan-400/30 shrink-0"
                      />
                    )}
                    <div className="space-y-1.5">
                      <h4 className="font-cinzel text-lg font-bold text-white">
                        {previewItem.data.aboutTitle}
                      </h4>
                      <p className="text-xs font-semibold text-cyan-300">
                        {previewItem.data.bioLine1}
                      </p>
                      <p className="text-xs text-zinc-300 italic">
                        &ldquo;{previewItem.data.aboutText}&rdquo;
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {previewItem.kind === 'fatec' && (
                <div className="space-y-4">
                  {previewItem.diagramImage && (
                    <img
                      src={previewItem.diagramImage}
                      alt={previewItem.title}
                      className="w-full max-h-56 object-contain rounded-xl border border-white/15 bg-black"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-blue-300">
                    <span>{previewItem.subject}</span>
                    <span>·</span>
                    <span className="text-zinc-400">
                      {previewItem.institution} {previewItem.date ? `(${previewItem.date})` : ''}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-white">{previewItem.title}</h3>
                  {previewItem.subtitle && (
                    <p className="text-xs text-zinc-400">{previewItem.subtitle}</p>
                  )}
                  <p className="text-sm text-zinc-300 leading-relaxed">{previewItem.description}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {previewItem.technologies.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[11px] text-zinc-300"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {previewItem.kind === 'social' && (
                <div className="p-6 rounded-2xl bg-[#13111c] border border-pink-500/30 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-full bg-pink-950/60 border border-pink-600/40 text-xs font-semibold text-pink-300">
                      {previewItem.platform} · {SOCIAL_GROUP_LABELS[previewItem.group]}
                    </span>
                    <span className="font-mono text-xs text-zinc-400">{previewItem.handle}</span>
                  </div>
                  <h3 className="font-cinzel text-xl font-bold text-white">{previewItem.name}</h3>
                  <p className="text-sm text-zinc-300 leading-relaxed">{previewItem.description}</p>
                  <a
                    href={previewItem.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-pink-600/25 border border-pink-500/40 text-xs font-semibold text-pink-100"
                  >
                    <span>{previewItem.ctaText}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-white/10 bg-[#0a0b10] flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
              >
                Fechar Pré-visualização
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
