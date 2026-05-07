import { getDocker } from '../../../utils/docker'
import { writeLog } from '../../../utils/logger'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  const body = await readBody<{ name?: string; ports?: Record<string, string> }>(event)
  const docker = getDocker()

  const ExposedPorts: Record<string, {}> = {}
  const PortBindings: Record<string, { HostPort: string }[]> = {}

  for (const [container, host] of Object.entries(body.ports ?? {})) {
    const key = `${container}/tcp`
    ExposedPorts[key] = {}
    PortBindings[key] = [{ HostPort: host }]
  }

  try {
    const container = await docker.createContainer({
      Image: id,
      name: body.name,
      ExposedPorts,
      HostConfig: { PortBindings },
    })
    await container.start()
    await writeLog('info', 'image.run', id, `Started container from ${id}`)
    return { id: container.id.slice(0, 12) }
  } catch (err: any) {
    await writeLog('error', 'image.run', id, err.message)
    throw createError({ statusCode: 500, message: err.message })
  }
})
