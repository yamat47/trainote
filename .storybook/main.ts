import type { StorybookConfig } from '@storybook/react-vite';

// Storybook renders design/src, the design system's source. It has its own Vite config
// because the app's one starts the Cloudflare Worker, which a story never needs.
const config: StorybookConfig = {
  stories: ['../design/src/**/*.stories.tsx'],
  storySorts: [{ order: ['Foundations', 'Navigation', 'Lists', 'Entry', 'Actions', 'Numbers'] }],
  addons: ['@storybook/addon-docs'],
  framework: {
    name: '@storybook/react-vite',
    options: { builder: { viteConfigPath: '.storybook/vite.config.ts' } },
  },
  // The container binds 0.0.0.0; only the host's browser may reach it.
  core: { disableTelemetry: true, allowedHosts: ['localhost', '127.0.0.1'] },
  // Server-side docgen, Storybook 11's default, reads component types through the compiler API
  // that TypeScript 7 no longer has, so Controls and the Docs args table would show no props.
  // react-docgen parses the source with Babel and does not depend on the TypeScript version.
  // Storybook 12 removes this builder docgen.
  features: { docgenServer: false },
  typescript: { reactDocgen: 'react-docgen' },
};

export default config;
