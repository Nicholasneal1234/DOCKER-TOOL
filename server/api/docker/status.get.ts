import { getDocker } from '../../utils/docker'

export default defineEventHandler(async () => {
  try {
    const docker = getDocker()
    await docker.ping()
    return { status: 'running' }
  } catch {
    return { status: 'disconnected' }
  }
})
