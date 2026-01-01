export default defineEventHandler(async () => {
  const sessions = await listSessions()
  return sessions
})
