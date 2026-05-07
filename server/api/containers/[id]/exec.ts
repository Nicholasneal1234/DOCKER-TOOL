import { getDocker } from '../../../utils/docker'

export default defineWebSocketHandler({
  async open(peer) {
    const url = new URL(peer.request?.url ?? '', 'http://localhost')
    const id = url.pathname.split('/').at(-2) ?? ''

    const docker = getDocker()
    const container = docker.getContainer(id)

    const exec = await container.exec({
      AttachStdin: true,
      AttachStdout: true,
      AttachStderr: true,
      Tty: true,
      Cmd: ['/bin/sh'],
    })

    const stream: any = await exec.start({ hijack: true, stdin: true })
    ;(peer as any)._dockerStream = stream

    stream.on('data', (chunk: Buffer) => {
      peer.send(chunk.toString('utf8'))
    })

    stream.on('end', () => peer.close())
  },

  message(peer, msg) {
    const stream = (peer as any)._dockerStream
    if (stream) stream.write(msg.text())
  },

  close(peer) {
    const stream = (peer as any)._dockerStream
    if (stream) stream.destroy()
  },
})
