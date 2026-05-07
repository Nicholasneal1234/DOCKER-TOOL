import { getDocker } from '../../utils/docker'

export default defineEventHandler(async () => {
  try {
    const docker = getDocker()
    const [containers, images, volumeData] = await Promise.all([
      docker.listContainers({ all: true }),
      docker.listImages(),
      docker.listVolumes(),
    ])
    const running = containers.filter(c => c.State === 'running').length
    const stopped = containers.length - running
    return { running, stopped, images: images.length, volumes: volumeData.Volumes?.length ?? 0 }
  } catch {
    return { running: 0, stopped: 0, images: 0, volumes: 0 }
  }
})
