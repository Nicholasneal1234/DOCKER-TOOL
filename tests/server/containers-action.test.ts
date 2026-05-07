import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockContainer = vi.hoisted(() => ({
  start: vi.fn().mockResolvedValue(undefined),
  stop: vi.fn().mockResolvedValue(undefined),
  restart: vi.fn().mockResolvedValue(undefined),
  pause: vi.fn().mockResolvedValue(undefined),
  unpause: vi.fn().mockResolvedValue(undefined),
}))

const mockDocker = vi.hoisted(() => ({
  getContainer: vi.fn(() => mockContainer),
}))

vi.mock('../../server/utils/docker', () => ({ getDocker: () => mockDocker }))
vi.mock('../../server/utils/logger', () => ({ writeLog: vi.fn().mockResolvedValue(undefined) }))

import handler from '../../server/api/containers/[id]/action.post'

describe('POST /api/containers/[id]/action', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(globalThis as any).getRouterParam.mockReturnValue('abc123')
  })

  it.each(['start', 'stop', 'restart', 'pause', 'unpause'] as const)(
    'performs %s action successfully',
    async (action) => {
      ;(globalThis as any).readBody.mockResolvedValue({ action })
      expect(await handler({} as any)).toEqual({ success: true })
      expect(mockContainer[action]).toHaveBeenCalled()
    }
  )

  it('throws 400 for unknown action', async () => {
    ;(globalThis as any).readBody.mockResolvedValue({ action: 'kill' })
    const err = await handler({} as any).catch((e: any) => e)
    expect(err.statusCode).toBe(400)
  })

  it('throws 500 when docker fails', async () => {
    ;(globalThis as any).readBody.mockResolvedValue({ action: 'start' })
    mockContainer.start.mockRejectedValue(new Error('container not found'))
    const err = await handler({} as any).catch((e: any) => e)
    expect(err.statusCode).toBe(500)
  })
})
