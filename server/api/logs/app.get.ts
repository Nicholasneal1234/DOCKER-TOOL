import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { LogEntry, LogLevel } from '../../../types/index'

const LOG_BASE = join(process.cwd(), 'log')

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const date = String(query.date || new Date().toISOString().slice(0, 10))
  const level = String(query.level || 'all')
  const search = String(query.search || '')
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 20))

  const levels: LogLevel[] = level === 'all' ? ['info', 'error'] : [level as LogLevel]

  let allEntries: LogEntry[] = []

  for (const lvl of levels) {
    const filePath = join(LOG_BASE, lvl, `${date}.log`)
    try {
      const content = await readFile(filePath, 'utf8')
      for (const raw of content.trim().split('\n').filter(Boolean)) {
        try { allEntries.push(JSON.parse(raw)) } catch {}
      }
    } catch {
      // file may not exist for this date/level
    }
  }

  allEntries.sort((a, b) => b.timestamp.localeCompare(a.timestamp))

  const infoCount = allEntries.filter(e => e.level === 'info').length
  const errorCount = allEntries.filter(e => e.level === 'error').length

  if (search) {
    const q = search.toLowerCase()
    allEntries = allEntries.filter(e =>
      e.action.toLowerCase().includes(q) ||
      e.target_id.toLowerCase().includes(q) ||
      e.message.toLowerCase().includes(q)
    )
  }

  const total = allEntries.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const entries = allEntries.slice((page - 1) * limit, page * limit)

  return { entries, total, totalPages, page, infoCount, errorCount }
})
