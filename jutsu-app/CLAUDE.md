# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Samsung Tizen TV app for watching anime from jut.su. Built as a Tizen Web App (`.wgt` package) targeting 1920x1080 resolution with D-pad remote navigation (Samsung Smart Remote VG-TM2360G).

## Commands

```bash
npm run dev        # Start dev server (port 3000, includes CORS proxy for jut.su)
npm run build      # TypeScript check + production build → dist/
npm run lint       # ESLint
npx tsc --noEmit   # Type-check only
```

## Architecture

**Stack:** React 19 + TypeScript + Vite, `@noriginmedia/norigin-spatial-navigation` for TV remote D-pad navigation, `react-router-dom` with HashRouter.

### Key layers

- **`src/services/api.ts`** — HTTP layer. In dev mode, routes requests through Vite proxy (`/api/jutsu → jut.su`) to bypass CORS. Passes auth cookies via `X-Jutsu-Auth` header through proxy. Decodes responses from windows-1251 encoding.

- **`src/services/parser.ts`** — HTML scraping. Parses jut.su pages using DOMParser. Three video source extraction methods in priority order: (1) `data-player-*` attributes on `.wap_player`, (2) `<source>` tags in `video#my-player_html5_api`, (3) regex in `<script>` tags.

- **`src/services/auth.ts`** — DLE CMS authentication. Stores `dle_user_id` + `dle_password` cookies in localStorage. Supports login via credentials POST or manual cookie entry.

- **`src/services/storage.ts`** — localStorage persistence for favorites, watch history (last 50), and video playback progress (resume position).

### Navigation pattern

Every interactive element needs BOTH `useFocusable({ onEnterPress })` for TV remote AND `onClick` for mouse/browser testing. The spatial navigation library only fires on keyboard Enter, not mouse clicks.

### TV-specific concerns

- Fixed viewport: 1920×1080, no responsive design needed
- Safe zone: 54px margins (5% overscan)
- Back button (keyCode 10009) must be handled on every screen — exits app on home, navigates back elsewhere
- Media keys must be registered via `tizen.tvinputdevice.registerKey()` (see `src/utils/keys.ts`)
- Tizen config at `public/config.xml` — requires `tv.inputdevice` and `internet` privileges

### Proxy setup (dev only)

`vite.config.ts` proxies `/api/jutsu/*` → `https://jut.su/*` with auth cookie forwarding. The `configure` callback reads `X-Jutsu-Auth` header and sets it as `Cookie` on the proxied request.
