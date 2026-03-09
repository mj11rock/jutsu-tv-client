import type { Anime, AnimeDetail, Season, Episode, VideoData, VideoSource } from '../types';
import { fetchPage } from './api';

export async function fetchCatalog(page = 1): Promise<Anime[]> {
  const path = page > 1 ? `/anime/page-${page}/` : '/anime/';
  const doc = await fetchPage(path);
  return parseCatalog(doc);
}

export async function fetchAnimeDetail(slug: string): Promise<AnimeDetail> {
  const doc = await fetchPage(`/${slug}/`);
  return parseAnimeDetail(doc, slug);
}

export async function fetchVideoData(episodeUrl: string): Promise<VideoData> {
  const doc = await fetchPage(episodeUrl);
  return parseVideoData(doc);
}

function parseCatalog(doc: Document): Anime[] {
  const items = doc.querySelectorAll('.all_anime_global');
  const animes: Anime[] = [];

  items.forEach((item) => {
    const link = item.querySelector('a');
    if (!link) return;

    const href = link.getAttribute('href') || '';
    const slug = href.replace(/^\/|\/$/g, '');
    const id = item.id?.replace('anime_fs_', '') || slug;

    const imageEl = item.querySelector('.all_anime_image');
    const bgStyle = imageEl?.getAttribute('style') || '';
    const imageMatch = bgStyle.match(/url\('([^']+)'\)/);
    const image = imageMatch?.[1] || '';

    const name = item.querySelector('.aaname')?.textContent?.trim() || '';
    const info = item.querySelector('.aailines')?.textContent?.trim() || '';

    const classes = item.className || '';
    const genres = extractClassValues(classes, 'anime_ganre_');
    const types = extractClassValues(classes, 'anime_type_');
    const years = extractClassValues(classes, 'anime_year_');

    const tooltipEl = item.querySelector('.tooltip_of_the_anime');
    const description = tooltipEl?.getAttribute('content') || '';

    animes.push({ id, slug, name, image, info, description, genres, types, years });
  });

  return animes;
}

function parseAnimeDetail(doc: Document, slug: string): AnimeDetail {
  const titleEl = doc.querySelector('h1.header_video');
  const name = titleEl?.textContent?.trim() || '';

  const altNameEl = doc.querySelector('meta[itemprop="alternateName"]');
  const originalName = altNameEl?.getAttribute('content') || undefined;

  const thumbEl = doc.querySelector('.all_anime_title');
  const thumbStyle = thumbEl?.getAttribute('style') || '';
  const thumbMatch = thumbStyle.match(/url\('([^']+)'\)/);
  const image = thumbMatch?.[1] || '';

  const descEl = doc.querySelector('p.under_video.uv_rounded_bottom span');
  const description = descEl?.textContent?.trim() || '';

  const ratingEl = doc.querySelector('span[itemprop="ratingValue"]');
  const rating = ratingEl?.textContent?.trim() || undefined;

  const genreLinks = doc.querySelectorAll('.under_video_additional a[href*="/anime/"]');
  const genres: string[] = [];
  const types: string[] = [];
  const years: string[] = [];
  genreLinks.forEach((a) => {
    const text = a.textContent?.trim() || '';
    if (text) genres.push(text);
  });

  const seasons: Season[] = [];
  const films: Episode[] = [];

  const seasonHeaders = doc.querySelectorAll('h2.the-anime-season');
  seasonHeaders.forEach((header) => {
    const isFilms = header.classList.contains('films_title');
    const headerText = header.textContent?.trim() || '';

    const episodes: Episode[] = [];
    let el = header.nextElementSibling;
    while (el) {
      if (el.tagName === 'H2' || el.tagName === 'BR' || el.tagName === 'DIV') break;
      if (el.tagName === 'A' && el.classList.contains('short-btn')) {
        const href = el.getAttribute('href') || '';
        const epText = el.textContent?.trim() || '';
        const epMatch = epText.match(/(\d+)\s*(?:серия|фильм)/i) || epText.match(/(\d+)\s*$/);
        const epNum = epMatch ? parseInt(epMatch[1]) : episodes.length + 1;
        episodes.push({
          number: epNum,
          title: epText,
          url: href,
          seasonNumber: isFilms ? 0 : seasons.length + 1,
        });
      }
      el = el.nextElementSibling;
    }

    if (isFilms) {
      films.push(...episodes);
    } else {
      const seasonMatch = headerText.match(/(\d+)/);
      const seasonNum = seasonMatch ? parseInt(seasonMatch[1]) : seasons.length + 1;
      seasons.push({ number: seasonNum, title: headerText, episodes });
    }
  });

  // Fallback: if no season headers found, try parsing all episode links
  if (seasons.length === 0) {
    const allEpLinks = doc.querySelectorAll('a.short-btn.video.the_hildi');
    if (allEpLinks.length > 0) {
      const episodes: Episode[] = [];
      allEpLinks.forEach((a, i) => {
        episodes.push({
          number: i + 1,
          title: a.textContent?.trim() || '',
          url: a.getAttribute('href') || '',
          seasonNumber: 1,
        });
      });
      seasons.push({ number: 1, title: '1 сезон', episodes });
    }
  }

  const idEl = doc.querySelector('[id^="anime_fs_"]');
  const id = idEl?.id?.replace('anime_fs_', '') || slug;

  return { id, slug, name, originalName, image, description, genres, types, years, rating, seasons, films };
}

function parseVideoData(doc: Document): VideoData {
  const titleEl = doc.querySelector('h1.header_video span[itemprop="name"]');
  const title = titleEl?.textContent?.trim() || '';

  const subtitleEl = doc.querySelector('.video_plate_title h2');
  const subtitle = subtitleEl?.textContent?.trim() || undefined;

  // Poster from video tag or meta
  const videoEl = doc.querySelector('video#my-player_html5_api');
  const metaPoster = doc.querySelector('meta[itemprop="thumbnail"]');
  const poster = videoEl?.getAttribute('poster')
    || metaPoster?.getAttribute('content')
    || '';

  const sources: VideoSource[] = [];

  // Method 1: data-player-* attributes on .wap_player (primary, works with server-side fetch)
  const wapPlayer = doc.querySelector('.wap_player');
  if (wapPlayer) {
    const resolutions = [1080, 720, 480, 360];
    for (const res of resolutions) {
      const src = wapPlayer.getAttribute(`data-player-${res}`);
      if (src) {
        sources.push({ src, quality: `${res}p`, resolution: res });
      }
    }
  }

  // Method 2: <source> tags inside video element (fallback, works in saved HTML / browser context)
  if (sources.length === 0) {
    const sourceEls = doc.querySelectorAll('video#my-player_html5_api source[type="video/mp4"]');
    sourceEls.forEach((source) => {
      const src = source.getAttribute('src') || '';
      const quality = source.getAttribute('label') || '';
      const res = parseInt(source.getAttribute('res') || '0');
      if (src) sources.push({ src, quality, resolution: res });
    });
  }

  // Method 3: search in script tags for video URLs (last resort)
  if (sources.length === 0) {
    const scripts = doc.querySelectorAll('script');
    scripts.forEach((script) => {
      const text = script.textContent || '';
      const matches = text.matchAll(/\[(\d+)p\](https?:\/\/[^\s,"'\]]+\.mp4[^\s,"'\]]*)/g);
      for (const match of matches) {
        const res = parseInt(match[1]);
        sources.push({ src: match[2], quality: `${res}p`, resolution: res });
      }
    });
  }

  // Sort by resolution descending (highest quality first)
  sources.sort((a, b) => b.resolution - a.resolution);

  console.log('[Jutsu Parser] Found sources:', sources.length, sources.map(s => s.quality));

  const nextEl = doc.querySelector('a.there_is_link_to_next_episode');
  const nextEpisodeUrl = nextEl?.getAttribute('href') || undefined;

  const prevEl = doc.querySelector('a.vnleft');
  const prevEpisodeUrl = prevEl?.getAttribute('href') || undefined;

  const listEl = doc.querySelector('a.vncenter');
  const animeListUrl = listEl?.getAttribute('href') || undefined;

  return { title, subtitle, poster, sources, nextEpisodeUrl, prevEpisodeUrl, animeListUrl };
}

function extractClassValues(className: string, prefix: string): string[] {
  const regex = new RegExp(`${prefix}(\\S+)`, 'g');
  const values: string[] = [];
  let match;
  while ((match = regex.exec(className)) !== null) {
    values.push(match[1]);
  }
  return values;
}
