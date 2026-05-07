import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockDocker = vi.hoisted(() => ({
  listImages: vi.fn(),
  listContainers: vi.fn(),
}))

vi.mock('../../server/utils/docker', () => ({ getDocker: () => mockDocker }))

import handler from '../../server/api/images/index.get'

describe('GET /api/images', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns mapped images with in_use flag', async () => {
    const imageId = 'sha256:abc123def456789'
    mockDocker.listImages.mockResolvedValue([{
      Id: imageId,
      RepoTags: ['nginx:latest'],
      Size: 1024 * 1024 * 50,
      Created: Math.floor(Date.now() / 1000),
    }])
    mockDocker.listContainers.mockResolvedValue([{ ImageID: imageId }])

    const result = await handler({} as any)
    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({
      id: 'abc123def456',
      tags: ['nginx:latest'],
      in_use: true,
    })
  })

  it('marks image as not in_use when no containers use it', async () => {
    mockDocker.listImages.mockResolvedValue([{
      Id: 'sha256:abc123def456',
      RepoTags: ['redis:7'],
      Size: 0,
      Created: 0,
    }])
    mockDocker.listContainers.mockResolvedValue([])

    const result = await handler({} as any)
    expect(result[0].in_use).toBe(false)
  })

  it('returns empty array when docker is unavailable', async () => {
    mockDocker.listImages.mockRejectedValue(new Error('socket error'))
    expect(await handler({} as any)).toEqual([])
  })
})
