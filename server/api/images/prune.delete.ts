import { getDocker } from '../../utils/docker'
import { writeLog } from '../../utils/logger'

export default defineEventHandler(async () => {
  const docker = getDocker()
  try {
    const result = await docker.pruneImages()
    await writeLog('info', 'image.prune', 'dangling', `Pruned ${result.ImagesDeleted?.length ?? 0} images`)
    return result
  } catch (err: any) {
    await writeLog('error', 'image.prune', 'dangling', err.message)
    throw createError({ statusCode: 500, message: err.message })
  }
})
