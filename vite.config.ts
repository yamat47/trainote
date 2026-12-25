import { cloudflare } from '@cloudflare/vite-plugin';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // The generated types are committed as worker-configuration.d.ts (make typegen).
  plugins: [react(), cloudflare({ types: { generate: false } })],
});
