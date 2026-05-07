import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockVolume = vi.hoisted(() => ({ remove: vi.fn() }))
const mockDocker = vi.hoisted(() => ({ getVolume: vi.fn(() => mockVolume) }))

vi.mock('../../server/utils/docker', () => ({ getDocker: () => mockDocker }))
vi.mock('../../server/utils/logger', () => ({ writeLog: vi.fn().mockResolvedValue(undefined) }))

import handler from '../../server/api/volumes/[name].delete'

describe('DELETE /api/volumes/[name]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(globalThis as any).getRouterParam.mockReturnValue('db-data')
  })

  it('removes volume and returns success', async () => {
    mockVolume.remove.mockResolvedValue(undefined)
    expect(await handler({} as any)).toEqual({ success: true })
    expect(mockDocker.getVolume).toHaveBeenCalledWith('db-data')
  })

  it('throws 500 when remove fails', async () => {
    mockVolume.remove.mockRejectedValue(new Error('volume in use'))
    const err = await handler({} as any).catch((e: any) => e)
    expect(err.statusCode).toBe(500)
  })
})
