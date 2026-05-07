import { getDocker } from '../../utils/docker'
import { writeLog } from '../../utils/logger'

export default defineEventHandler(async (event) => {
  const { name, driver = 'local' } = await readBody<{ name: string; driver?: string }>(event)
  if (!name) throw createError({ statusCode: 400, message: 'name is required' })

  const docker = getDocker()
  try {
    const vol = await docker.createVolume({ Name: name, Driver: driver })
    await writeLog('info', 'volume.create', name, `Volume ${name} created`)
    return { name: vol.name, driver: vol.driver }
  } catch (err: any) {
    await writeLog('error', 'volume.create', name, err.message)
    throw createError({ statusCode: 500, message: err.message })
  }
})
