import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockDocker = vi.hoisted(() => ({ pruneImages: vi.fn() }))

vi.mock('../../server/utils/docker', () => ({ getDocker: () => mockDocker }))
vi.mock('../../server/utils/logger', () => ({ writeLog: vi.fn().mockResolvedValue(undefined) }))

import handler from '../../server/api/images/prune.delete'

describe('DELETE /api/images/prune', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns prune result on success', async () => {
    const pruneResult = { ImagesDeleted: [{ Deleted: 'sha256:abc' }], SpaceReclaimed: 1024 }
    mockDocker.pruneImages.mockResolvedValue(pruneResult)
    expect(await handler({} as any)).toEqual(pruneResult)
  })

  it('throws 500 when prune fails', async () => {
    mockDocker.pruneImages.mockRejectedValue(new Error('daemon error'))
    const err = await handler({} as any).catch((e: any) => e)
    expect(err.statusCode).toBe(500)
  })
})
