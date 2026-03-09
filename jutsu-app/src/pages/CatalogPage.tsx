import { useState, useEffect, useCallback } from 'react';
import { useFocusable, FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import AnimeCard from '../components/AnimeCard';
import { fetchCatalog } from '../services/parser';
import type { Anime } from '../types';
import './CatalogPage.css';

export default function CatalogPage() {
  const [animes, setAnimes] = useState<Anime[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { ref, focusKey } = useFocusable({ trackChildren: true });

  useEffect(() => {
    fetchCatalog()
      .then(setAnimes)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = search
    ? animes.filter((a) =>
        a.name.toLowerCase().includes(search.toLowerCase())
      )
    : animes;

  const handleSearchKey = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.keyCode === 10009) {
      (e.target as HTMLInputElement).blur();
    }
  }, []);

  if (loading) {
    return (
      <div className="catalog-page">
        <div className="loading">Загрузка каталога...</div>
      </div>
    );
  }

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="catalog-page">
        <div className="catalog-header">
          <h1 className="catalog-title">Каталог аниме</h1>
          <input
            className="catalog-search"
            type="text"
            placeholder="Поиск..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleSearchKey}
          />
        </div>
        <div className="catalog-grid">
          {filtered.map((anime) => (
            <AnimeCard key={anime.id} anime={anime} />
          ))}
        </div>
        {filtered.length === 0 && (
          <div className="catalog-empty">Ничего не найдено</div>
        )}
      </div>
    </FocusContext.Provider>
  );
}
