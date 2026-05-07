import { getDocker } from '../../utils/docker'
import { writeLog } from '../../utils/logger'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const docker = getDocker()
  try {
    await docker.getImage(id).remove({ force: true })
    await writeLog('info', 'image.remove', id, `Image ${id} removed`)
    return { success: true }
  } catch (err: any) {
    await writeLog('error', 'image.remove', id, err.message)
    throw createError({ statusCode: 500, message: err.message })
  }
})
