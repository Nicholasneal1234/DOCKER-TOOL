import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockNetwork = vi.hoisted(() => ({ remove: vi.fn() }))
const mockDocker = vi.hoisted(() => ({ getNetwork: vi.fn(() => mockNetwork) }))

vi.mock('../../server/utils/docker', () => ({ getDocker: () => mockDocker }))
vi.mock('../../server/utils/logger', () => ({ writeLog: vi.fn().mockResolvedValue(undefined) }))

import handler from '../../server/api/networks/[id].delete'

describe('DELETE /api/networks/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(globalThis as any).getRouterParam.mockReturnValue('abc123')
  })

  it('removes network and returns success', async () => {
    mockNetwork.remove.mockResolvedValue(undefined)
    expect(await handler({} as any)).toEqual({ success: true })
    expect(mockDocker.getNetwork).toHaveBeenCalledWith('abc123')
  })

  it('throws 500 when remove fails', async () => {
    mockNetwork.remove.mockRejectedValue(new Error('active endpoints'))
    const err = await handler({} as any).catch((e: any) => e)
    expect(err.statusCode).toBe(500)
  })
})
