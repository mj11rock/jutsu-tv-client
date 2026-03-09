import { useState } from 'react';
import { useFocusable, FocusContext } from '@noriginmedia/norigin-spatial-navigation';
import { loginWithCredentials, saveAuth } from '../services/auth';
import type { AuthData } from '../services/auth';
import './LoginPage.css';

type Tab = 'login' | 'cookie';

interface Props {
  onSuccess: () => void;
}

function FocusableButton({ label, onClick, className }: { label: string; onClick: () => void; className?: string }) {
  const { ref, focused } = useFocusable({ onEnterPress: onClick });
  return (
    <button ref={ref} className={`login-btn ${focused ? 'focused' : ''} ${className || ''}`} type="button" onClick={onClick}>
      {label}
    </button>
  );
}

function FocusableInput({ value, onChange, placeholder, type }: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type?: string;
}) {
  const { ref, focused } = useFocusable({
    onEnterPress: () => {
      const el = (ref as React.RefObject<HTMLDivElement>).current?.querySelector('input');
      el?.focus();
    },
  });

  return (
    <div ref={ref} className={`login-input-wrap ${focused ? 'focused' : ''}`}>
      <input
        className="login-input"
        type={type || 'text'}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.keyCode === 10009) (e.target as HTMLInputElement).blur();
        }}
      />
    </div>
  );
}

export default function LoginPage({ onSuccess }: Props) {
  const [tab, setTab] = useState<Tab>('cookie');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [userId, setUserId] = useState('');
  const [dlePassword, setDlePassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { ref, focusKey } = useFocusable({ trackChildren: true });

  const handleLogin = async () => {
    if (!username || !password) {
      setError('Введите логин и пароль');
      return;
    }
    setError('');
    setLoading(true);
    try {
      await loginWithCredentials(username, password);
      onSuccess();
    } catch (e: any) {
      setError(e.message || 'Ошибка авторизации');
    } finally {
      setLoading(false);
    }
  };

  const handleCookieLogin = () => {
    if (!userId || !dlePassword) {
      setError('Введите dle_user_id и dle_password');
      return;
    }
    const auth: AuthData = {
      dle_user_id: userId.trim(),
      dle_password: dlePassword.trim(),
    };
    saveAuth(auth);
    onSuccess();
  };

  const handleSkip = () => {
    onSuccess();
  };

  return (
    <FocusContext.Provider value={focusKey}>
      <div ref={ref} className="login-page">
        <div className="login-card">
          <div className="login-logo">JUTSU TV</div>
          <p className="login-desc">Войдите для доступа к Jutsu+ контенту</p>

          <div className="login-tabs">
            <FocusableButton
              label="Через куки"
              onClick={() => setTab('cookie')}
              className={tab === 'cookie' ? 'active' : ''}
            />
            <FocusableButton
              label="Логин / Пароль"
              onClick={() => setTab('login')}
              className={tab === 'login' ? 'active' : ''}
            />
          </div>

          {tab === 'login' && (
            <div className="login-form">
              <FocusableInput value={username} onChange={setUsername} placeholder="Логин" />
              <FocusableInput value={password} onChange={setPassword} placeholder="Пароль" type="password" />
              <FocusableButton label={loading ? 'Вход...' : 'Войти'} onClick={handleLogin} className="primary" />
            </div>
          )}

          {tab === 'cookie' && (
            <div className="login-form">
              <p className="login-hint">
                Откройте jut.su в браузере → F12 → Storage → Cookies.
                Скопируйте значения dle_user_id и dle_password.
              </p>
              <FocusableInput value={userId} onChange={setUserId} placeholder="dle_user_id (например: 387623)" />
              <FocusableInput value={dlePassword} onChange={setDlePassword} placeholder="dle_password (хеш)" />
              <FocusableButton label="Сохранить и войти" onClick={handleCookieLogin} className="primary" />
            </div>
          )}

          {error && <div className="login-error">{error}</div>}

          <FocusableButton label="Пропустить (без подписки)" onClick={handleSkip} className="skip" />
        </div>
      </div>
    </FocusContext.Provider>
  );
}
