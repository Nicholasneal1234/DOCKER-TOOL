import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockDocker = vi.hoisted(() => ({
  listVolumes: vi.fn(),
  listContainers: vi.fn(),
}))

vi.mock('../../server/utils/docker', () => ({ getDocker: () => mockDocker }))

import handler from '../../server/api/volumes/index.get'

describe('GET /api/volumes', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns volumes with in_use flag', async () => {
    mockDocker.listVolumes.mockResolvedValue({
      Volumes: [{ Name: 'db-data', Driver: 'local', Mountpoint: '/var/lib/docker/volumes/db-data', CreatedAt: '2024-01-01T00:00:00Z' }],
    })
    mockDocker.listContainers.mockResolvedValue([
      { Mounts: [{ Name: 'db-data' }] },
    ])

    const result = await handler({} as any)
    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({ name: 'db-data', driver: 'local', in_use: true })
  })

  it('marks volume as not in_use when unused', async () => {
    mockDocker.listVolumes.mockResolvedValue({
      Volumes: [{ Name: 'unused-vol', Driver: 'local', Mountpoint: '/mnt', CreatedAt: '2024-01-01T00:00:00Z' }],
    })
    mockDocker.listContainers.mockResolvedValue([])

    const result = await handler({} as any)
    expect(result[0].in_use).toBe(false)
  })

  it('returns empty array when docker is unavailable', async () => {
    mockDocker.listVolumes.mockRejectedValue(new Error('socket error'))
    expect(await handler({} as any)).toEqual([])
  })
})
