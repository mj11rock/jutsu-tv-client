import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFocusable, FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import { fetchAnimeDetail } from '../services/parser';
import { isFavorite, addFavorite, removeFavorite } from '../services/storage';
import type { AnimeDetail, Episode } from '../types';
import './AnimePage.css';

function EpisodeButton({ ep, onPlay }: { ep: Episode; onPlay: (url: string) => void }) {
  const { ref, focused } = useFocusable({
    onEnterPress: () => onPlay(ep.url),
  });

  return (
    <div ref={ref} className={`episode-btn ${focused ? 'focused' : ''}`} onClick={() => onPlay(ep.url)}>
      {ep.number} серия
    </div>
  );
}

function FavButton({ slug }: { slug: string }) {
  const [fav, setFav] = useState(isFavorite(slug));
  const { ref, focused } = useFocusable({
    onEnterPress: () => {
      if (fav) {
        removeFavorite(slug);
      } else {
        addFavorite(slug);
      }
      setFav(!fav);
    },
  });

  return (
    <div ref={ref} className={`fav-btn ${focused ? 'focused' : ''} ${fav ? 'fav-btn--active' : ''}`} onClick={() => {
      if (fav) { removeFavorite(slug); } else { addFavorite(slug); }
      setFav(!fav);
    }}>
      {fav ? '★ В избранном' : '☆ В избранное'}
    </div>
  );
}

export default function AnimePage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [anime, setAnime] = useState<AnimeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const { ref, focusKey } = useFocusable({ trackChildren: true });

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    fetchAnimeDetail(slug)
      .then(setAnime)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [slug]);

  const handlePlay = (episodeUrl: string) => {
    navigate(`/watch?url=${encodeURIComponent(episodeUrl)}&anime=${slug}`);
  };

  if (loading || !anime) {
    return (
      <div className="anime-page">
        <div className="loading">Загрузка...</div>
      </div>
    );
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="anime-page">
        <div className="anime-hero">
          <div className="anime-hero__poster" style={{ backgroundImage: `url(${anime.image})` }} />
          <div className="anime-hero__details">
            <h1 className="anime-hero__title">{anime.name}</h1>
            {anime.originalName && (
              <div className="anime-hero__original">{anime.originalName}</div>
            )}
            {anime.rating && (
              <div className="anime-hero__rating">★ {anime.rating}</div>
            )}
            <div className="anime-hero__genres">
              {anime.genres.map((g) => (
                <span key={g} className="genre-tag">{g}</span>
              ))}
            </div>
            <p className="anime-hero__desc">{anime.description}</p>
            <FavButton slug={slug!} />
          </div>
        </div>

        <div className="anime-seasons">
          {anime.seasons.map((season) => (
            <div key={season.number} className="season-block">
              <h2 className="season-title">{season.title}</h2>
              <div className="episodes-grid">
                {season.episodes.map((ep) => (
                  <EpisodeButton key={ep.url} ep={ep} onPlay={handlePlay} />
                ))}
              </div>
            </div>
          ))}

          {anime.films && anime.films.length > 0 && (
            <div className="season-block">
              <h2 className="season-title">Фильмы</h2>
              <div className="episodes-grid">
                {anime.films.map((ep) => (
                  <EpisodeButton key={ep.url} ep={ep} onPlay={handlePlay} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </FocusContext.Provider>
  );
}
