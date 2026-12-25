import { bindings, defineConfig, triggers } from 'cf/config';

// The Access application in front of the Worker (docs/requirements.md).
const accessAud = '462b3c5e4250c32653c929bb5f47600eb544d6e11b0c1747ea66bbe0615ab294';

export default defineConfig({
  worker: {
    name: 'trainote',
    entrypoint: 'worker/index.ts',
    compatibilityDate: '2026-10-23',
    observability: { enabled: true },
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*'],
    },
    // Sunday 20:00 in Asia/Tokyo, written in UTC. Cloudflare numbers the days 1 to 7,
    // so the day is spelled out.
    triggers: [triggers.scheduled({ schedule: '0 11 * * SUN' })],
    env: {
      DB: bindings.d1({ name: 'trainote', id: '7f0a88bc-9c70-414e-84f8-0964400dab4b' }),
      ACCESS_TEAM_DOMAIN: bindings.text('yamat47.cloudflareaccess.com'),
      ACCESS_AUD: bindings.text(accessAud),
      // Web Push. The private half of this key pair is the secret VAPID_PRIVATE_KEY.
      VAPID_PUBLIC_KEY: bindings.text(
        'BL6wJk6KFraF-5uHUz1I040RLzxyXp4QJWkyoO5-42-TQCMODP12waAI9BB1IkTVoqEU-Vkj39v0uHm1uzzeEJI',
      ),
      VAPID_SUBJECT: bindings.text('mailto:yamat47.thirddown@gmail.com'),
      // The model that splits a note into entries, and the one the coach answers with.
      STRUCTURE_MODEL: bindings.text('claude-sonnet-5-6'),
      COACH_MODEL: bindings.text('claude-opus-5-6'),
      // Set with `make secret`; .dev.vars locally.
      ANTHROPIC_API_KEY: bindings.secret(),
      VAPID_PRIVATE_KEY: bindings.secret(),
    },
    // Local dev only: the dev server fakes the Access identity so ctx.access.getIdentity()
    // returns the owner without a login.
    access: {
      dev: {
        aud: accessAud,
        identity: { email: 'yamat47.thirddown@gmail.com' },
      },
    },
  },
});
