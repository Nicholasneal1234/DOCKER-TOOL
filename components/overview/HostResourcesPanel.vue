<script setup lang="ts">
import type { HostResources, NetworkMonitor } from '../../types/index'

const resources = ref<HostResources | null>(null)
const network = ref<NetworkMonitor | null>(null)

function fmt(bytes: number) {
  const gb = bytes / 1024 / 1024 / 1024
  return gb >= 1 ? `${gb.toFixed(1)} GB` : `${(bytes / 1024 / 1024).toFixed(0)} MB`
}

function fmtRate(bytes: number) {
  if (bytes < 1024) return `${bytes} B/s`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB/s`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB/s`
}

onMounted(() => {
  const res = new EventSource('/api/host/resources')
  res.onmessage = (e) => { resources.value = JSON.parse(e.data) }

  const net = new EventSource('/api/network/monitor')
  net.onmessage = (e) => { network.value = JSON.parse(e.data) }

  onUnmounted(() => { res.close(); net.close() })
})
</script>

<template>
  <div class="bg-[#161B22] border border-[#30363D] rounded-xl p-5 space-y-4">
    <h3 class="text-sm font-semibold text-white">Host Resources</h3>

    <div v-if="resources">
      <div class="flex justify-between mb-1.5">
        <span class="text-xs text-[#8B949E]">CPU Usage</span>
        <span class="text-xs font-mono text-amber-400">{{ resources.cpu_percent }}%</span>
      </div>
      <div class="h-1.5 bg-[#30363D] rounded-full overflow-hidden">
        <div class="h-full bg-amber-400 rounded-full transition-all duration-500" :style="{ width: `${resources.cpu_percent}%` }" />
      </div>

      <div class="flex justify-between mb-1.5 mt-4">
        <span class="text-xs text-[#8B949E]">Memory</span>
        <span class="text-xs font-mono text-blue-400">{{ fmt(resources.memory_used) }} / {{ fmt(resources.memory_total) }}</span>
      </div>
      <div class="h-1.5 bg-[#30363D] rounded-full overflow-hidden">
        <div class="h-full bg-[#1D63ED] rounded-full transition-all duration-500"
          :style="{ width: `${(resources.memory_used / resources.memory_total * 100).toFixed(0)}%` }" />
      </div>

      <div class="flex justify-between mb-1.5 mt-4">
        <span class="text-xs text-[#8B949E]">Disk</span>
        <span class="text-xs font-mono text-green-400">{{ fmt(resources.disk_used) }}</span>
      </div>
      <div class="h-1.5 bg-[#30363D] rounded-full overflow-hidden">
        <div class="h-full bg-green-400 rounded-full transition-all duration-500"
          :style="{ width: `${(resources.disk_used / resources.disk_total * 100).toFixed(0)}%` }" />
      </div>
      <p class="text-[10px] text-[#8B949E] mt-1">{{ (resources.disk_used / resources.disk_total * 100).toFixed(0) }}% · {{ fmt(resources.disk_total) }} total</p>
    </div>
    <div v-else class="text-xs text-[#8B949E] animate-pulse">Loading…</div>

    <div class="pt-1 border-t border-[#30363D] space-y-2">
      <p class="text-xs text-[#8B949E]">Network I/O</p>
      <div class="flex gap-4">
        <div class="flex items-center gap-1.5">
          <svg class="w-3 h-3 text-cyan-400" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>
          </svg>
          <span class="text-xs font-mono text-cyan-400">{{ network ? fmtRate(network.upload_rate) : '—' }}</span>
        </div>
        <div class="flex items-center gap-1.5">
          <svg class="w-3 h-3 text-pink-400" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>
          </svg>
          <span class="text-xs font-mono text-pink-400">{{ network ? fmtRate(network.download_rate) : '—' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
