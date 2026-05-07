import { getDocker } from '../../utils/docker'
import { writeLog } from '../../utils/logger'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const image = String(query.image || '')
  if (!image) throw createError({ statusCode: 400, message: 'image query param required' })

  setHeader(event, 'Content-Type', 'text/event-stream')
  setHeader(event, 'Cache-Control', 'no-cache')
  setHeader(event, 'Connection', 'keep-alive')

  const docker = getDocker()

  try {
    await new Promise<void>((resolve, reject) => {
      docker.pull(image, (err: Error | null, stream: any) => {
        if (err) return reject(err)

        stream.on('data', (chunk: Buffer) => {
          try {
            const json = JSON.parse(chunk.toString('utf8'))
            event.node.res.write(`data: ${JSON.stringify(json)}\n\n`)
          } catch {}
        })

        stream.on('end', () => resolve())
        stream.on('error', reject)
      })
    })
    await writeLog('info', 'image.pull', image, `Pulled ${image}`)
    event.node.res.write('data: {"status":"Pull complete","done":true}\n\n')
  } catch (err: any) {
    await writeLog('error', 'image.pull', image, err.message)
    event.node.res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`)
  }

  event.node.res.end()
})
