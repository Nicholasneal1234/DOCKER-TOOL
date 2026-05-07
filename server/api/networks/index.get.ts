import { getDocker } from '../../utils/docker'
import type { DockerNetwork } from '../../../types/index'

export default defineEventHandler(async (): Promise<DockerNetwork[]> => {
  try {
    const docker = getDocker()
    const networks = await docker.listNetworks()
    return networks.map(n => {
      const ipam = (n.IPAM?.Config ?? [])[0] ?? {}
      return {
        id: (n.Id ?? '').slice(0, 12),
        name: n.Name,
        driver: n.Driver,
        scope: n.Scope,
        containers: Object.values(n.Containers ?? {}).map((c: any) => c.Name),
        created: n.Created ?? new Date().toISOString(),
        subnet: ipam.Subnet,
        gateway: ipam.Gateway,
      }
    })
  } catch {
    return []
  }
})
