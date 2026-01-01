import type { SessionInfo, SessionMessage } from '~~/server/utils/session'

export function useSession() {
  const sessions = useState<SessionInfo[]>('sessions', () => [])
  const currentSessionId = useState<string | null>('currentSessionId', () => null)
  const messages = useState<SessionMessage[]>('messages', () => [])
  const loading = useState('loading', () => false)
  const eventSource = shallowRef<EventSource | null>(null)

  const currentSession = computed(() => sessions.value.find(s => s.id === currentSessionId.value))

  async function fetchSessions() {
    sessions.value = await $fetch<SessionInfo[]>('/api/sessions')
  }

  async function selectSession(id: string) {
    loading.value = true
    currentSessionId.value = id
    closeStream()

    try {
      const data = await $fetch<{ id: string, messages: SessionMessage[] }>(`/api/sessions/${id}`)
      messages.value = data.messages

      if (import.meta.client) {
        const es = new EventSource(`/api/sessions/${id}/stream`)
        es.onmessage = (e) => {
          try {
            const update = JSON.parse(e.data)
            if (update.messages) messages.value = update.messages
          } catch { /* ignore parse errors */ }
        }
        es.onerror = () => es.close()
        eventSource.value = es
      }
    } catch (e) {
      console.error('Failed to load session:', e)
    } finally {
      loading.value = false
    }
  }

  function closeStream() {
    eventSource.value?.close()
    eventSource.value = null
  }

  onScopeDispose(closeStream)

  return {
    sessions: readonly(sessions),
    currentSession,
    currentSessionId: readonly(currentSessionId),
    messages: readonly(messages),
    loading: readonly(loading),
    fetchSessions,
    selectSession,
    closeStream
  }
}
