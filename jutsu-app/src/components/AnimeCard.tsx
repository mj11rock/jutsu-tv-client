import { useFocusable } from '@noriginmedia/norigin-spatial-navigation';
import { useNavigate } from 'react-router-dom';
import type { Anime } from '../types';
import './AnimeCard.css';

interface Props {
  anime: Anime;
}

export default function AnimeCard({ anime }: Props) {
  const navigate = useNavigate();

  const { ref, focused } = useFocusable({
    onEnterPress: () => navigate(`/anime/${anime.slug}`),
  });

  return (
    <div ref={ref} className={`anime-card ${focused ? 'focused' : ''}`} onClick={() => navigate(`/anime/${anime.slug}`)}>
      <div className="anime-card__image" style={{ backgroundImage: `url(${anime.image})` }} />
      <div className="anime-card__info">
        <div className="anime-card__name">{anime.name}</div>
        <div className="anime-card__meta">{anime.info}</div>
      </div>
    </div>
  );
}
