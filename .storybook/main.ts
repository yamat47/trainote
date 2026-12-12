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
  // Storybook 11 reads component types on the server through TypeScript's API, which TypeScript
  // 7.0 does not ship. With react-docgen installed it then falls back to builder docgen by itself
  // and prints a long warning about TypeScript on every run. This flag asks for the same builder
  // docgen outright, which leaves only the short deprecation notice. Remove the flag and the
  // react-docgen dev dependency once `typescript` is 7.1 or newer: Storybook uses server-side
  // docgen from there, and Storybook 12 has no builder docgen.
  features: { docgenServer: false },
};

export default config;
