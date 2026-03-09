import { useRef, useEffect } from 'react';
import { useFocusable, FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import './Row.css';

interface Props {
  title: string;
  children: React.ReactNode;
}

export default function Row({ title, children }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { ref, focusKey, focusedSelf, hasFocusedChild } = useFocusable({
    trackChildren: true,
    saveLastFocusedChild: true,
  });

  useEffect(() => {
    if (hasFocusedChild && scrollRef.current) {
      const focused = scrollRef.current.querySelector('.focused');
      if (focused) {
        const container = scrollRef.current;
        const scrollLeft = (focused as HTMLElement).offsetLeft - container.offsetWidth / 2 + (focused as HTMLElement).offsetWidth / 2;
        container.scrollTo({ left: Math.max(0, scrollLeft), behavior: 'smooth' });
      }
    }
  }, [hasFocusedChild]);

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className={`row ${focusedSelf || hasFocusedChild ? 'row--active' : ''}`}>
        <h2 className="row__title">{title}</h2>
        <div ref={scrollRef} className="row__scroll">
          {children}
        </div>
      </div>
    </FocusContext.Provider>
  );
}
