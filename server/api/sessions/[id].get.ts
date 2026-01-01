export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')
  if (!id) throw createError({ statusCode: 400, message: 'Session ID required' })

  const messages = await getSessionMessages(id)
  return { id, messages }
})
