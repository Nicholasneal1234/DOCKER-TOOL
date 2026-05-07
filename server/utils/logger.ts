import { appendFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import type { LogEntry, LogLevel } from '../../types/index'

const LOG_BASE = join(process.cwd(), 'log')

async function ensureDir(level: LogLevel) {
  await mkdir(join(LOG_BASE, level), { recursive: true })
}

function todayDate() {
  return new Date().toISOString().slice(0, 10)
}

export async function writeLog(level: LogLevel, action: string, target_id: string, message: string) {
  const entry: LogEntry = {
    level,
    timestamp: new Date().toISOString(),
    action,
    target_id,
    message,
  }
  try {
    await ensureDir(level)
    const file = join(LOG_BASE, level, `${todayDate()}.log`)
    await appendFile(file, JSON.stringify(entry) + '\n', 'utf8')
  } catch {
    // Non-fatal: log write failure should not crash the API
  }
}
