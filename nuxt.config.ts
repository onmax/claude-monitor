import { existsSync } from 'node:fs'
import { join } from 'node:path'

const certsPath = join(process.cwd(), 'certs')
const hasSSL = existsSync(join(certsPath, 'cert.pem'))

export default defineNuxtConfig({
  modules: ['@nuxt/eslint', '@nuxt/ui', '@vueuse/nuxt'],
  ssr: true,
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],
  devServer: hasSSL
    ? {
        https: {
          key: join(certsPath, 'key.pem'),
          cert: join(certsPath, 'cert.pem')
        }
      }
    : undefined,
  compatibilityDate: '2025-01-15',
  nitro: {
    experimental: { websocket: true }
  },
  eslint: { config: { stylistic: { commaDangle: 'never', braceStyle: '1tbs' } } }
})
