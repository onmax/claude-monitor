export function formatRelativeTime(ms: number): string {
  const diff = Date.now() - ms
  if (diff < 60000) return 'now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`
  return `${Math.floor(diff / 86400000)}d`
}

export function formatTime(date: Date | string): string {
  return new Date(date).toLocaleTimeString()
}

export function truncateText(text: string, length: number): string {
  return text.length > length ? `${text.slice(0, length)}...` : text
}
