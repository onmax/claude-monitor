import { createHighlighter, type Highlighter } from 'shiki'

let highlighter: Highlighter | null = null

export async function useShiki() {
  if (!highlighter) {
    highlighter = await createHighlighter({
      themes: ['github-dark'],
      langs: ['javascript', 'typescript', 'vue', 'html', 'css', 'json', 'bash', 'markdown', 'python', 'rust', 'go']
    })
  }
  return highlighter
}

export function highlightCode(code: string, lang: string): string {
  if (!highlighter) return escapeHtml(code)
  try {
    return highlighter.codeToHtml(code, { lang: lang || 'text', theme: 'github-dark' })
  } catch {
    return `<pre class="shiki"><code>${escapeHtml(code)}</code></pre>`
  }
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}
