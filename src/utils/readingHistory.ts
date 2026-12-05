import { TabKey } from '../types';
import { MAIN_PROJECT } from '../data/studioData';
import { SearchAction } from './studioSearch';

export type RecentReadType = 'manga' | 'artigo' | 'ilustracao';

export interface RecentReadItem {
  id: string;
  type: RecentReadType;
  typeLabel: string;
  title: string;
  subtitle: string;
  thumbnail?: string;
  tab: TabKey;
  action: SearchAction;
  pageNumber?: number;
  totalPages?: number;
  updatedAt: number;
}

const STORAGE_KEY = 'tomoshi_recent_reads_v1';
const LEGACY_HQ_PAGE_KEY = 'tomoshi_hq_last_page_v1';
const HISTORY_UPDATED_EVENT = 'tomoshi:reading-history-updated';
const MAX_RECENT_READS = 6;

function isValidRecentRead(item: unknown): item is RecentReadItem {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Partial<RecentReadItem>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.subtitle === 'string' &&
    typeof candidate.tab === 'string' &&
    typeof candidate.updatedAt === 'number' &&
    candidate.action !== undefined &&
    typeof candidate.action === 'object'
  );
}

function dispatchHistoryUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(HISTORY_UPDATED_EVENT));
  }
}

export function getRecentReads(): RecentReadItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      // Seed once from legacy HQ page progress if user already read pages before
      const legacyPage = window.localStorage.getItem(LEGACY_HQ_PAGE_KEY);
      const parsedPage = legacyPage ? Math.floor(Number(legacyPage)) : 0;
      if (!Number.isNaN(parsedPage) && parsedPage > 0 && parsedPage < MAIN_PROJECT.pages.length) {
        const page = MAIN_PROJECT.pages[parsedPage];
        if (page) {
          const seeded: RecentReadItem[] = [
            {
              id: `manga-${MAIN_PROJECT.id}`,
              type: 'manga',
              typeLabel: 'Mangá',
              title: MAIN_PROJECT.title,
              subtitle: page.title,
              thumbnail: page.imageUrl,
              tab: 'obras',
              action: { type: 'hq-page', pageIndex: parsedPage },
              pageNumber: page.pageNumber,
              totalPages: MAIN_PROJECT.pages.length,
              updatedAt: Date.now(),
            },
          ];
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
          return seeded;
        }
      }
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isValidRecentRead)
      .sort((a, b) => b.updatedAt - a.updatedAt)
      .slice(0, MAX_RECENT_READS);
  } catch {
    return [];
  }
}

export function recordRecentRead(
  entry: Omit<RecentReadItem, 'updatedAt'>
): RecentReadItem[] {
  if (typeof window === 'undefined') return [];
  const current = getRecentReads();
  const nextItem: RecentReadItem = {
    ...entry,
    updatedAt: Date.now(),
  };

  const updated = [nextItem, ...current.filter((item) => item.id !== entry.id)].slice(
    0,
    MAX_RECENT_READS
  );

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    dispatchHistoryUpdated();
  } catch {
    // Ignore storage quota / privacy mode errors
  }

  return updated;
}

export function removeRecentRead(id: string): RecentReadItem[] {
  if (typeof window === 'undefined') return [];
  const updated = getRecentReads().filter((item) => item.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    dispatchHistoryUpdated();
  } catch {
    // Ignore storage errors
  }
  return updated;
}

export function clearRecentReads(): RecentReadItem[] {
  if (typeof window === 'undefined') return [];
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    dispatchHistoryUpdated();
  } catch {
    // Ignore storage errors
  }
  return [];
}

export function subscribeReadingHistory(onUpdate: (items: RecentReadItem[]) => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const sync = () => {
    onUpdate(getRecentReads());
  };

  const handleStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY || e.key === null) {
      sync();
    }
  };

  window.addEventListener(HISTORY_UPDATED_EVENT, sync);
  window.addEventListener('storage', handleStorage);

  return () => {
    window.removeEventListener(HISTORY_UPDATED_EVENT, sync);
    window.removeEventListener('storage', handleStorage);
  };
}

export function formatRelativeReadTime(timestamp: number): string {
  const diffMs = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'Agora mesmo';
  if (minutes < 60) return `Há ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Há ${hours} h`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Ontem';
  return `Há ${days} dias`;
}
