import { getDocker } from '../../utils/docker'
import type { DockerImage } from '../../../types/index'

export default defineEventHandler(async (): Promise<DockerImage[]> => {
  try {
    const docker = getDocker()
    const [images, containers] = await Promise.all([
      docker.listImages({ all: false }),
      docker.listContainers({ all: true }),
    ])
    const usedImageIds = new Set(containers.map(c => c.ImageID))
    return images.map(img => ({
      id: img.Id.replace('sha256:', '').slice(0, 12),
      tags: img.RepoTags ?? ['<none>:<none>'],
      size: img.Size,
      created: new Date(img.Created * 1000).toISOString(),
      in_use: usedImageIds.has(img.Id),
    }))
  } catch {
    return []
  }
})
