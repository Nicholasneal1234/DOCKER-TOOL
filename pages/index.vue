<script setup lang="ts">
import type { Container, OverviewStats } from '../types/index'

const clock = ref('')
const updateClock = () => { clock.value = new Date().toLocaleTimeString('en-US', { hour12: false }) }
onMounted(() => { updateClock(); setInterval(updateClock, 1000) })

const { data: stats, refresh: refreshStats } = await useFetch<OverviewStats>('/api/overview/stats')

const logTarget = ref<Container | null>(null)

const showPullModal = ref(false)
const pullImage = ref('')
const pullLines = ref<string[]>([])
const pulling = ref(false)
let pullEs: EventSource | null = null

async function startPull() {
  if (!pullImage.value.trim()) return
  pulling.value = true
  pullLines.value = []
  pullEs?.close()
  pullEs = new EventSource(`/api/images/pull?image=${encodeURIComponent(pullImage.value.trim())}`)
  pullEs.onmessage = (e) => {
    const data = JSON.parse(e.data)
    if (data.error) { pullLines.value.push(`ERROR: ${data.error}`); pulling.value = false; pullEs?.close(); return }
    if (data.done) { pulling.value = false; pullEs?.close(); refreshStats(); return }
    if (data.status) pullLines.value.push(data.id ? `[${data.id}] ${data.status} ${data.progress ?? ''}` : data.status)
  }
}

const showVolumeModal = ref(false)
const newVolName = ref('')
const newVolDriver = ref('local')

async function createVolume() {
  if (!newVolName.value.trim()) return
  await $fetch('/api/volumes', { method: 'POST', body: { name: newVolName.value.trim(), driver: newVolDriver.value } })
  showVolumeModal.value = false
  newVolName.value = ''
  refreshStats()
}
</script>

<template>
  <!-- Header -->
  <header class="flex-shrink-0 h-14 border-b border-[#30363D] bg-[#161B22]/60 backdrop-blur flex items-center px-6 gap-4">
    <div class="flex-1">
      <h1 class="text-base font-semibold text-white">Overview</h1>
    </div>
    <div class="relative">
      <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8B949E]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <input type="text" placeholder="Search containers, images…" class="bg-[#0D1117] border border-[#30363D] rounded-lg pl-9 pr-4 py-1.5 text-sm text-gray-300 placeholder-[#8B949E] focus:outline-none focus:border-[#1D63ED] w-72" />
    </div>
    <button @click="showPullModal = true" class="flex items-center gap-2 bg-[#1D63ED] hover:bg-blue-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      Pull Image
    </button>
    <button @click="refreshStats" class="p-2 rounded-lg border border-[#30363D] text-[#8B949E] hover:text-white">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
        <polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/>
      </svg>
    </button>
    <div class="text-xs text-[#8B949E] font-mono">{{ clock }}</div>
  </header>

  <div class="flex-1 overflow-y-auto p-6 space-y-6">
    <!-- Stat Cards -->
    <div class="grid grid-cols-4 gap-4">
      <OverviewStatCard label="Running" :value="stats?.running ?? 0" subtitle="+running containers" subtitle-color="text-green-400"
        :bar-percent="stats ? (stats.running / (stats.running + stats.stopped) * 100) : 0"
        bar-color="bg-green-400" :bar-label="`${stats?.running ?? 0} / ${(stats?.running ?? 0) + (stats?.stopped ?? 0)} containers`"
        icon-bg="bg-green-500/10">
        <template #icon>
          <svg class="w-5 h-5 text-green-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>
        </template>
      </OverviewStatCard>

      <OverviewStatCard label="Stopped" :value="stats?.stopped ?? 0" subtitle="No change" subtitle-color="text-gray-500"
        :bar-percent="stats ? (stats.stopped / (stats.running + stats.stopped) * 100) : 0"
        bar-color="bg-gray-500" :bar-label="`${stats?.stopped ?? 0} / ${(stats?.running ?? 0) + (stats?.stopped ?? 0)} containers`"
        icon-bg="bg-gray-500/10">
        <template #icon>
          <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
        </template>
      </OverviewStatCard>

      <OverviewStatCard label="Images" :value="stats?.images ?? 0" subtitle="Local images" subtitle-color="text-blue-400"
        icon-bg="bg-blue-500/10">
        <template #icon>
          <svg class="w-5 h-5 text-[#1D63ED]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
        </template>
      </OverviewStatCard>

      <OverviewStatCard label="Volumes" :value="stats?.volumes ?? 0" subtitle="Data volumes" subtitle-color="text-purple-400"
        icon-bg="bg-purple-500/10">
        <template #icon>
          <svg class="w-5 h-5 text-purple-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
          </svg>
        </template>
      </OverviewStatCard>
    </div>

    <!-- Quick Actions -->
    <div class="flex gap-3">
      <button @click="showPullModal = true" class="flex items-center gap-2 text-sm px-4 py-2 rounded-lg bg-[#1D63ED]/10 border border-[#1D63ED]/30 text-[#1D63ED] hover:bg-[#1D63ED]/20">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        Pull Image
      </button>
      <button @click="showVolumeModal = true" class="flex items-center gap-2 text-sm px-4 py-2 rounded-lg bg-purple-500/10 border border-purple-500/30 text-purple-400 hover:bg-purple-500/20">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
        </svg>
        Create Volume
      </button>
    </div>

    <!-- Bottom Row -->
    <div class="grid grid-cols-3 gap-4">
      <OverviewHostResourcesPanel />
      <OverviewActiveContainersPanel @open-log="logTarget = $event" />
    </div>
  </div>

  <!-- Log Modal -->
  <LogModal v-if="logTarget" :container-id="logTarget.id" :container-name="logTarget.name" @close="logTarget = null" />

  <!-- Pull Image Modal -->
  <div v-if="showPullModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
    <div class="bg-[#161B22] border border-[#30363D] rounded-xl w-[520px] flex flex-col shadow-2xl">
      <div class="flex items-center justify-between px-5 py-3 border-b border-[#30363D]">
        <h3 class="text-sm font-semibold text-white">Pull Image</h3>
        <button @click="showPullModal = false; pullLines = []" class="p-1 text-[#8B949E] hover:text-white">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="p-5 space-y-4">
        <div class="flex gap-2">
          <input v-model="pullImage" type="text" placeholder="nginx:latest" :disabled="pulling"
            class="flex-1 bg-[#0D1117] border border-[#30363D] rounded-lg px-3 py-2 text-sm text-gray-300 placeholder-[#8B949E] focus:outline-none focus:border-[#1D63ED]"
            @keyup.enter="startPull" />
          <button @click="startPull" :disabled="pulling"
            class="px-4 py-2 bg-[#1D63ED] hover:bg-blue-600 disabled:opacity-50 text-white text-sm font-medium rounded-lg">
            {{ pulling ? 'Pulling…' : 'Pull' }}
          </button>
        </div>
        <div v-if="pullLines.length" class="bg-[#0D1117] rounded-lg p-3 max-h-48 overflow-y-auto font-mono text-xs text-green-400 space-y-0.5">
          <p v-for="(l, i) in pullLines" :key="i">{{ l }}</p>
        </div>
      </div>
    </div>
  </div>

  <!-- Create Volume Modal -->
  <div v-if="showVolumeModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
    <div class="bg-[#161B22] border border-[#30363D] rounded-xl w-96 flex flex-col shadow-2xl">
      <div class="flex items-center justify-between px-5 py-3 border-b border-[#30363D]">
        <h3 class="text-sm font-semibold text-white">Create Volume</h3>
        <button @click="showVolumeModal = false" class="p-1 text-[#8B949E] hover:text-white">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="p-5 space-y-3">
        <div>
          <label class="text-xs text-[#8B949E] mb-1 block">Volume Name *</label>
          <input v-model="newVolName" type="text" placeholder="my-volume"
            class="w-full bg-[#0D1117] border border-[#30363D] rounded-lg px-3 py-2 text-sm text-gray-300 placeholder-[#8B949E] focus:outline-none focus:border-[#1D63ED]" />
        </div>
        <div>
          <label class="text-xs text-[#8B949E] mb-1 block">Driver</label>
          <input v-model="newVolDriver" type="text" placeholder="local"
            class="w-full bg-[#0D1117] border border-[#30363D] rounded-lg px-3 py-2 text-sm text-gray-300 placeholder-[#8B949E] focus:outline-none focus:border-[#1D63ED]" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button @click="showVolumeModal = false" class="px-4 py-2 text-sm text-[#8B949E] border border-[#30363D] rounded-lg hover:text-white">Cancel</button>
          <button @click="createVolume" class="px-4 py-2 text-sm bg-[#1D63ED] hover:bg-blue-600 text-white rounded-lg">Create</button>
        </div>
      </div>
    </div>
  </div>
</template>
