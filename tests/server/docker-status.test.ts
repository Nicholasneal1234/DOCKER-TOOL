import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockDocker = vi.hoisted(() => ({ ping: vi.fn() }))

vi.mock('../../server/utils/docker', () => ({ getDocker: () => mockDocker }))

import handler from '../../server/api/docker/status.get'

describe('GET /api/docker/status', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns running when ping succeeds', async () => {
    mockDocker.ping.mockResolvedValue(undefined)
    expect(await handler({} as any)).toEqual({ status: 'running' })
  })

  it('returns disconnected when ping fails', async () => {
    mockDocker.ping.mockRejectedValue(new Error('ECONNREFUSED'))
    expect(await handler({} as any)).toEqual({ status: 'disconnected' })
  })
})
