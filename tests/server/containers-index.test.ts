import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockContainer = vi.hoisted(() => ({
  inspect: vi.fn(),
  stats: vi.fn(),
}))

const mockDocker = vi.hoisted(() => ({
  listContainers: vi.fn(),
  getContainer: vi.fn(() => mockContainer),
}))

vi.mock('../../server/utils/docker', () => ({
  getDocker: () => mockDocker,
  calcCpuPercent: vi.fn().mockReturnValue(5.5),
  calcMemPercent: vi.fn().mockReturnValue(30.0),
  uptimeFromStarted: vi.fn().mockReturnValue('2h 30m'),
}))

import handler from '../../server/api/containers/index.get'

const baseInfo = {
  Id: 'abc123def456789',
  Names: ['/web'],
  Image: 'nginx:latest',
  State: 'running',
  Status: 'Up 2 hours',
  Ports: [{ PublicPort: 80 }],
}

describe('GET /api/containers', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockContainer.inspect.mockResolvedValue({ State: { StartedAt: '2024-01-01T00:00:00Z' } })
    mockContainer.stats.mockImplementation((_opts: any, cb: any) => cb(null, {}))
  })

  it('returns running container with stats', async () => {
    mockDocker.listContainers.mockResolvedValue([baseInfo])
    const result = await handler({} as any)

    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({
      id: 'abc123def456',
      name: 'web',
      image: 'nginx:latest',
      state: 'running',
      ports: ['80'],
      cpu_percent: 5.5,
      memory_percent: 30,
      uptime: '2h 30m',
    })
  })

  it('returns stopped container without stats', async () => {
    mockDocker.listContainers.mockResolvedValue([{ ...baseInfo, State: 'exited', Ports: [] }])
    const result = await handler({} as any)

    expect(result[0].cpu_percent).toBe(0)
    expect(result[0].memory_percent).toBe(0)
    expect(result[0].uptime).toBe('—')
    expect(mockContainer.inspect).not.toHaveBeenCalled()
  })

  it('returns empty array when docker is unavailable', async () => {
    mockDocker.listContainers.mockRejectedValue(new Error('socket error'))
    expect(await handler({} as any)).toEqual([])
  })
})
