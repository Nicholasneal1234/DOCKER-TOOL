import si from 'systeminformation'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Content-Type', 'text/event-stream')
  setHeader(event, 'Cache-Control', 'no-cache')
  setHeader(event, 'Connection', 'keep-alive')

  let prev: any = null

  const push = async () => {
    const stats = await si.networkStats()
    const iface = stats[0]
    if (!iface) return

    if (prev) {
      const upload = Math.max(0, iface.tx_bytes - prev.tx_bytes)
      const download = Math.max(0, iface.rx_bytes - prev.rx_bytes)
      event.node.res.write(`data: ${JSON.stringify({ upload_rate: upload, download_rate: download })}\n\n`)
    }
    prev = iface
  }

  await push()
  const timer = setInterval(push, 3000)

  event.node.req.on('close', () => clearInterval(timer))
})
