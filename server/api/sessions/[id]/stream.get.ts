import { watch } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { createEventStream } from 'h3'
import { consola } from 'consola'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'Session ID required' })

  const filePath = getSessionFilePath(id)
  if (!filePath) throw createError({ statusCode: 404, message: 'Session not found' })

  const eventStream = createEventStream(event)
  let lastSize = 0

  try {
    const initialStat = await stat(filePath)
    lastSize = initialStat.size
  } catch { /* file may not exist yet */ }

  const watcher = watch(filePath, async (eventType: string) => {
    if (eventType !== 'change') return
    try {
      const content = await readFile(filePath, 'utf-8')
      const newSize = Buffer.byteLength(content, 'utf-8')
      if (newSize <= lastSize) return

      const lines = content.split('\n').filter(Boolean)
      const messages = lines.map((line: string) => {
        try {
          const entry = JSON.parse(line)
          return { uuid: entry.uuid, type: entry.type, role: entry.message?.role, content: entry.message?.content, timestamp: entry.timestamp }
        } catch { return null }
      }).filter((m): m is NonNullable<typeof m> => m !== null && (m.type === 'user' || m.type === 'assistant'))

      await eventStream.push(JSON.stringify({ messages }))
      lastSize = newSize
    } catch (e) {
      consola.error('Stream error:', e)
    }
  })

  eventStream.onClosed(() => watcher.close())
  return eventStream.send()
})
