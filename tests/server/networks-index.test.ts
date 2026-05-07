import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockDocker = vi.hoisted(() => ({ listNetworks: vi.fn() }))

vi.mock('../../server/utils/docker', () => ({ getDocker: () => mockDocker }))

import handler from '../../server/api/networks/index.get'

const mockNetwork = {
  Id: 'abc123def456789012',
  Name: 'my-net',
  Driver: 'bridge',
  Scope: 'local',
  Containers: { 'cid1': { Name: 'web' } },
  Created: '2024-01-01T00:00:00Z',
  IPAM: { Config: [{ Subnet: '172.17.0.0/16', Gateway: '172.17.0.1' }] },
}

describe('GET /api/networks', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns mapped networks', async () => {
    mockDocker.listNetworks.mockResolvedValue([mockNetwork])
    const result = await handler({} as any)

    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({
      id: 'abc123def456',
      name: 'my-net',
      driver: 'bridge',
      scope: 'local',
      containers: ['web'],
      subnet: '172.17.0.0/16',
      gateway: '172.17.0.1',
    })
  })

  it('handles network with no containers', async () => {
    mockDocker.listNetworks.mockResolvedValue([{ ...mockNetwork, Containers: {} }])
    const result = await handler({} as any)
    expect(result[0].containers).toEqual([])
  })

  it('returns empty array when docker is unavailable', async () => {
    mockDocker.listNetworks.mockRejectedValue(new Error('socket error'))
    expect(await handler({} as any)).toEqual([])
  })
})
