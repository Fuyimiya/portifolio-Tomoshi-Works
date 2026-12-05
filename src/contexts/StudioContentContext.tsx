import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { MAIN_PROJECT, FUTURE_PROJECTS, SOCIAL_CHANNELS } from '../data/studioData';
import { FATEC_PROJECTS } from '../data/fatecProjectsData';
import { Character, FatecProject } from '../types';
import {
  StudioWorkRecord,
  StudioCharacterRecord,
  StudioArticleRecord,
  StudioSettingsRecord,
  FatecProjectDbRecord,
  SocialLinkRecord,
  SocialGroup,
  SocialPlatform,
  DEFAULT_STUDIO_SETTINGS,
  slugifyStudioId,
  subscribePublishedWorks,
  subscribePublishedCharacters,
  subscribePublishedArticles,
  subscribePublishedStudioSettings,
  subscribePublishedFatecProjects,
  subscribePublishedSocialLinks,
} from '../services/studioDatabase';

export interface ResolvedFutureWork {
  id: string;
  title: string;
  japaneseTitle: string;
  category: string;
  description: string;
  stage: string;
  coverImage?: string;
  status?: string;
  genres?: string[];
  accentColor: string;
  fromFirestore?: boolean;
}

export interface ResolvedSocialLink {
  id: string;
  name: string;
  platform: SocialPlatform;
  group: SocialGroup;
  url: string;
  handle: string;
  description: string;
  ctaText: string;
  isPrimary?: boolean;
}

interface StudioContentContextValue {
  mainWork: {
    title: string;
    japaneseTitle: string;
    tagline: string;
    synopsis: string;
    coverImage: string;
    genre: string[];
    amazonUrl: string;
  };
  catalogWorks: ResolvedFutureWork[];
  characters: Character[];
  articles: StudioArticleRecord[];
  studioSettings: StudioSettingsRecord;
  fatecProjects: FatecProject[];
  socialLinks: ResolvedSocialLink[];
  loading: boolean;
}

const StudioContentContext = createContext<StudioContentContextValue | undefined>(undefined);

const DEFAULT_SOCIAL_LINKS: ResolvedSocialLink[] = SOCIAL_CHANNELS.map((ch) => {
  let group: SocialGroup = 'channel';
  if (ch.handle.includes('tomoshi_works')) group = 'professional';
  else if (ch.handle.includes('atlas_sonata')) group = 'editorial';

  return {
    id: slugifyStudioId(`${ch.platform}-${ch.handle}`),
    name: ch.name,
    platform: ch.platform,
    group,
    url: ch.url,
    handle: ch.handle,
    description: ch.description,
    ctaText: ch.ctaText,
    isPrimary: ch.isPrimary,
  };
});

export const StudioContentProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [firestoreWorks, setFirestoreWorks] = useState<StudioWorkRecord[]>([]);
  const [firestoreCharacters, setFirestoreCharacters] = useState<StudioCharacterRecord[]>([]);
  const [firestoreArticles, setFirestoreArticles] = useState<StudioArticleRecord[]>([]);
  const [firestoreSettings, setFirestoreSettings] = useState<StudioSettingsRecord | null>(null);
  const [firestoreFatec, setFirestoreFatec] = useState<FatecProjectDbRecord[]>([]);
  const [firestoreSocials, setFirestoreSocials] = useState<SocialLinkRecord[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let loadedCount = 0;
    let settled = false;
    const markLoaded = () => {
      loadedCount += 1;
      if (!settled && loadedCount >= 6) {
        settled = true;
        setLoading(false);
      }
    };

    const fallbackTimer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        setLoading(false);
      }
    }, 5000);

    const unsubWorks = subscribePublishedWorks(
      (items) => {
        setFirestoreWorks(items);
        markLoaded();
      },
      () => markLoaded()
    );

    const unsubChars = subscribePublishedCharacters(
      (items) => {
        setFirestoreCharacters(items);
        markLoaded();
      },
      () => markLoaded()
    );

    const unsubArticles = subscribePublishedArticles(
      (items) => {
        setFirestoreArticles(items);
        markLoaded();
      },
      () => markLoaded()
    );

    const unsubSettings = subscribePublishedStudioSettings(
      (item) => {
        setFirestoreSettings(item);
        markLoaded();
      },
      () => markLoaded()
    );

    const unsubFatec = subscribePublishedFatecProjects(
      (items) => {
        setFirestoreFatec(items);
        markLoaded();
      },
      () => markLoaded()
    );

    const unsubSocials = subscribePublishedSocialLinks(
      (items) => {
        setFirestoreSocials(items);
        markLoaded();
      },
      () => markLoaded()
    );

    return () => {
      window.clearTimeout(fallbackTimer);
      unsubWorks();
      unsubChars();
      unsubArticles();
      unsubSettings();
      unsubFatec();
      unsubSocials();
    };
  }, []);

  const value = useMemo<StudioContentContextValue>(() => {
    // 1. Main Project
    const mainWorkOverride = firestoreWorks.find((w) => w.id === MAIN_PROJECT.id);
    const amazonSocialOverride = firestoreSocials.find(
      (s) => s.id === 'amazon-manga' || s.url.toLowerCase().includes('amazon.')
    );
    const mainWork = {
      title: mainWorkOverride?.title || MAIN_PROJECT.title,
      japaneseTitle: mainWorkOverride?.japaneseTitle || MAIN_PROJECT.japaneseTitle || '',
      tagline: mainWorkOverride?.tagline || MAIN_PROJECT.tagline,
      synopsis: mainWorkOverride?.synopsis || MAIN_PROJECT.synopsis,
      coverImage: mainWorkOverride?.coverImage || MAIN_PROJECT.coverImage,
      genre:
        mainWorkOverride && mainWorkOverride.genres.length > 0
          ? mainWorkOverride.genres
          : MAIN_PROJECT.genre,
      amazonUrl:
        amazonSocialOverride?.url ||
        MAIN_PROJECT.amazonUrl ||
        'https://www.amazon.com.br/s?k=A+%C3%9Altima+L%C3%A2mina+Sombras+do+Sangue',
    };

    // 2. Additional & Future Works
    const mergedWorks: ResolvedFutureWork[] = [];
    const seenWorkIds = new Set<string>();

    firestoreWorks
      .filter((w) => w.id !== MAIN_PROJECT.id)
      .forEach((w) => {
        seenWorkIds.add(w.id);
        mergedWorks.push({
          id: w.id,
          title: w.title,
          japaneseTitle: w.japaneseTitle,
          category: w.category,
          description: w.synopsis,
          stage: w.stage || w.status,
          coverImage: w.coverImage,
          status: w.status,
          genres: w.genres,
          accentColor: 'from-purple-950/40 to-slate-900',
          fromFirestore: true,
        });
      });

    for (const staticProj of FUTURE_PROJECTS) {
      if (!seenWorkIds.has(staticProj.id)) {
        mergedWorks.push(staticProj);
      }
    }

    // 3. Characters
    const mergedCharacters: Character[] = [];
    const seenCharIds = new Set<string>();
    firestoreCharacters.forEach((c) => {
      seenCharIds.add(c.id);
      mergedCharacters.push({
        id: c.id,
        name: c.name,
        role: c.role,
        japaneseName: c.japaneseName,
        description: c.description,
        imageUrl: c.imageUrl || '/assets/manga/char_yutto_sombras.webp',
        traits: c.traits,
      });
    });

    for (const staticChar of MAIN_PROJECT.characters) {
      if (!seenCharIds.has(staticChar.id)) {
        mergedCharacters.push(staticChar);
      }
    }

    // 4. Studio Settings
    const studioSettings = firestoreSettings || DEFAULT_STUDIO_SETTINGS;

    // 5. Fatec Projects (Firestore items override matching static IDs; unseeded static projects remain visible)
    const staticFatecMap = new Map(
      FATEC_PROJECTS.map((p) => [slugifyStudioId(p.id), p])
    );
    const mergedFatec: FatecProject[] = [];
    const seenFatecIds = new Set<string>();

    firestoreFatec.forEach((fp) => {
      seenFatecIds.add(fp.id);
      const baseStatic = staticFatecMap.get(fp.id);
      mergedFatec.push({
        id: fp.id,
        title: fp.title,
        subtitle: fp.subtitle,
        category: fp.category,
        subject: fp.subject,
        professor: fp.professor || undefined,
        semester: baseStatic?.semester,
        course: fp.course,
        institution: fp.institution,
        author: fp.author,
        description: fp.description,
        highlights: fp.highlights,
        technologies: fp.technologies,
        codeSnippet: fp.codeSnippet || undefined,
        codeLanguage: fp.codeLanguage || undefined,
        diagramImage: fp.diagramImage || undefined,
        galleryImages: fp.galleryImages.length > 0 ? fp.galleryImages : undefined,
        pdfPath: fp.pdfPath || undefined,
        extraPdfs: baseStatic?.extraPdfs,
        githubUrl: fp.githubUrl || undefined,
        date: fp.date || undefined,
      });
    });

    for (const staticFatec of FATEC_PROJECTS) {
      const normalizedId = slugifyStudioId(staticFatec.id);
      if (!seenFatecIds.has(normalizedId) && !seenFatecIds.has(staticFatec.id)) {
        mergedFatec.push(staticFatec);
      }
    }

    // 6. Social Links (Firestore items override matching static IDs)
    const mergedSocials: ResolvedSocialLink[] = [];
    const seenSocialIds = new Set<string>();

    firestoreSocials.forEach((s) => {
      seenSocialIds.add(s.id);
      mergedSocials.push({
        id: s.id,
        name: s.name,
        platform: s.platform,
        group: s.group,
        url: s.url,
        handle: s.handle,
        description: s.description,
        ctaText: s.ctaText,
        isPrimary: s.isPrimary,
      });
    });

    for (const staticSocial of DEFAULT_SOCIAL_LINKS) {
      if (!seenSocialIds.has(staticSocial.id)) {
        mergedSocials.push(staticSocial);
      }
    }

    return {
      mainWork,
      catalogWorks: mergedWorks,
      characters: mergedCharacters.length > 0 ? mergedCharacters : MAIN_PROJECT.characters,
      articles: firestoreArticles,
      studioSettings,
      fatecProjects: mergedFatec,
      socialLinks: mergedSocials,
      loading,
    };
  }, [
    firestoreWorks,
    firestoreCharacters,
    firestoreArticles,
    firestoreSettings,
    firestoreFatec,
    firestoreSocials,
    loading,
  ]);

  return (
    <StudioContentContext.Provider value={value}>{children}</StudioContentContext.Provider>
  );
};

export function useStudioContent(): StudioContentContextValue {
  const ctx = useContext(StudioContentContext);
  if (!ctx) {
    throw new Error('useStudioContent deve ser usado dentro de StudioContentProvider');
  }
  return ctx;
}
