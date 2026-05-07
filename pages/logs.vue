<script setup lang="ts">
import type { Container, LogEntry } from '../types/index'

// ── Tab ──────────────────────────────────────────────────────────────────────
const activeTab = ref<'container' | 'app'>('container')

// ── Container Logs ───────────────────────────────────────────────────────────
type LogLine = { line: string; streamType: 'out' | 'err'; time: string }

const { data: allContainers } = await useFetch<Container[]>('/api/containers')

// Initialize selectedId directly from the already-resolved useFetch data
// (cannot rely on watch + immediate here because the watcher on selectedId
//  would be registered AFTER the value is set, so it would never fire)
const containers = allContainers.value ?? []
const selectedId = ref(
  containers.find((c: Container) => c.state === 'running')?.id ?? containers[0]?.id ?? ''
)

const logLines = ref<LogLine[]>([])
const logFilter = ref('')
const autoScroll = ref(true)
const isStreaming = ref(false)
const logEl = ref<HTMLDivElement>()
let es: EventSource | null = null

function connectStream(id: string) {
  es?.close()
  logLines.value = []
  isStreaming.value = true
  es = new EventSource(`/api/containers/${id}/logs`)
  es.onmessage = (e) => {
    const { line, streamType } = JSON.parse(e.data) as { line: string; streamType?: 'out' | 'err' }
    const now = new Date()
    const time = now.toTimeString().slice(0, 8) + '.' + String(now.getMilliseconds()).padStart(3, '0')
    logLines.value.push({ line, streamType: streamType ?? 'out', time })
    if (logLines.value.length > 5000) logLines.value.splice(0, logLines.value.length - 5000)
    if (autoScroll.value) nextTick(() => {
      if (logEl.value) logEl.value.scrollTop = logEl.value.scrollHeight
    })
  }
  es.onerror = () => { isStreaming.value = false }
}

// Initial connection on mount; watch handles subsequent container switches
onMounted(() => { if (selectedId.value) connectStream(selectedId.value) })
watch(selectedId, (id) => { if (id) connectStream(id) })

onUnmounted(() => { es?.close() })

const selectedName = computed(() =>
  allContainers.value?.find(c => c.id === selectedId.value)?.name ?? ''
)

const filteredLines = computed(() =>
  logFilter.value
    ? logLines.value.filter(l => l.line.toLowerCase().includes(logFilter.value.toLowerCase()))
    : logLines.value
)

function exportContainerLogs() {
  const text = filteredLines.value.map(l => `${l.time} [${l.streamType.toUpperCase()}] ${l.line}`).join('\n')
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(new Blob([text], { type: 'text/plain' })),
    download: `${selectedName.value || selectedId.value}-logs.txt`,
  })
  a.click()
  URL.revokeObjectURL(a.href)
}

// ── App Logs ─────────────────────────────────────────────────────────────────
const appDate = ref(new Date().toISOString().slice(0, 10))
const appLevel = ref<'all' | 'info' | 'error'>('all')
const appLevels = ['all', 'info', 'error'] as const
const appSearch = ref('')
const appPage = ref(1)
const APP_LIMIT = 20

const { data: appData, refresh: refreshApp } = useFetch(() =>
  `/api/logs/app?date=${appDate.value}&level=${appLevel.value}&search=${encodeURIComponent(appSearch.value)}&page=${appPage.value}&limit=${APP_LIMIT}`
)

watch([appDate, appLevel, appSearch], () => { appPage.value = 1 })

const appEntries = computed<LogEntry[]>(() => (appData.value as any)?.entries ?? [])
const appTotal = computed<number>(() => (appData.value as any)?.total ?? 0)
const appTotalPages = computed<number>(() => (appData.value as any)?.totalPages ?? 1)
const appInfoCount = computed<number>(() => (appData.value as any)?.infoCount ?? 0)
const appErrorCount = computed<number>(() => (appData.value as any)?.errorCount ?? 0)

function fmtTime(iso: string) {
  return new Date(iso).toTimeString().slice(0, 12).replace(/(\d{2}:\d{2}:\d{2})\.(\d{3}).*/, '$1.$2')
}
</script>

<template>
  <header class="flex-shrink-0 h-14 border-b border-[#30363D] bg-[#161B22]/60 backdrop-blur flex items-center px-6 gap-4">
    <div class="flex-1"><h1 class="text-base font-semibold text-white">Logs</h1></div>
    <!-- Tab switcher -->
    <div class="flex gap-1 bg-[#0D1117] border border-[#30363D] rounded-lg p-1">
      <button
        @click="activeTab = 'container'"
        class="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md font-medium transition-all"
        :class="activeTab === 'container'
          ? 'bg-[#1D63ED]/20 text-white border-b-2 border-[#1D63ED]'
          : 'text-[#8B949E] hover:text-white border-b-2 border-transparent'"
      >
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
        </svg>
        Container Logs
      </button>
      <button
        @click="activeTab = 'app'"
        class="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-md font-medium transition-all"
        :class="activeTab === 'app'
          ? 'bg-[#1D63ED]/20 text-white border-b-2 border-[#1D63ED]'
          : 'text-[#8B949E] hover:text-white border-b-2 border-transparent'"
      >
        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
          <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
        App Logs
      </button>
    </div>
  </header>

  <!-- ── CONTAINER LOGS ─────────────────────────────────────────────────── -->
  <template v-if="activeTab === 'container'">
    <!-- Toolbar -->
    <div class="flex-shrink-0 flex items-center gap-3 px-6 py-3 border-b border-[#30363D] bg-[#161B22]/40">
      <!-- Container selector -->
      <div class="relative">
        <select
          v-model="selectedId"
          class="appearance-none bg-[#0D1117] border border-[#30363D] rounded-lg pl-3 pr-8 py-1.5 text-sm text-gray-300 focus:outline-none focus:border-[#1D63ED] cursor-pointer"
        >
          <option v-if="!allContainers?.length" value="">No containers</option>
          <option v-for="c in allContainers" :key="c.id" :value="c.id">
            {{ c.name }} ({{ c.state }})
          </option>
        </select>
        <svg class="absolute right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8B949E] pointer-events-none" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="6 9 12 15 18 9"/></svg>
      </div>

      <!-- Filter -->
      <div class="relative flex-1 max-w-xs">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8B949E]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input v-model="logFilter" type="text" placeholder="Filter logs…"
          class="w-full bg-[#0D1117] border border-[#30363D] rounded-lg pl-9 pr-4 py-1.5 text-sm text-gray-300 placeholder-[#8B949E] focus:outline-none focus:border-[#1D63ED]" />
      </div>

      <div class="flex items-center gap-3 ml-auto">
        <!-- Streaming indicator -->
        <span class="flex items-center gap-1.5 text-xs font-medium" :class="isStreaming ? 'text-green-400' : 'text-[#8B949E]'">
          <span class="w-1.5 h-1.5 rounded-full flex-shrink-0" :class="isStreaming ? 'bg-green-400 animate-pulse' : 'bg-[#8B949E]'" />
          {{ isStreaming ? 'Streaming' : 'Disconnected' }}
        </span>

        <!-- Auto-scroll toggle -->
        <label class="flex items-center gap-1.5 text-xs text-[#8B949E] cursor-pointer select-none">
          <span class="relative inline-flex w-7 h-4">
            <input type="checkbox" v-model="autoScroll" class="sr-only peer">
            <span class="w-full h-full bg-[#30363D] peer-checked:bg-[#1D63ED] rounded-full transition-colors" />
            <span class="absolute left-0.5 top-0.5 w-3 h-3 bg-white rounded-full transition-transform peer-checked:translate-x-3" />
          </span>
          Auto-scroll
        </label>

        <button @click="logLines = []"
          class="text-xs px-2.5 py-1.5 rounded-lg border border-[#30363D] text-[#8B949E] hover:text-white hover:border-[#484F58] transition-colors">
          Clear
        </button>
        <button @click="exportContainerLogs"
          class="text-xs px-2.5 py-1.5 rounded-lg border border-[#30363D] text-[#8B949E] hover:text-white hover:border-[#484F58] transition-colors flex items-center gap-1">
          <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          Export
        </button>
      </div>
    </div>

    <!-- Log view -->
    <div ref="logEl" class="flex-1 overflow-y-auto bg-[#0D1117] font-mono text-xs leading-6 p-4">
      <div v-for="(entry, i) in filteredLines" :key="i"
        class="flex gap-3 px-1 py-px rounded hover:bg-white/[0.02]">
        <span class="text-[#8B949E] flex-shrink-0 select-none">{{ entry.time }}</span>
        <span class="flex-shrink-0 px-1 rounded text-[10px] self-center font-semibold"
          :class="entry.streamType === 'err'
            ? 'bg-red-500/10 text-red-400'
            : 'bg-white/5 text-[#8B949E]'">
          {{ entry.streamType === 'err' ? 'ERR' : 'OUT' }}
        </span>
        <span class="break-all whitespace-pre-wrap"
          :class="entry.streamType === 'err' ? 'text-red-400/90' : 'text-green-400/80'">
          {{ entry.line }}
        </span>
      </div>
      <div v-if="filteredLines.length === 0" class="flex items-center gap-2 text-[#8B949E] px-1 py-2">
        <span v-if="!selectedId">Select a container above to start streaming logs.</span>
        <span v-else-if="logLines.length === 0">Waiting for logs…</span>
        <span v-else>No lines match the filter.</span>
      </div>
      <!-- Blinking cursor -->
      <div v-if="isStreaming" class="flex gap-3 px-1 py-px">
        <span class="text-green-400/30 animate-pulse">▌</span>
      </div>
    </div>

    <!-- Status bar -->
    <div class="flex-shrink-0 flex items-center justify-between px-6 py-2 border-t border-[#30363D] bg-[#161B22]/60">
      <span class="text-[10px] text-[#8B949E] font-mono">
        {{ filteredLines.length }} lines
        <template v-if="logFilter"> (filtered from {{ logLines.length }})</template>
        <template v-if="selectedName"> · {{ selectedName }}</template>
        · tail -f
      </span>
      <span class="text-[10px] text-[#8B949E]">
        Last: <span :class="isStreaming ? 'text-green-400' : 'text-[#8B949E]'">{{ isStreaming ? 'live' : '—' }}</span>
      </span>
    </div>
  </template>

  <!-- ── APP LOGS ───────────────────────────────────────────────────────── -->
  <template v-if="activeTab === 'app'">
    <!-- Toolbar -->
    <div class="flex-shrink-0 flex items-center gap-3 px-6 py-3 border-b border-[#30363D] bg-[#161B22]/40">
      <!-- Level filter -->
      <div class="flex gap-1 bg-[#0D1117] border border-[#30363D] rounded-lg p-1">
        <button v-for="lvl in appLevels" :key="lvl"
          @click="appLevel = lvl"
          class="text-xs px-3 py-1 rounded-md font-medium transition-all capitalize"
          :class="appLevel === lvl ? 'bg-[#1D63ED]/20 text-white' : 'text-[#8B949E] hover:text-white'">
          {{ lvl === 'all' ? 'All' : lvl.charAt(0).toUpperCase() + lvl.slice(1) }}
        </button>
      </div>

      <!-- Date -->
      <div class="relative">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8B949E]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
        <input v-model="appDate" type="date"
          class="bg-[#0D1117] border border-[#30363D] rounded-lg pl-9 pr-3 py-1.5 text-sm text-gray-300 focus:outline-none focus:border-[#1D63ED]" />
      </div>

      <!-- Search -->
      <div class="relative flex-1 max-w-xs">
        <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8B949E]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        <input v-model="appSearch" type="text" placeholder="Search action, target, message…"
          class="w-full bg-[#0D1117] border border-[#30363D] rounded-lg pl-9 pr-4 py-1.5 text-sm text-gray-300 placeholder-[#8B949E] focus:outline-none focus:border-[#1D63ED]" />
      </div>

      <button @click="refreshApp"
        class="ml-auto p-2 rounded-lg border border-[#30363D] text-[#8B949E] hover:text-white transition-colors">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
      </button>
    </div>

    <div class="flex-1 overflow-y-auto p-6 space-y-4">
      <!-- Summary cards -->
      <div class="grid grid-cols-4 gap-4">
        <div class="bg-[#161B22] border border-[#30363D] rounded-xl px-4 py-3 flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-[#1D63ED]/10 flex items-center justify-center flex-shrink-0">
            <svg class="w-4 h-4 text-[#1D63ED]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
          </div>
          <div><p class="text-[10px] text-[#8B949E]">Total</p><p class="text-xl font-bold text-white">{{ appInfoCount + appErrorCount }}</p></div>
        </div>
        <div class="bg-[#161B22] border border-[#30363D] rounded-xl px-4 py-3 flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center flex-shrink-0">
            <svg class="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
          <div><p class="text-[10px] text-[#8B949E]">Info</p><p class="text-xl font-bold text-white">{{ appInfoCount }}</p></div>
        </div>
        <div class="bg-[#161B22] border border-[#30363D] rounded-xl px-4 py-3 flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center flex-shrink-0">
            <svg class="w-4 h-4 text-red-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          </div>
          <div><p class="text-[10px] text-[#8B949E]">Error</p><p class="text-xl font-bold text-white">{{ appErrorCount }}</p></div>
        </div>
        <div class="bg-[#161B22] border border-[#30363D] rounded-xl px-4 py-3 flex items-center gap-3">
          <div class="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center flex-shrink-0">
            <svg class="w-4 h-4 text-purple-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          </div>
          <div><p class="text-[10px] text-[#8B949E]">Date</p><p class="text-sm font-bold text-white">{{ appDate }}</p></div>
        </div>
      </div>

      <!-- Table -->
      <div class="bg-[#161B22] border border-[#30363D] rounded-xl overflow-hidden">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-[#30363D]">
              <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left w-36">Time</th>
              <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left w-20">Level</th>
              <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left w-44">Action</th>
              <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left w-36">Target</th>
              <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Message</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="entry in appEntries" :key="entry.timestamp + entry.action"
              class="border-b border-[#30363D]/50 hover:bg-white/[0.025] transition-colors">
              <td class="px-4 py-3 font-mono text-xs text-[#8B949E]">{{ fmtTime(entry.timestamp) }}</td>
              <td class="px-4 py-3">
                <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  :class="entry.level === 'error'
                    ? 'bg-red-500/15 text-red-400'
                    : 'bg-blue-500/15 text-blue-400'">
                  {{ entry.level.toUpperCase() }}
                </span>
              </td>
              <td class="px-4 py-3 text-xs font-mono text-[#cdd9e5]">{{ entry.action }}</td>
              <td class="px-4 py-3 text-xs font-mono text-[#8B949E] truncate max-w-[9rem]">{{ entry.target_id }}</td>
              <td class="px-4 py-3 text-xs"
                :class="entry.level === 'error' ? 'text-red-400/80' : 'text-[#8B949E]'">
                {{ entry.message }}
              </td>
            </tr>
            <tr v-if="appEntries.length === 0">
              <td colspan="5" class="px-4 py-10 text-center text-[#8B949E] text-sm">
                No log entries found for {{ appDate }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="flex items-center justify-between">
        <p class="text-xs text-[#8B949E]">
          Showing {{ appEntries.length }} of {{ appTotal }} entries
        </p>
        <div class="flex gap-1" v-if="appTotalPages > 1">
          <button @click="appPage = Math.max(1, appPage - 1)" :disabled="appPage === 1"
            class="text-xs px-3 py-1.5 rounded-lg border border-[#30363D] text-[#8B949E] disabled:opacity-40 hover:text-white hover:border-[#484F58] transition-colors">
            ← Prev
          </button>
          <button v-for="p in appTotalPages" :key="p" @click="appPage = p"
            class="text-xs px-3 py-1.5 rounded-lg border transition-colors"
            :class="appPage === p
              ? 'bg-[#1D63ED]/20 border-[#1D63ED]/40 text-white'
              : 'border-[#30363D] text-[#8B949E] hover:text-white hover:border-[#484F58]'">
            {{ p }}
          </button>
          <button @click="appPage = Math.min(appTotalPages, appPage + 1)" :disabled="appPage === appTotalPages"
            class="text-xs px-3 py-1.5 rounded-lg border border-[#30363D] text-[#8B949E] disabled:opacity-40 hover:text-white hover:border-[#484F58] transition-colors">
            Next →
          </button>
        </div>
      </div>
    </div>
  </template>
</template>
