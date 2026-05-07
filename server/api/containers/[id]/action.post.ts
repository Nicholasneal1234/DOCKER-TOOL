import { getDocker } from '../../../utils/docker'
import { writeLog } from '../../../utils/logger'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const { action } = await readBody<{ action: string }>(event)
  const docker = getDocker()
  const container = docker.getContainer(id)

  const valid = ['start', 'stop', 'restart', 'pause', 'unpause']
  if (!valid.includes(action)) {
    throw createError({ statusCode: 400, message: `Unknown action: ${action}` })
  }

  try {
    if (action === 'start') await container.start()
    else if (action === 'stop') await container.stop()
    else if (action === 'restart') await container.restart()
    else if (action === 'pause') await container.pause()
    else await container.unpause()

    await writeLog('info', `container.${action}`, id, `Container ${id} ${action}`)
    return { success: true }
  } catch (err: any) {
    await writeLog('error', `container.${action}`, id, err.message)
    throw createError({ statusCode: 500, message: err.message })
  }
})
