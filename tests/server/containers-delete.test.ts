import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockContainer = vi.hoisted(() => ({ remove: vi.fn() }))
const mockDocker = vi.hoisted(() => ({ getContainer: vi.fn(() => mockContainer) }))

vi.mock('../../server/utils/docker', () => ({ getDocker: () => mockDocker }))
vi.mock('../../server/utils/logger', () => ({ writeLog: vi.fn().mockResolvedValue(undefined) }))

import handler from '../../server/api/containers/[id].delete'

describe('DELETE /api/containers/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(globalThis as any).getRouterParam.mockReturnValue('abc123')
  })

  it('removes container and returns success', async () => {
    mockContainer.remove.mockResolvedValue(undefined)
    expect(await handler({} as any)).toEqual({ success: true })
    expect(mockContainer.remove).toHaveBeenCalledWith({ force: true })
  })

  it('throws 500 when remove fails', async () => {
    mockContainer.remove.mockRejectedValue(new Error('No such container'))
    const err = await handler({} as any).catch((e: any) => e)
    expect(err.statusCode).toBe(500)
  })
})
