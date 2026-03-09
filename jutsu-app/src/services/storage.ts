const FAVORITES_KEY = 'jutsu_favorites';
const HISTORY_KEY = 'jutsu_history';
const PROGRESS_KEY = 'jutsu_progress';

export interface WatchProgress {
  episodeUrl: string;
  animeSlug: string;
  currentTime: number;
  duration: number;
  timestamp: number;
}

export interface HistoryEntry {
  animeSlug: string;
  animeName: string;
  animeImage: string;
  lastEpisodeUrl: string;
  lastEpisodeTitle: string;
  timestamp: number;
}

function getItem<T>(key: string, fallback: T): T {
  try {
    const val = localStorage.getItem(key);
    return val ? JSON.parse(val) : fallback;
  } catch {
    return fallback;
  }
}

function setItem(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

// Favorites
export function getFavorites(): string[] {
  return getItem<string[]>(FAVORITES_KEY, []);
}

export function addFavorite(slug: string): void {
  const favs = getFavorites();
  if (!favs.includes(slug)) {
    favs.push(slug);
    setItem(FAVORITES_KEY, favs);
  }
}

export function removeFavorite(slug: string): void {
  const favs = getFavorites().filter((f) => f !== slug);
  setItem(FAVORITES_KEY, favs);
}

export function isFavorite(slug: string): boolean {
  return getFavorites().includes(slug);
}

// Watch History
export function getHistory(): HistoryEntry[] {
  return getItem<HistoryEntry[]>(HISTORY_KEY, []);
}

export function addToHistory(entry: HistoryEntry): void {
  let history = getHistory().filter((h) => h.animeSlug !== entry.animeSlug);
  history.unshift(entry);
  if (history.length > 50) history = history.slice(0, 50);
  setItem(HISTORY_KEY, history);
}

// Watch Progress (resume from position)
export function getProgress(episodeUrl: string): WatchProgress | null {
  const all = getItem<Record<string, WatchProgress>>(PROGRESS_KEY, {});
  return all[episodeUrl] || null;
}

export function saveProgress(progress: WatchProgress): void {
  const all = getItem<Record<string, WatchProgress>>(PROGRESS_KEY, {});
  all[progress.episodeUrl] = progress;
  setItem(PROGRESS_KEY, all);
}

export function getLastWatched(animeSlug: string): WatchProgress | null {
  const all = getItem<Record<string, WatchProgress>>(PROGRESS_KEY, {});
  let latest: WatchProgress | null = null;
  for (const p of Object.values(all)) {
    if (p.animeSlug === animeSlug) {
      if (!latest || p.timestamp > latest.timestamp) latest = p;
    }
  }
  return latest;
}
