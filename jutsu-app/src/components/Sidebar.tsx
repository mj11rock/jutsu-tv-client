import { useFocusable, FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import { useNavigate, useLocation } from 'react-router-dom';
import './Sidebar.css';

const menuItems = [
  { path: '/', label: 'Главная', icon: '⌂' },
  { path: '/catalog', label: 'Каталог', icon: '▦' },
  { path: '/favorites', label: 'Избранное', icon: '★' },
  { path: '/history', label: 'История', icon: '↻' },
];

function SidebarItem({ path, label, icon, isActive }: { path: string; label: string; icon: string; isActive: boolean }) {
  const navigate = useNavigate();
  const { ref, focused } = useFocusable({
    onEnterPress: () => navigate(path),
  });

  return (
    <div ref={ref} className={`sidebar-item ${focused ? 'focused' : ''} ${isActive ? 'active' : ''}`} onClick={() => navigate(path)}>
      <span className="sidebar-item__icon">{icon}</span>
      <span className="sidebar-item__label">{label}</span>
    </div>
  );
}

export default function Sidebar() {
  const location = useLocation();
  const { ref, focusKey } = useFocusable({ trackChildren: true });

  return (
    <FocusContext.Provider value={focusKey}>
      <nav ref={ref} className="sidebar">
        <div className="sidebar__logo">JUTSU</div>
        {menuItems.map((item) => (
          <SidebarItem
            key={item.path}
            {...item}
            isActive={location.pathname === item.path}
          />
        ))}
      </nav>
    </FocusContext.Provider>
  );
}
