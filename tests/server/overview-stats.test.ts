import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockDocker = vi.hoisted(() => ({
  listContainers: vi.fn(),
  listImages: vi.fn(),
  listVolumes: vi.fn(),
}))

vi.mock('../../server/utils/docker', () => ({ getDocker: () => mockDocker }))

import handler from '../../server/api/overview/stats.get'

describe('GET /api/overview/stats', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns correct counts', async () => {
    mockDocker.listContainers.mockResolvedValue([
      { State: 'running' },
      { State: 'running' },
      { State: 'exited' },
    ])
    mockDocker.listImages.mockResolvedValue([{}, {}, {}, {}])
    mockDocker.listVolumes.mockResolvedValue({ Volumes: [{}, {}] })

    expect(await handler({} as any)).toEqual({ running: 2, stopped: 1, images: 4, volumes: 2 })
  })

  it('returns zeros when docker is unavailable', async () => {
    mockDocker.listContainers.mockRejectedValue(new Error('socket error'))

    expect(await handler({} as any)).toEqual({ running: 0, stopped: 0, images: 0, volumes: 0 })
  })

  it('handles null Volumes list', async () => {
    mockDocker.listContainers.mockResolvedValue([])
    mockDocker.listImages.mockResolvedValue([])
    mockDocker.listVolumes.mockResolvedValue({ Volumes: null })

    expect(await handler({} as any)).toMatchObject({ volumes: 0 })
  })
})
