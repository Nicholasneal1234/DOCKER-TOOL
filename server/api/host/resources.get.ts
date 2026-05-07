import si from 'systeminformation'

export default defineEventHandler(async (event) => {
  setHeader(event, 'Content-Type', 'text/event-stream')
  setHeader(event, 'Cache-Control', 'no-cache')
  setHeader(event, 'Connection', 'keep-alive')

  const send = (data: object) => {
    event.node.res.write(`data: ${JSON.stringify(data)}\n\n`)
  }

  const push = async () => {
    const [cpu, mem, disk] = await Promise.all([
      si.currentLoad(),
      si.mem(),
      si.fsSize(),
    ])
    const mainDisk = disk[0] ?? { used: 0, size: 1 }
    send({
      cpu_percent: parseFloat(cpu.currentLoad.toFixed(1)),
      memory_used: mem.active,
      memory_total: mem.total,
      disk_used: mainDisk.used,
      disk_total: mainDisk.size,
    })
  }

  await push()
  const timer = setInterval(push, 3000)

  event.node.req.on('close', () => clearInterval(timer))
})
