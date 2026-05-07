import { vi, describe, it, expect, beforeEach } from 'vitest'

const mockDocker = vi.hoisted(() => ({ createVolume: vi.fn() }))

vi.mock('../../server/utils/docker', () => ({ getDocker: () => mockDocker }))
vi.mock('../../server/utils/logger', () => ({ writeLog: vi.fn().mockResolvedValue(undefined) }))

import handler from '../../server/api/volumes/index.post'

describe('POST /api/volumes', () => {
  beforeEach(() => vi.clearAllMocks())

  it('creates volume and returns name and driver', async () => {
    ;(globalThis as any).readBody.mockResolvedValue({ name: 'my-vol', driver: 'local' })
    mockDocker.createVolume.mockResolvedValue({ name: 'my-vol', driver: 'local' })

    expect(await handler({} as any)).toEqual({ name: 'my-vol', driver: 'local' })
    expect(mockDocker.createVolume).toHaveBeenCalledWith({ Name: 'my-vol', Driver: 'local' })
  })

  it('defaults driver to local when not provided', async () => {
    ;(globalThis as any).readBody.mockResolvedValue({ name: 'my-vol' })
    mockDocker.createVolume.mockResolvedValue({ name: 'my-vol', driver: 'local' })

    await handler({} as any)
    expect(mockDocker.createVolume).toHaveBeenCalledWith({ Name: 'my-vol', Driver: 'local' })
  })

  it('throws 400 when name is missing', async () => {
    ;(globalThis as any).readBody.mockResolvedValue({ driver: 'local' })

    const err = await handler({} as any).catch((e: any) => e)
    expect(err.statusCode).toBe(400)
  })

  it('throws 500 when createVolume fails', async () => {
    ;(globalThis as any).readBody.mockResolvedValue({ name: 'my-vol' })
    mockDocker.createVolume.mockRejectedValue(new Error('volume exists'))

    const err = await handler({} as any).catch((e: any) => e)
    expect(err.statusCode).toBe(500)
  })
})
