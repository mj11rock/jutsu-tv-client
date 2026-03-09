import { useState, useEffect } from 'react';
import { useFocusable, FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import AnimeCard from '../components/AnimeCard';
import { getFavorites } from '../services/storage';
import { fetchCatalog } from '../services/parser';
import type { Anime } from '../types';
import './CatalogPage.css';

export default function FavoritesPage() {
  const [animes, setAnimes] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const { ref, focusKey } = useFocusable({ trackChildren: true });

  useEffect(() => {
    const favSlugs = getFavorites();
    if (favSlugs.length === 0) {
      setLoading(false);
      return;
    }
    fetchCatalog()
      .then((all) => {
        setAnimes(all.filter((a) => favSlugs.includes(a.slug)));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="catalog-page"><div className="loading">Загрузка...</div></div>;
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="catalog-page">
        <h1 className="catalog-title">Избранное</h1>
        {animes.length === 0 ? (
          <div className="catalog-empty">Пока пусто. Добавляйте аниме в избранное!</div>
        ) : (
          <div className="catalog-grid">
            {animes.map((anime) => (
              <AnimeCard key={anime.id} anime={anime} />
            ))}
          </div>
        )}
      </div>
    </FocusContext.Provider>
  );
}
