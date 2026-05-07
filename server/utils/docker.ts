import Dockerode from 'dockerode'

let _docker: Dockerode | null = null

export function getDocker(): Dockerode {
  if (!_docker) {
    const config = useRuntimeConfig()
    _docker = new Dockerode({ socketPath: config.dockerSocket || '/var/run/docker.sock' })
  }
  return _docker
}

export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`
}

export function calcCpuPercent(stats: any): number {
  const cpuDelta = stats.cpu_stats.cpu_usage.total_usage - stats.precpu_stats.cpu_usage.total_usage
  const systemDelta = stats.cpu_stats.system_cpu_usage - stats.precpu_stats.system_cpu_usage
  const numCpus = stats.cpu_stats.online_cpus || stats.cpu_stats.cpu_usage.percpu_usage?.length || 1
  if (systemDelta <= 0 || cpuDelta < 0) return 0
  return parseFloat(((cpuDelta / systemDelta) * numCpus * 100).toFixed(2))
}

export function calcMemPercent(stats: any): number {
  const usage = stats.memory_stats.usage - (stats.memory_stats.stats?.cache || 0)
  const limit = stats.memory_stats.limit
  if (!limit) return 0
  return parseFloat(((usage / limit) * 100).toFixed(2))
}

export function uptimeFromStarted(startedAt: string): string {
  if (!startedAt || startedAt.startsWith('0001')) return '—'
  const diff = Date.now() - new Date(startedAt).getTime()
  const s = Math.floor(diff / 1000)
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  if (m < 60) return `${m}m`
  const h = Math.floor(m / 60)
  if (h < 24) return `${h}h ${m % 60}m`
  const d = Math.floor(h / 24)
  return `${d}d ${h % 24}h`
}
