const AUTH_KEY = 'jutsu_auth';

export interface AuthData {
  dle_user_id: string;
  dle_password: string;
  phpsessid?: string;
  lb_member_sc?: string;
}

export function getAuth(): AuthData | null {
  try {
    const val = localStorage.getItem(AUTH_KEY);
    return val ? JSON.parse(val) : null;
  } catch {
    return null;
  }
}

export function saveAuth(auth: AuthData): void {
  localStorage.setItem(AUTH_KEY, JSON.stringify(auth));
}

export function clearAuth(): void {
  localStorage.removeItem(AUTH_KEY);
}

export function isAuthenticated(): boolean {
  const auth = getAuth();
  return !!(auth?.dle_user_id && auth?.dle_password);
}

export function buildCookieHeader(): string {
  const auth = getAuth();
  if (!auth) return '';
  const parts: string[] = [];
  if (auth.phpsessid) parts.push(`PHPSESSID=${auth.phpsessid}`);
  parts.push(`dle_user_id=${auth.dle_user_id}`);
  parts.push(`dle_password=${auth.dle_password}`);
  if (auth.lb_member_sc) parts.push(`LB_member_sc=${auth.lb_member_sc}`);
  return parts.join('; ');
}

export async function loginWithCredentials(
  username: string,
  password: string
): Promise<AuthData> {
  const isDev = import.meta.env.DEV;
  const baseUrl = isDev ? '/api/jutsu' : 'https://jut.su';

  const formData = new URLSearchParams();
  formData.append('login_name', username);
  formData.append('login_password', password);
  formData.append('login', 'submit');

  const res = await fetch(baseUrl + '/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
    redirect: 'manual',
    credentials: isDev ? 'omit' : 'include',
  });

  // DLE sets cookies in response after successful login
  // In dev mode (proxy), we can read Set-Cookie from the response
  const setCookies = res.headers.get('set-cookie') || '';
  const auth = parseCookies(setCookies);

  // Also try parsing from response body (DLE sometimes returns a page with cookies)
  if (!auth.dle_user_id) {
    // Try fetching the page to see if we're logged in
    const buffer = await res.arrayBuffer();
    const decoder = new TextDecoder('windows-1251');
    const html = decoder.decode(buffer);

    // Check for login error indicators
    if (html.includes('login_error') || html.includes('Неверный логин')) {
      throw new Error('Неверный логин или пароль');
    }
  }

  if (!auth.dle_user_id) {
    throw new Error('Не удалось войти. Попробуйте ввести куки вручную.');
  }

  saveAuth(auth);
  return auth;
}

function parseCookies(setCookieHeader: string): AuthData {
  const auth: AuthData = { dle_user_id: '', dle_password: '' };

  const cookieStr = setCookieHeader;
  const uidMatch = cookieStr.match(/dle_user_id=([^;]+)/);
  const pwdMatch = cookieStr.match(/dle_password=([^;]+)/);
  const sidMatch = cookieStr.match(/PHPSESSID=([^;]+)/);
  const lbMatch = cookieStr.match(/LB_member_sc=([^;]+)/);

  if (uidMatch) auth.dle_user_id = uidMatch[1];
  if (pwdMatch) auth.dle_password = pwdMatch[1];
  if (sidMatch) auth.phpsessid = sidMatch[1];
  if (lbMatch) auth.lb_member_sc = lbMatch[1];

  return auth;
}
