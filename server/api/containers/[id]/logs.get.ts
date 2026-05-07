import { getDocker } from '../../../utils/docker'

export default defineEventHandler(async (event) => {
  const id = getRouterParam(event, 'id')!
  setHeader(event, 'Content-Type', 'text/event-stream')
  setHeader(event, 'Cache-Control', 'no-cache')
  setHeader(event, 'Connection', 'keep-alive')
  // Flush headers immediately so the browser sees SSE before any data arrives
  event.node.res.flushHeaders()

  const docker = getDocker()
  const container = docker.getContainer(id)

  // Check if container uses TTY (TTY streams have no 8-byte multiplexer header)
  let isTty = false
  try {
    const info = await container.inspect()
    isTty = info.Config?.Tty ?? false
  } catch {}

  const stream: any = await container.logs({
    follow: true,
    stdout: true,
    stderr: true,
    tail: 200,
  })

  let closed = false

  const send = (payload: object) => {
    if (closed || event.node.res.writableEnded) return
    try { event.node.res.write(`data: ${JSON.stringify(payload)}\n\n`) } catch {}
  }

  // Return a Promise so H3 keeps the response open until the stream ends.
  // Without this, the async handler returns undefined immediately and H3
  // closes the response before any log data arrives.
  return new Promise<void>((resolve) => {
    stream.on('data', (chunk: Buffer) => {
      if (isTty) {
        // TTY containers: raw bytes, no multiplexer header
        const line = chunk.toString('utf8').replace(/\r?\n$/, '')
        if (line) send({ line, streamType: 'out' })
        return
      }
      // Non-TTY: Docker multiplexer format [type,0,0,0][size 4B][payload]
      // A single chunk may contain multiple frames, so parse them all.
      let offset = 0
      while (offset + 8 <= chunk.length) {
        const streamType: 'out' | 'err' = chunk[offset] === 2 ? 'err' : 'out'
        const size = chunk.readUInt32BE(offset + 4)
        if (offset + 8 + size > chunk.length) break
        const line = chunk.slice(offset + 8, offset + 8 + size).toString('utf8').replace(/\r?\n$/, '')
        if (line) send({ line, streamType })
        offset += 8 + size
      }
    })

    stream.on('end', () => {
      send({ line: '[stream ended]', streamType: 'out' })
      event.node.res.end()
      resolve()
    })

    stream.on('error', () => {
      closed = true
      event.node.res.end()
      resolve()
    })

    event.node.req.on('close', () => {
      closed = true
      stream.destroy()
      resolve()
    })
  })
})
