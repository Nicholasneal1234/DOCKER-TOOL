import { getDocker } from '../../utils/docker'
import { writeLog } from '../../utils/logger'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const docker = getDocker()
  try {
    await docker.getNetwork(id).remove()
    await writeLog('info', 'network.remove', id, `Network ${id} removed`)
    return { success: true }
  } catch (err: any) {
    await writeLog('error', 'network.remove', id, err.message)
    throw createError({ statusCode: 500, message: err.message })
  }
})
