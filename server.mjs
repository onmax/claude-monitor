import { readFileSync } from 'node:fs'
import { createServer } from 'node:https'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))

const handler = await import('./.output/server/index.mjs').then(m => m.default || m)

const httpsOptions = {
  key: readFileSync(join(__dirname, 'certs', 'key.pem')),
  cert: readFileSync(join(__dirname, 'certs', 'cert.pem'))
}

const port = process.env.PORT || 4821
const host = process.env.HOST || '0.0.0.0'

const server = createServer(httpsOptions, handler)
server.listen(port, host, () => {
  console.log(`HTTPS server listening on https://${host}:${port}`)
})
