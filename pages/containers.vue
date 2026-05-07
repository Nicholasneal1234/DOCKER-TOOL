<script setup lang="ts">
import type { Container } from '../types/index'
import { useContainersStore } from '../stores/containers'

const store = useContainersStore()
try { await store.fetch() } catch { /* daemon offline */ }

const clock = ref('')
onMounted(() => { clock.value = new Date().toLocaleTimeString('en-US', { hour12: false }); setInterval(() => { clock.value = new Date().toLocaleTimeString('en-US', { hour12: false }) }, 1000) })

const search = ref('')
const filtered = computed(() =>
  store.filtered.filter(c =>
    c.name.includes(search.value) || c.image.includes(search.value)
  )
)

const logTarget = ref<Container | null>(null)
const termTarget = ref<Container | null>(null)

function fmtMem(pct: number) {
  return pct > 0 ? `${pct}%` : '—'
}
</script>

<template>
  <header class="flex-shrink-0 h-14 border-b border-[#30363D] bg-[#161B22]/60 backdrop-blur flex items-center px-6 gap-4">
    <div class="flex-1"><h1 class="text-base font-semibold text-white">Containers</h1></div>
    <div class="relative">
      <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8B949E]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input v-model="search" type="text" placeholder="Search containers…" class="bg-[#0D1117] border border-[#30363D] rounded-lg pl-9 pr-4 py-1.5 text-sm text-gray-300 placeholder-[#8B949E] focus:outline-none focus:border-[#1D63ED] w-72" />
    </div>
    <button @click="store.fetch()" class="p-2 rounded-lg border border-[#30363D] text-[#8B949E] hover:text-white">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
    </button>
    <div class="text-xs text-[#8B949E] font-mono">{{ clock }}</div>
  </header>

  <div class="flex-1 overflow-y-auto p-6 space-y-4">
    <!-- Filter Toolbar -->
    <div class="flex items-center justify-between">
      <div class="flex gap-1 bg-[#161B22] border border-[#30363D] rounded-lg p-1">
        <button v-for="f in ['all', 'running', 'exited']" :key="f"
          @click="store.filter = f as any"
          class="text-xs px-3 py-1.5 rounded-md transition-colors"
          :class="store.filter === f ? 'bg-[#1D63ED]/20 text-white border-b-2 border-[#1D63ED]' : 'text-[#8B949E] hover:text-white'">
          {{ f === 'all' ? `All (${store.list.length})` : f === 'running' ? `Running (${store.runningCount})` : `Stopped (${store.stoppedCount})` }}
        </button>
      </div>
    </div>

    <!-- Table -->
    <div class="bg-[#161B22] border border-[#30363D] rounded-xl overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-[#30363D] text-left">
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider">Name</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider">Image</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider">Status</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider">CPU</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider">Memory</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider">Ports</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider">Uptime</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="c in filtered" :key="c.id"
            class="border-b border-[#30363D]/50 hover:bg-white/[0.025] transition-colors"
            :class="{ 'opacity-60': c.state !== 'running' }">
            <td class="px-4 py-3">
              <p class="text-sm font-medium text-white font-mono">{{ c.name }}</p>
              <p class="text-[10px] text-[#8B949E] font-mono">{{ c.id }}</p>
            </td>
            <td class="px-4 py-3 text-xs text-[#8B949E] font-mono">{{ c.image }}</td>
            <td class="px-4 py-3">
              <span class="inline-flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full"
                :class="c.state === 'running' ? 'bg-green-500/10 text-green-400' : 'bg-gray-500/10 text-gray-400'">
                <span class="w-1.5 h-1.5 rounded-full" :class="c.state === 'running' ? 'bg-green-400' : 'bg-gray-500'" />
                {{ c.state }}
              </span>
            </td>
            <td class="px-4 py-3 text-xs font-mono" :class="c.state === 'running' ? 'text-amber-400' : 'text-[#8B949E]'">
              {{ c.state === 'running' ? `${c.cpu_percent}%` : '—' }}
            </td>
            <td class="px-4 py-3 text-xs font-mono" :class="c.state === 'running' ? 'text-blue-400' : 'text-[#8B949E]'">
              {{ c.state === 'running' ? fmtMem(c.memory_percent) : '—' }}
            </td>
            <td class="px-4 py-3 text-xs font-mono text-[#8B949E]">{{ c.ports.join(', ') || '—' }}</td>
            <td class="px-4 py-3 text-xs text-[#8B949E]">{{ c.uptime }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center justify-end gap-1">
                <!-- Running: show Stop/Restart -->
                <template v-if="c.state === 'running'">
                  <button @click="store.action(c.id, 'stop')" title="Stop" class="p-1.5 rounded-md hover:bg-red-500/10 text-[#8B949E] hover:text-red-400">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                  </button>
                  <button @click="store.action(c.id, 'restart')" title="Restart" class="p-1.5 rounded-md hover:bg-amber-500/10 text-[#8B949E] hover:text-amber-400">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
                  </button>
                  <button @click="termTarget = c" title="Terminal" class="p-1.5 rounded-md hover:bg-green-500/10 text-[#8B949E] hover:text-green-400">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/></svg>
                  </button>
                </template>
                <!-- Stopped: show Start -->
                <template v-else>
                  <button @click="store.action(c.id, 'start')" title="Start" class="p-1.5 rounded-md hover:bg-green-500/10 text-[#8B949E] hover:text-green-400">
                    <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polygon points="5 3 19 12 5 21 5 3"/></svg>
                  </button>
                </template>
                <button @click="logTarget = c" title="Logs" class="p-1.5 rounded-md hover:bg-blue-500/10 text-[#8B949E] hover:text-blue-400">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </button>
                <button @click="store.remove(c.id)" title="Remove" class="p-1.5 rounded-md hover:bg-red-500/10 text-[#8B949E] hover:text-red-400">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>
                </button>
              </div>
            </td>
          </tr>
          <tr v-if="filtered.length === 0">
            <td colspan="8" class="px-4 py-8 text-center text-[#8B949E] text-sm">No containers found</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <LogModal v-if="logTarget" :container-id="logTarget.id" :container-name="logTarget.name" @close="logTarget = null" />
  <ContainerTerminal v-if="termTarget" :container-id="termTarget.id" :container-name="termTarget.name" @close="termTarget = null" />
</template>
