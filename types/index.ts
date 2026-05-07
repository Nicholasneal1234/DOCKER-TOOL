export interface Container {
  id: string
  name: string
  image: string
  state: 'running' | 'exited' | 'paused' | 'restarting'
  status: string
  ports: string[]
  cpu_percent: number
  memory_percent: number
  uptime: string
}

export interface DockerImage {
  id: string
  tags: string[]
  size: number
  created: string
  in_use: boolean
}

export interface DockerVolume {
  name: string
  driver: string
  mountpoint: string
  created: string
  in_use: boolean
}

export interface DockerNetwork {
  id: string
  name: string
  driver: string
  scope: string
  containers: string[]
  created: string
  subnet?: string
  gateway?: string
}

export interface OverviewStats {
  running: number
  stopped: number
  images: number
  volumes: number
}

export interface HostResources {
  cpu_percent: number
  memory_used: number
  memory_total: number
  disk_used: number
  disk_total: number
}

export interface NetworkMonitor {
  upload_rate: number
  download_rate: number
}

export type LogLevel = 'info' | 'warn' | 'error' | 'debug'

export interface LogEntry {
  level: LogLevel
  timestamp: string
  action: string
  target_id: string
  message: string
}

export interface PullProgress {
  status: string
  id?: string
  progressDetail?: {
    current?: number
    total?: number
  }
  progress?: string
  error?: string
}
