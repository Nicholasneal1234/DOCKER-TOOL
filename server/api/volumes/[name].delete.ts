import { getDocker } from '../../utils/docker'
import { writeLog } from '../../utils/logger'

export default defineEventHandler(async (event) => {
  const name = getRouterParam(event, 'name')!
  const docker = getDocker()
  try {
    await docker.getVolume(name).remove()
    await writeLog('info', 'volume.remove', name, `Volume ${name} removed`)
    return { success: true }
  } catch (err: any) {
    await writeLog('error', 'volume.remove', name, err.message)
    throw createError({ statusCode: 500, message: err.message })
  }
})
