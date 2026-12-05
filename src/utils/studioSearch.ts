import { TabKey } from '../types';
import {
  STUDIO_INFO,
  MAIN_PROJECT,
  FUTURE_PROJECTS,
  GALLERY_ITEMS,
  CREATIVE_STEPS,
  HQ_TEAM,
} from '../data/studioData';
import { FATEC_PROJECTS } from '../data/fatecProjectsData';

export type SearchCategory = 'obras' | 'ilustracoes' | 'artigos';

export type SearchAction =
  | { type: 'main-work' }
  | { type: 'character'; characterId: string }
  | { type: 'hq-page'; pageIndex: number }
  | { type: 'future-work'; projectId: string }
  | { type: 'fatec-project'; projectId: string }
  | { type: 'creative-step'; stepId: string }
  | { type: 'about-team'; memberId: string };

export interface SearchNavigationTarget {
  tab: TabKey;
  action: SearchAction;
  nonce: number;
}

export interface SearchResultItem {
  id: string;
  category: SearchCategory;
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  keywords: string[];
  tab: TabKey;
  action: SearchAction;
  thumbnail?: string;
  badge?: string;
}

export interface ScoredSearchResult {
  item: SearchResultItem;
  score: number;
}

export interface HighlightSegment {
  text: string;
  highlighted: boolean;
}

export const SEARCH_SUGGESTIONS: string[] = [
  'Última Lâmina',
  'Dark Sword',
  'Stella',
  'Zagan',
  'Mecanismos de Busca',
  'Fortinet',
  'StreamAll',
  'Atlas',
];

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

function buildSearchIndex(): SearchResultItem[] {
  const items: SearchResultItem[] = [];

  // 1. Obra Principal
  items.push({
    id: `obra-${MAIN_PROJECT.id}`,
    category: 'obras',
    categoryLabel: 'Obra Principal',
    title: MAIN_PROJECT.title,
    subtitle: `${MAIN_PROJECT.japaneseTitle || ''} · ${MAIN_PROJECT.tagline}`,
    description: MAIN_PROJECT.synopsis,
    keywords: [
      ...MAIN_PROJECT.genre,
      MAIN_PROJECT.status,
      'hq',
      'manga',
      'mangá',
      'dragão primordial',
      'dark sword',
      'hayato',
      'britânia',
      'yuuto',
      'yutto',
      'stella',
      'tomoshi works',
    ],
    tab: 'obras',
    action: { type: 'main-work' },
    thumbnail: MAIN_PROJECT.coverImage,
    badge: 'HQ Completa · 23 Págs',
  });

  // 2. Personagens da Obra Principal
  MAIN_PROJECT.characters.forEach((char) => {
    items.push({
      id: `personagem-${char.id}`,
      category: 'obras',
      categoryLabel: 'Personagem',
      title: char.name,
      subtitle: char.role,
      description: char.description,
      keywords: [
        char.japaneseName || '',
        ...char.traits,
        'personagem',
        'elenco',
        'a última lâmina',
        'sombras do sangue',
      ],
      tab: 'obras',
      action: { type: 'character', characterId: char.id },
      thumbnail: char.imageUrl,
      badge: 'Elenco da HQ',
    });
  });

  // 3. Páginas da HQ (23 páginas)
  MAIN_PROJECT.pages.forEach((page, pageIndex) => {
    items.push({
      id: `hq-page-${page.id}`,
      category: 'obras',
      categoryLabel: 'Página da HQ',
      title: `Pág. ${String(page.pageNumber).padStart(2, '0')} — ${page.title}`,
      subtitle: `${MAIN_PROJECT.title} · Leitor Online`,
      description: page.description || page.title,
      keywords: [
        'hq',
        'página',
        `pagina ${page.pageNumber}`,
        `pag ${page.pageNumber}`,
        'mangá',
        'leitor',
        'sombras do sangue',
        'última lâmina',
      ],
      tab: 'obras',
      action: { type: 'hq-page', pageIndex },
      thumbnail: page.imageUrl,
      badge: `Página ${page.pageNumber}/23`,
    });
  });

  // 4. Obras Futuras & Novas Temporadas
  FUTURE_PROJECTS.forEach((proj) => {
    items.push({
      id: `futuro-${proj.id}`,
      category: 'obras',
      categoryLabel: 'Lançamento Futuro',
      title: proj.title,
      subtitle: `${proj.japaneseTitle} · ${proj.category}`,
      description: proj.description,
      keywords: [proj.stage, 'temporada', 'sequência', 'spin-off', 'próximos lançamentos'],
      tab: 'obras',
      action: { type: 'future-work', projectId: proj.id },
      badge: proj.stage,
    });
  });

  // 5. Galeria de Ilustrações do Estúdio (conectadas diretamente às páginas/obras)
  GALLERY_ITEMS.forEach((gal) => {
    const matchedPageIdx = MAIN_PROJECT.pages.findIndex((p) => p.imageUrl === gal.imageUrl);
    const action: SearchAction =
      gal.id === 'gal-projeto-futuro-amor'
        ? { type: 'future-work', projectId: 'ultima-lamina-amor' }
        : matchedPageIdx >= 0
        ? { type: 'hq-page', pageIndex: matchedPageIdx }
        : { type: 'main-work' };

    items.push({
      id: `ilustracao-${gal.id}`,
      category: 'ilustracoes',
      categoryLabel: 'Ilustração',
      title: gal.title,
      subtitle: gal.category,
      description: gal.description,
      keywords: [...gal.tags, 'arte', 'ilustração', 'galeria', 'tomoshi works'],
      tab: 'obras',
      action,
      thumbnail: gal.imageUrl,
      badge: gal.category,
    });
  });

  // 6. Projetos & Galerias Acadêmicas da Fatec Jahu (IA Visual -> Ilustrações; Demais -> Artigos & Projetos)
  FATEC_PROJECTS.forEach((project) => {
    const isIllustrationGallery =
      project.category === 'Inteligência Artificial & Computação Visual';

    items.push({
      id: `fatec-${project.id}`,
      category: isIllustrationGallery ? 'ilustracoes' : 'artigos',
      categoryLabel: isIllustrationGallery ? 'Galeria de Ilustrações IA' : 'Artigo & Projeto Fatec',
      title: project.title,
      subtitle: `${project.subject} · ${project.subtitle}`,
      description: `${project.description} ${project.highlights.join(' · ')}`,
      keywords: [
        project.category,
        project.subject,
        project.author,
        project.professor || '',
        project.institution,
        project.date || '',
        ...project.technologies,
        ...(project.pdfPath ? ['artigo', 'pdf', 'pesquisa', 'documento'] : []),
        ...(isIllustrationGallery ? ['ilustração', 'ilustrações', 'arte', 'galeria', 'ia'] : ['artigo', 'projeto', 'fatec']),
      ].filter(Boolean),
      tab: 'fatec',
      action: { type: 'fatec-project', projectId: project.id },
      thumbnail: project.diagramImage,
      badge: isIllustrationGallery
        ? `${project.galleryImages?.length || 1} Ilustrações`
        : project.pdfPath
        ? 'Artigo / PDF'
        : project.date || 'Fatec Jahu',
    });
  });

  // 7. Etapas do Processo Criativo (Artigos & Metodologia)
  CREATIVE_STEPS.forEach((step) => {
    items.push({
      id: `processo-${step.id}`,
      category: 'artigos',
      categoryLabel: 'Processo Criativo',
      title: `${step.number}. ${step.title}`,
      subtitle: step.subtitle,
      description: `${step.description} ${step.details.join(' · ')}`,
      keywords: ['processo criativo', 'metodologia', 'roteiro', 'mangá', 'etapa', 'artigo'],
      tab: 'processo',
      action: { type: 'creative-step', stepId: step.id },
      badge: `Etapa ${step.number}`,
    });
  });

  // 8. Manifesto do Estúdio & Equipe de Desenvolvimento (Artigos / Créditos)
  items.push({
    id: 'sobre-manifesto-tomoshi',
    category: 'artigos',
    categoryLabel: 'Sobre o Estúdio',
    title: STUDIO_INFO.aboutTitle,
    subtitle: `${STUDIO_INFO.bioLine1} · ${STUDIO_INFO.tagline}`,
    description: STUDIO_INFO.aboutText,
    keywords: [STUDIO_INFO.realName, STUDIO_INFO.name, 'fatec jaú', 'estúdio', 'história', 'sobre'],
    tab: 'sobre',
    action: { type: 'about-team', memberId: 'studio-manifesto' },
    thumbnail: STUDIO_INFO.creatorImage,
    badge: 'Identidade do Estúdio',
  });

  HQ_TEAM.forEach((member) => {
    items.push({
      id: `equipe-${member.id}`,
      category: 'artigos',
      categoryLabel: 'Equipe da HQ',
      title: member.name,
      subtitle: member.role,
      description: `${member.description} ${member.contributions.join(' · ')}`,
      keywords: [
        member.badge,
        'equipe',
        'créditos',
        'desenvolvimento',
        'atlas sonata',
        '@atlas_sonata',
        ...member.contributions,
      ],
      tab: 'sobre',
      action: { type: 'about-team', memberId: member.id },
      thumbnail: member.imageUrl,
      badge: member.role,
    });
  });

  return items;
}

export const STUDIO_SEARCH_INDEX: SearchResultItem[] = buildSearchIndex();

export function searchStudioContent(
  rawQuery: string,
  categoryFilter: SearchCategory | 'all' = 'all'
): {
  results: ScoredSearchResult[];
  counts: Record<SearchCategory | 'all', number>;
} {
  const normalizedQuery = normalizeSearchText(rawQuery);
  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

  const counts: Record<SearchCategory | 'all', number> = {
    all: 0,
    obras: 0,
    ilustracoes: 0,
    artigos: 0,
  };

  if (tokens.length === 0) {
    return { results: [], counts };
  }

  const matchedAll: ScoredSearchResult[] = [];

  for (const item of STUDIO_SEARCH_INDEX) {
    const normTitle = normalizeSearchText(item.title);
    const normSubtitle = normalizeSearchText(item.subtitle);
    const normDesc = normalizeSearchText(item.description);
    const normBadge = normalizeSearchText(item.badge || '');
    const normKeywords = normalizeSearchText(item.keywords.join(' '));
    const combined = `${normTitle} ${normSubtitle} ${normBadge} ${normKeywords} ${normDesc}`;

    const matchesAllTokens = tokens.every((token) => combined.includes(token));
    if (!matchesAllTokens) continue;

    let score = 0;
    if (normTitle === normalizedQuery) {
      score += 140;
    } else if (normTitle.startsWith(normalizedQuery)) {
      score += 110;
    } else if (normTitle.includes(normalizedQuery)) {
      score += 80;
    }

    if (normSubtitle.includes(normalizedQuery)) {
      score += 45;
    }
    if (normKeywords.includes(normalizedQuery)) {
      score += 35;
    }

    for (const token of tokens) {
      if (normTitle.includes(token)) score += 30;
      if (normSubtitle.includes(token)) score += 16;
      if (normKeywords.includes(token) || normBadge.includes(token)) score += 14;
      if (normDesc.includes(token)) score += 6;
    }

    counts.all += 1;
    counts[item.category] += 1;
    matchedAll.push({ item, score });
  }

  matchedAll.sort((a, b) => b.score - a.score);

  const filtered =
    categoryFilter === 'all'
      ? matchedAll
      : matchedAll.filter((entry) => entry.item.category === categoryFilter);

  return { results: filtered, counts };
}

export function getHighlightSegments(text: string, rawQuery: string): HighlightSegment[] {
  if (!text) return [];
  const normalizedQuery = normalizeSearchText(rawQuery);
  const tokens = Array.from(new Set(normalizedQuery.split(/\s+/).filter((t) => t.length >= 2)));

  if (tokens.length === 0) {
    return [{ text, highlighted: false }];
  }

  // Build normalized string with exact index mapping back to original characters
  let normStr = '';
  const normToOrig: number[] = [];

  for (let i = 0; i < text.length; i++) {
    const chNorm = text[i]
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    for (let k = 0; k < chNorm.length; k++) {
      normStr += chNorm[k];
      normToOrig.push(i);
    }
  }

  const intervals: Array<[number, number]> = [];
  for (const token of tokens) {
    let searchFrom = 0;
    while (searchFrom < normStr.length) {
      const idx = normStr.indexOf(token, searchFrom);
      if (idx === -1) break;
      const origStart = normToOrig[idx];
      const origEnd = normToOrig[idx + token.length - 1] + 1;
      intervals.push([origStart, origEnd]);
      searchFrom = idx + token.length;
    }
  }

  if (intervals.length === 0) {
    return [{ text, highlighted: false }];
  }

  intervals.sort((a, b) => a[0] - b[0]);
  const merged: Array<[number, number]> = [];
  for (const [start, end] of intervals) {
    const last = merged[merged.length - 1];
    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }

  const segments: HighlightSegment[] = [];
  let cursor = 0;
  for (const [start, end] of merged) {
    if (start > cursor) {
      segments.push({ text: text.slice(cursor, start), highlighted: false });
    }
    segments.push({ text: text.slice(start, end), highlighted: true });
    cursor = end;
  }
  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), highlighted: false });
  }

  return segments;
}
