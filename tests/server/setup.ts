import { vi } from 'vitest'

// Simulate Nitro/h3 auto-imports used by all server handlers
globalThis.defineEventHandler = (fn: any) => fn

globalThis.createError = ({ statusCode, message }: { statusCode: number; message: string }) => {
  const err = new Error(message) as any
  err.statusCode = statusCode
  return err
}

globalThis.getRouterParam = vi.fn()
globalThis.readBody = vi.fn()
globalThis.setHeader = vi.fn()
globalThis.getQuery = vi.fn()
globalThis.useRuntimeConfig = vi.fn().mockReturnValue({ dockerSocket: '' })
