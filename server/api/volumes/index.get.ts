import { getDocker } from '../../utils/docker'
import type { DockerVolume } from '../../../types/index'

export default defineEventHandler(async (): Promise<DockerVolume[]> => {
  try {
    const docker = getDocker()
    const [volumeData, containers] = await Promise.all([
      docker.listVolumes(),
      docker.listContainers({ all: true }),
    ])
    const usedMounts = new Set(
      containers.flatMap(c => c.Mounts?.map(m => m.Name).filter(Boolean) ?? [])
    )
    return (volumeData.Volumes ?? []).map(v => ({
      name: v.Name,
      driver: v.Driver,
      mountpoint: v.Mountpoint,
      created: v.CreatedAt ?? new Date().toISOString(),
      in_use: usedMounts.has(v.Name),
    }))
  } catch {
    return []
  }
})
