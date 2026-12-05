/**
 * Security Rules Verification Suite (Phase 0 TDD — Dirty Dozen Payloads)
 * Designed for @firebase/rules-unit-testing against Firestore Emulator.
 */
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  collection,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import * as fs from 'fs';

let testEnv: RulesTestEnvironment;

const validPreferences = (uid: string) => ({
  uid,
  fontScale: 100,
  highContrast: false,
  lightReadingMode: false,
  dyslexicSpacing: false,
  reduceMotion: false,
  highlightFocus: false,
  grayscale: false,
  readingGuide: false,
  vlibrasEnabled: false,
  speechRate: 1.0,
  hqLastPage: 0,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

const validBookmark = (uid: string, projectId: string) => ({
  uid,
  projectId,
  projectTitle: 'Modelagem SQL — E-commerce',
  subject: 'Bancos de Dados & SQL',
  note: 'Revisar chaves estrangeiras.',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

const validSubscriber = () => ({
  email: 'leitor@exemplo.com',
  source: 'social_hub',
  createdAt: serverTimestamp(),
});

const validProposal = () => ({
  senderName: 'Estúdio Parceiro',
  senderEmail: 'contato@parceiro.com',
  proposalType: 'Parceria ou Divulgação',
  message: 'Gostaria de propor uma colaboração editorial para divulgação da HQ.',
  status: 'nova',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

const validComment = (uid: string) => ({
  uid,
  authorName: 'Leitor Fã',
  workId: 'ultima-lamina-sombras-do-sangue',
  rating: 5,
  content: 'Arte incrível e história muito envolvente!',
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

const validWork = (id: string, published = true) => ({
  id,
  title: 'A Última Lâmina — Nova Saga',
  japaneseTitle: '最後の刃',
  category: 'HQ / Mangá',
  tagline: 'Fantasia sombria autoral.',
  synopsis: 'Sinopse detalhada com mais de dez caracteres para teste de validação.',
  coverImage: '/assets/manga/page_01.png',
  status: 'Em Desenvolvimento',
  stage: 'Roteiro',
  genres: ['Dark Fantasy', 'Ação'],
  published,
  displayOrder: 1,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

const validCharacter = (id: string, published = true) => ({
  id,
  workId: 'ultima-lamina-sombras-do-sangue',
  name: 'Yuuto',
  japaneseName: 'ユット',
  role: 'Protagonista',
  description: 'Jovem guerreiro sobrevivente da vila de Hayato.',
  imageUrl: '/assets/manga/char_yutto_sombras.png',
  traits: ['Armadura prateada', 'Lealdade'],
  published,
  displayOrder: 1,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

const validArticle = (id: string, published = true) => ({
  id,
  title: 'Bastidores da Produção de Sombras do Sangue',
  subtitle: 'Do rascunho ao leitor web',
  category: 'Bastidores',
  summary: 'Como as 23 páginas da HQ foram estruturadas e finalizadas.',
  content: 'Texto editorial completo explicando o processo criativo e visual da Tomoshi Works.',
  coverImage: '/assets/manga/page_09.png',
  authorName: 'Josué Rodrigues',
  readTimeMinutes: 4,
  tags: ['Bastidores', 'HQ'],
  published,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});

const validAuditLog = (actorUid: string, actorEmail: string) => ({
  actorUid,
  actorEmail,
  actorName: 'Josué Rodrigues',
  entityType: 'work',
  entityId: 'work_pub',
  entityTitle: 'A Última Lâmina — Nova Saga',
  action: 'create',
  details: 'Obra criada no catálogo',
  createdAt: serverTimestamp(),
});

async function runTests() {
  testEnv = await initializeTestEnvironment({
    projectId: 'independent-alliance-d01dl',
    firestore: {
      rules: fs.readFileSync('firestore.rules', 'utf8'),
    },
  });

  const userA = testEnv.authenticatedContext('userA', { email: 'a@example.com', email_verified: true });
  const userB = testEnv.authenticatedContext('userB', { email: 'b@example.com', email_verified: true });
  const admin = testEnv.authenticatedContext('adminUid', {
    email: 'josuerodrigues238239@gmail.com',
    email_verified: true,
  });
  const spoofedAdmin = testEnv.authenticatedContext('spoofUid', {
    email: 'josuerodrigues238239@gmail.com',
    email_verified: false,
  });
  const anon = testEnv.unauthenticatedContext();

  // Baseline valid operations
  await assertSucceeds(setDoc(doc(userA.firestore(), 'users/userA'), validPreferences('userA')));
  await assertSucceeds(setDoc(doc(anon.firestore(), 'subscribers/sub_1'), validSubscriber()));
  await assertSucceeds(setDoc(doc(anon.firestore(), 'proposals/prop_1'), validProposal()));
  await assertSucceeds(setDoc(doc(userA.firestore(), 'comments/comm_1'), validComment('userA')));
  await assertSucceeds(setDoc(doc(admin.firestore(), 'works/work_pub'), validWork('work_pub', true)));
  await assertSucceeds(setDoc(doc(admin.firestore(), 'works/work_draft'), validWork('work_draft', false)));
  await assertSucceeds(setDoc(doc(admin.firestore(), 'characters/char_1'), validCharacter('char_1', true)));
  await assertSucceeds(setDoc(doc(admin.firestore(), 'articles/art_1'), validArticle('art_1', true)));
  await assertSucceeds(
    setDoc(doc(admin.firestore(), 'audit_logs/log_1'), validAuditLog('adminUid', 'josuerodrigues238239@gmail.com'))
  );

  // 1. Unauthenticated / Non-Admin Read of PII & Audit Logs
  await assertFails(getDoc(doc(anon.firestore(), 'subscribers/sub_1')));
  await assertFails(getDocs(collection(userA.firestore(), 'subscribers')));
  await assertFails(getDocs(collection(userA.firestore(), 'proposals')));
  await assertFails(getDocs(collection(userA.firestore(), 'audit_logs')));
  await assertSucceeds(getDocs(collection(admin.firestore(), 'proposals')));
  await assertSucceeds(getDocs(collection(admin.firestore(), 'audit_logs')));

  // 2. Unverified Email Admin Spoof
  await assertFails(getDocs(collection(spoofedAdmin.firestore(), 'proposals')));
  await assertFails(setDoc(doc(spoofedAdmin.firestore(), 'works/work_spoof'), validWork('work_spoof', true)));
  await assertFails(setDoc(doc(spoofedAdmin.firestore(), 'comments/comm_spoof'), validComment('spoofUid')));

  // 3. Cross-Tenant Read & List
  await assertFails(getDoc(doc(userB.firestore(), 'users/userA')));
  await assertFails(getDocs(collection(userB.firestore(), 'users/userA/bookmarks')));

  // 4. Non-Admin CMS Write & Unpublished Draft Scraping
  await assertFails(setDoc(doc(userA.firestore(), 'works/work_unauth'), validWork('work_unauth', true)));
  await assertFails(setDoc(doc(userA.firestore(), 'characters/char_unauth'), validCharacter('char_unauth', true)));
  await assertFails(setDoc(doc(userA.firestore(), 'articles/art_unauth'), validArticle('art_unauth', true)));
  await assertFails(getDoc(doc(anon.firestore(), 'works/work_draft')));
  await assertFails(getDocs(collection(anon.firestore(), 'works')));
  await assertSucceeds(getDocs(query(collection(anon.firestore(), 'works'), where('published', '==', true))));
  await assertSucceeds(getDocs(collection(admin.firestore(), 'works')));

  // 5. Shadow Field Injection on Create
  await assertFails(
    setDoc(doc(anon.firestore(), 'subscribers/sub_shadow'), {
      ...validSubscriber(),
      isAdmin: true,
    })
  );
  await assertFails(
    setDoc(doc(admin.firestore(), 'works/work_shadow'), {
      ...validWork('work_shadow', true),
      secretFlag: true,
    })
  );

  // 6. Proposal Status Pre-Escalation on Create
  await assertFails(
    setDoc(doc(anon.firestore(), 'proposals/prop_escalate'), {
      ...validProposal(),
      status: 'respondida',
    })
  );

  // 7. Value Poisoning (Out-of-Bounds Number)
  await assertFails(
    setDoc(doc(userA.firestore(), 'comments/comm_bad_rating'), {
      ...validComment('userA'),
      rating: 99,
    })
  );
  await assertFails(
    setDoc(doc(admin.firestore(), 'articles/art_bad_time'), {
      ...validArticle('art_bad_time', true),
      readTimeMinutes: 500,
    })
  );

  // 8. ID Poisoning (Oversized / Invalid Characters)
  await assertFails(
    setDoc(doc(anon.firestore(), `proposals/${'x'.repeat(150)}`), validProposal())
  );

  // 9. String Exhaustion ("Denial of Wallet")
  await assertFails(
    setDoc(doc(anon.firestore(), 'proposals/prop_long'), {
      ...validProposal(),
      message: 'a'.repeat(2500),
    })
  );

  // 10. Client-Forged Timestamp & Audit Actor Spoof
  await assertFails(
    setDoc(doc(anon.firestore(), 'subscribers/sub_time'), {
      ...validSubscriber(),
      createdAt: new Date('2020-01-01T00:00:00Z'),
    })
  );
  await assertFails(
    setDoc(doc(admin.firestore(), 'audit_logs/log_spoof'), validAuditLog('otherUid', 'josuerodrigues238239@gmail.com'))
  );

  // 11. Immutable Field Mutation & Audit Log Tampering
  await assertFails(
    updateDoc(doc(userA.firestore(), 'comments/comm_1'), {
      workId: 'other-work',
      updatedAt: serverTimestamp(),
    })
  );
  await assertFails(
    updateDoc(doc(admin.firestore(), 'works/work_pub'), {
      id: 'different-id',
      updatedAt: serverTimestamp(),
    })
  );
  await assertFails(
    updateDoc(doc(admin.firestore(), 'audit_logs/log_1'), {
      details: 'Tampered log',
    })
  );
  await assertFails(deleteDoc(doc(admin.firestore(), 'audit_logs/log_1')));

  // 12. Cross-User Comment Tampering & Orphaned Subcollection Write
  await assertFails(deleteDoc(doc(userB.firestore(), 'comments/comm_1')));
  await assertSucceeds(deleteDoc(doc(admin.firestore(), 'comments/comm_1')));
  await assertFails(
    setDoc(doc(userB.firestore(), 'users/userB/bookmarks/sql_ecommerce'), validBookmark('userB', 'sql_ecommerce'))
  );

  // 13. DB-Backed Admin RBAC (/admins), Studio Settings, Fatec Projects & Social Links
  const validAdminDoc = (uid: string, email: string) => ({
    uid,
    email,
    displayName: 'Administrador',
    role: 'admin',
    active: true,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  await assertSucceeds(
    setDoc(doc(admin.firestore(), 'admins/adminUid'), {
      ...validAdminDoc('adminUid', 'josuerodrigues238239@gmail.com'),
      role: 'owner',
    })
  );
  // Non-admin self-promotion & listing admins must fail
  await assertFails(setDoc(doc(userA.firestore(), 'admins/userA'), validAdminDoc('userA', 'a@example.com')));
  await assertFails(getDocs(collection(userA.firestore(), 'admins')));
  await assertFails(getDoc(doc(userA.firestore(), 'admins/adminUid')));
  // Verified non-admin checking own non-existent /admins/{uid} doc is permitted to safely confirm non-admin status
  await assertSucceeds(getDoc(doc(userA.firestore(), 'admins/userA')));
  // Owner can promote a second active admin, and that admin gains CMS access
  await assertSucceeds(setDoc(doc(admin.firestore(), 'admins/userB'), validAdminDoc('userB', 'b@example.com')));
  // Admin cannot delete their own /admins/{uid} record
  await assertFails(deleteDoc(doc(admin.firestore(), 'admins/adminUid')));

  // Studio Settings / Fatec Projects / Social Links: admin write succeeds, non-admin write fails, drafts stay hidden
  const validSettings = {
    id: 'main',
    name: 'TOMOSHI WORKS',
    tagline: 'Histórias que ganham vida através da arte.',
    heroBannerSubtitle: 'Lançamento Oficial',
    heroBannerTitle: 'A ÚLTIMA LÂMINA: SOMBRAS DO SANGUE',
    heroDescription: 'Um universo criativo dedicado a mangás, animes e histórias originais.',
    heroCoverImage: '/assets/manga/page_09.png',
    aboutTitle: 'Sobre a Tomoshi Works',
    aboutText: 'Estúdio criativo voltado a mangás, ilustrações e cultura dos animes.',
    creator: 'Tomoshi Works',
    creatorImage: '/assets/aistudio/foto_de_perfil_7a626215.jpeg',
    bioLine1: 'Josué Rodrigues — FATEC Jaú',
    bioLine2: 'Apaixonado por animes e mangás.',
    area: 'Mangás, animes e criação de histórias',
    identity: 'Estúdio criativo independente',
    footerQuote: 'Um universo de histórias, arte e imaginação.',
    copyright: '© 2026 Tomoshi Works. Todos os direitos reservados.',
    published: true,
    updatedAt: serverTimestamp(),
  };
  await assertSucceeds(setDoc(doc(userB.firestore(), 'studio_settings/main'), validSettings));
  await assertFails(setDoc(doc(userA.firestore(), 'studio_settings/main'), validSettings));
  await assertSucceeds(getDocs(query(collection(anon.firestore(), 'studio_settings'), where('published', '==', true))));

  await assertFails(
    setDoc(doc(userA.firestore(), 'social_links/yt'), {
      id: 'yt',
      name: 'Tomoshi Animes 76',
      platform: 'YouTube',
      group: 'channel',
      url: 'https://www.youtube.com/@TomoshiAnimes76',
      handle: '@TomoshiAnimes76',
      description: 'Canal oficial no YouTube.',
      ctaText: 'Inscreva-se',
      isPrimary: true,
      published: true,
      displayOrder: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );

  await testEnv.cleanup();
}

export { runTests };
