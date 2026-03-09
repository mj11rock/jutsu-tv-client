import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  base: './',
  server: {
    host: true,
    port: 3000,
    proxy: {
      '/api/jutsu': {
        target: 'https://jut.su',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/jutsu/, ''),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            // Read auth from a custom header and set as Cookie
            const authCookie = proxyReq.getHeader('X-Jutsu-Auth') as string | undefined;
            if (authCookie) {
              proxyReq.setHeader('Cookie', authCookie);
              proxyReq.removeHeader('X-Jutsu-Auth');
            }
          });
        },
      },
    },
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
  },
})
