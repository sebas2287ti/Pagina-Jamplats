import { defineConfig, bindings } from 'cf/config'

export default defineConfig({
  worker: {
    name: 'peletizados',
    compatibilityDate: '2026-11-25',
    entrypoint: './worker/index.js',
    workersDev: true,
    assets: {
      notFoundHandling: 'single-page-application',
      runWorkerFirst: ['/api/*', '/uploads/*'],
    },
    env: {
      ASSETS: bindings.assets(),
      JAMPLAST_KV: bindings.kv({ id: 'fd177395242249ac8ce0191172b99802' }),
    },
  },
})
