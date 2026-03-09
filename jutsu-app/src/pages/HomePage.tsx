import { useState, useEffect } from 'react';
import { useFocusable, FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import AnimeCard from '../components/AnimeCard';
import Row from '../components/Row';
import { fetchCatalog } from '../services/parser';
import { getHistory } from '../services/storage';
import type { Anime } from '../types';
import './HomePage.css';

export default function HomePage() {
  const [animes, setAnimes] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const { ref, focusKey } = useFocusable({ trackChildren: true });

  const history = getHistory();

  useEffect(() => {
    fetchCatalog()
      .then(setAnimes)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="home-page">
        <div className="loading">Загрузка...</div>
      </div>
    );
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="home-page">
        {history.length > 0 && (
          <Row title="Продолжить просмотр">
            {history.slice(0, 10).map((h) => (
              <AnimeCard
                key={h.animeSlug}
                anime={{
                  id: h.animeSlug,
                  slug: h.animeSlug,
                  name: h.animeName,
                  image: h.animeImage,
                  info: h.lastEpisodeTitle,
                  genres: [],
                  types: [],
                  years: [],
                }}
              />
            ))}
          </Row>
        )}

        <Row title="Все аниме">
          {animes.slice(0, 20).map((anime) => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </Row>
      </div>
    </FocusContext.Provider>
  );
}
