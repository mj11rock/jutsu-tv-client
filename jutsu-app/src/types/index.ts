export interface Anime {
  id: string;
  slug: string;
  name: string;
  originalName?: string;
  image: string;
  info: string;
  description?: string;
  genres: string[];
  types: string[];
  years: string[];
  rating?: string;
}

export interface Season {
  number: number;
  title: string;
  episodes: Episode[];
}

export interface Episode {
  number: number;
  title: string;
  url: string;
  seasonNumber: number;
}

export interface VideoSource {
  src: string;
  quality: string;
  resolution: number;
}

export interface VideoData {
  title: string;
  subtitle?: string;
  poster: string;
  sources: VideoSource[];
  nextEpisodeUrl?: string;
  prevEpisodeUrl?: string;
  animeListUrl?: string;
}

export interface AnimeDetail {
  id: string;
  slug: string;
  name: string;
  originalName?: string;
  image: string;
  description: string;
  genres: string[];
  types: string[];
  years: string[];
  rating?: string;
  seasons: Season[];
  films?: Episode[];
}
