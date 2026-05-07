import { getDocker, calcCpuPercent, calcMemPercent, uptimeFromStarted } from '../../utils/docker'
import type { Container } from '../../../types/index'

export default defineEventHandler(async (): Promise<Container[]> => {
  let docker: ReturnType<typeof getDocker>
  let list: Awaited<ReturnType<ReturnType<typeof getDocker>['listContainers']>>
  try {
    docker = getDocker()
    list = await docker.listContainers({ all: true })
  } catch {
    return []
  }

  const results = await Promise.all(list.map(async (info) => {
    let cpu_percent = 0
    let memory_percent = 0
    let uptime = '—'

    if (info.State === 'running') {
      try {
        const container = docker.getContainer(info.Id)
        const inspect = await container.inspect()
        uptime = uptimeFromStarted(inspect.State.StartedAt)

        const stats: any = await new Promise((resolve, reject) => {
          container.stats({ stream: false }, (err: Error | null, data: any) => {
            if (err) reject(err)
            else resolve(data)
          })
        })
        cpu_percent = calcCpuPercent(stats)
        memory_percent = calcMemPercent(stats)
      } catch {
        // container may have stopped between list and inspect
      }
    }

    const portList = (info.Ports ?? [])
      .filter(p => p.PublicPort)
      .map(p => String(p.PublicPort))

    return {
      id: info.Id.slice(0, 12),
      name: (info.Names[0] || '').replace(/^\//, ''),
      image: info.Image,
      state: info.State as Container['state'],
      status: info.Status,
      ports: portList,
      cpu_percent,
      memory_percent,
      uptime,
    }
  }))

  return results
})
