import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockImage = vi.hoisted(() => ({ remove: vi.fn() }))
const mockDocker = vi.hoisted(() => ({ getImage: vi.fn(() => mockImage) }))

vi.mock('../../server/utils/docker', () => ({ getDocker: () => mockDocker }))
vi.mock('../../server/utils/logger', () => ({ writeLog: vi.fn().mockResolvedValue(undefined) }))

import handler from '../../server/api/images/[id].delete'

describe('DELETE /api/images/[id]', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(globalThis as any).getRouterParam.mockReturnValue('abc123')
  })

  it('removes image and returns success', async () => {
    mockImage.remove.mockResolvedValue(undefined)
    expect(await handler({} as any)).toEqual({ success: true })
    expect(mockImage.remove).toHaveBeenCalledWith({ force: true })
  })

  it('throws 500 when remove fails', async () => {
    mockImage.remove.mockRejectedValue(new Error('image in use'))
    const err = await handler({} as any).catch((e: any) => e)
    expect(err.statusCode).toBe(500)
  })
})
