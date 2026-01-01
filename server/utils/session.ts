import { readdir, readFile, stat } from 'node:fs/promises'
import { readdirSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'pathe'
import { consola } from 'consola'

export interface SessionMessage {
  uuid: string
  type: 'user' | 'assistant' | 'tool_result'
  role?: string
  content: unknown
  timestamp: string
  cwd?: string
  gitBranch?: string
  toolUseResult?: unknown
}

export interface SessionInfo {
  id: string
  project: string
  projectPath: string
  lastActivity: number
  label: string
  isActive: boolean
  filePath: string
}

const CLAUDE_DIR = join(homedir(), '.claude')
const PROJECTS_DIR = join(CLAUDE_DIR, 'projects')

export function getClaudeDir() {
  return CLAUDE_DIR
}
export function getProjectsDir() {
  return PROJECTS_DIR
}

export async function listSessions(): Promise<SessionInfo[]> {
  const sessions: SessionInfo[] = []
  try {
    const projects = await readdir(PROJECTS_DIR)
    for (const project of projects) {
      const projectPath = join(PROJECTS_DIR, project)
      const projectStat = await stat(projectPath)
      if (!projectStat.isDirectory()) continue

      const files = await readdir(projectPath)
      for (const file of files) {
        if (!file.endsWith('.jsonl') || file === 'CLAUDE.md') continue
        const filePath = join(projectPath, file)
        const fileStat = await stat(filePath)
        const id = file.replace('.jsonl', '')
        const label = await getSessionLabel(filePath)
        const isActive = Date.now() - fileStat.mtimeMs < 60000

        sessions.push({ id, project: project.replace(/-/g, '/').replace(/^\//, ''), projectPath: project, lastActivity: fileStat.mtimeMs, label, isActive, filePath })
      }
    }
  } catch (e) {
    consola.error('Failed to list sessions:', e)
  }
  return sessions.sort((a, b) => b.lastActivity - a.lastActivity)
}

async function getSessionLabel(filePath: string): Promise<string> {
  try {
    const content = await readFile(filePath, 'utf-8')
    const lines = content.split('\n').filter(Boolean)
    for (const line of lines) {
      const entry = JSON.parse(line)
      if (entry.type === 'user' && entry.message?.content) {
        const text = typeof entry.message.content === 'string'
          ? entry.message.content
          : Array.isArray(entry.message.content)
            ? entry.message.content.find((c: { type: string }) => c.type === 'text')?.text || ''
            : ''
        return text.slice(0, 80) + (text.length > 80 ? '...' : '')
      }
    }
  } catch { /* ignore parse errors */ }
  return 'Untitled session'
}

export async function getSessionMessages(sessionId: string): Promise<SessionMessage[]> {
  const filePath = getSessionFilePath(sessionId)
  if (!filePath) return []

  try {
    const content = await readFile(filePath, 'utf-8')
    return content.split('\n').filter(Boolean).map((line) => {
      const entry = JSON.parse(line)
      return { uuid: entry.uuid || crypto.randomUUID(), type: entry.type, role: entry.message?.role, content: entry.message?.content, timestamp: entry.timestamp, cwd: entry.cwd, gitBranch: entry.gitBranch, toolUseResult: entry.toolUseResult }
    }).filter(m => m.type === 'user' || m.type === 'assistant')
  } catch (e) {
    consola.error('Failed to read session:', e)
    return []
  }
}

export function getSessionFilePath(sessionId: string): string | null {
  const projects = readdirSync(PROJECTS_DIR)
  for (const project of projects) {
    const filePath = join(PROJECTS_DIR, project, `${sessionId}.jsonl`)
    if (existsSync(filePath)) return filePath
  }
  return null
}
