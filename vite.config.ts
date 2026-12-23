import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const PRODUCTION_CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net",
  "font-src 'self' https://cdn.jsdelivr.net",
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join('; ');

function injectProductionCsp(): Plugin {
  return {
    name: 'inject-production-csp',
    transformIndexHtml(html, ctx) {
      if (!ctx.bundle) {
        return html;
      }
      return html.replace(
        '<meta charset="UTF-8" />',
        `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${PRODUCTION_CSP};" />`,
      );
    },
  };
}

export default defineConfig({
  base: '/grade_split/',
  plugins: [react(), tailwindcss(), injectProductionCsp()],
});
