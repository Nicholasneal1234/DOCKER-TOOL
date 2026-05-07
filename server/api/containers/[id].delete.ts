import { getDocker } from '../../utils/docker'
import { writeLog } from '../../utils/logger'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const docker = getDocker()
  try {
    const container = docker.getContainer(id)
    await container.remove({ force: true })
    await writeLog('info', 'container.remove', id, `Container ${id} removed`)
    return { success: true }
  } catch (err: any) {
    await writeLog('error', 'container.remove', id, err.message)
    throw createError({ statusCode: 500, message: err.message })
  }
})
