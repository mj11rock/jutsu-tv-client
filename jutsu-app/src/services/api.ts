import { getAuth } from './auth';

const BASE_URL = 'https://jut.su';
const isDev = import.meta.env.DEV;

function buildCookieString(): string {
  const auth = getAuth();
  if (!auth?.dle_user_id) return '';
  const parts: string[] = [];
  if (auth.phpsessid) parts.push(`PHPSESSID=${auth.phpsessid}`);
  parts.push(`dle_user_id=${auth.dle_user_id}`);
  parts.push(`dle_password=${auth.dle_password}`);
  if (auth.lb_member_sc) parts.push(`LB_member_sc=${auth.lb_member_sc}`);
  return parts.join('; ');
}

export async function fetchPage(path: string): Promise<Document> {
  let url: string;
  if (path.startsWith('http')) {
    if (isDev) {
      const parsed = new URL(path);
      url = `/api/jutsu${parsed.pathname}`;
    } else {
      url = path;
    }
  } else {
    url = isDev ? `/api/jutsu${path}` : `${BASE_URL}${path}`;
  }

  const headers: Record<string, string> = {
    'Accept': 'text/html,application/xhtml+xml',
  };

  const cookies = buildCookieString();
  if (isDev && cookies) {
    // Pass cookies via custom header, proxy will forward them
    headers['X-Jutsu-Auth'] = cookies;
  } else if (!isDev && cookies) {
    headers['Cookie'] = cookies;
  }

  const res = await fetch(url, {
    credentials: isDev ? 'omit' : 'include',
    headers,
  });
  const buffer = await res.arrayBuffer();
  const decoder = new TextDecoder('windows-1251');
  const html = decoder.decode(buffer);
  const parser = new DOMParser();
  return parser.parseFromString(html, 'text/html');
}
