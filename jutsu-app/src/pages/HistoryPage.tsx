import { useFocusable, FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import AnimeCard from '../components/AnimeCard';
import { getHistory } from '../services/storage';
import './CatalogPage.css';

export default function HistoryPage() {
  const history = getHistory();
  const { ref, focusKey } = useFocusable({ trackChildren: true });

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="catalog-page">
        <h1 className="catalog-title">История просмотра</h1>
        {history.length === 0 ? (
          <div className="catalog-empty">Вы ещё ничего не смотрели</div>
        ) : (
          <div className="catalog-grid">
            {history.map((h) => (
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
          </div>
        )}
      </div>
    </FocusContext.Provider>
  );
}
