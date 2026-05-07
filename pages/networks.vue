<script setup lang="ts">
import { useNetworksStore } from '../stores/networks'

const store = useNetworksStore()
try { await store.fetch() } catch { /* daemon offline */ }

const search = ref('')
const filtered = computed(() =>
  store.list.filter(n => n.name.includes(search.value) || n.id.includes(search.value))
)
const activeCount = computed(() => store.list.filter(n => n.containers.length > 0).length)
const drivers = computed(() => [...new Set(store.list.map(n => n.driver))].join(' · '))

const SYSTEM_NETS = new Set(['bridge', 'host', 'none'])
</script>

<template>
  <header class="flex-shrink-0 h-14 border-b border-[#30363D] bg-[#161B22]/60 backdrop-blur flex items-center px-6 gap-4">
    <div class="flex-1"><h1 class="text-base font-semibold text-white">Networks</h1></div>
    <div class="relative">
      <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8B949E]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input v-model="search" type="text" placeholder="Search networks…" class="bg-[#0D1117] border border-[#30363D] rounded-lg pl-9 pr-4 py-1.5 text-sm text-gray-300 placeholder-[#8B949E] focus:outline-none focus:border-[#1D63ED] w-72" />
    </div>
    <button @click="store.fetch()" class="p-2 rounded-lg border border-[#30363D] text-[#8B949E] hover:text-white">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
    </button>
  </header>

  <div class="flex-1 overflow-y-auto p-6 space-y-4">
    <!-- Summary Cards -->
    <div class="grid grid-cols-3 gap-4">
      <div class="bg-[#161B22] border border-[#30363D] rounded-xl p-4">
        <p class="text-xs text-[#8B949E] mb-1">Total Networks</p>
        <p class="text-2xl font-bold text-white">{{ store.list.length }}</p>
        <p class="text-xs text-cyan-400 mt-1">{{ store.list.filter(n => !SYSTEM_NETS.has(n.name)).length }} user-defined</p>
      </div>
      <div class="bg-[#161B22] border border-[#30363D] rounded-xl p-4">
        <p class="text-xs text-[#8B949E] mb-1">Active</p>
        <p class="text-2xl font-bold text-white">{{ activeCount }}</p>
        <p class="text-xs text-green-400 mt-1">With attached containers</p>
      </div>
      <div class="bg-[#161B22] border border-[#30363D] rounded-xl p-4">
        <p class="text-xs text-[#8B949E] mb-1">Drivers</p>
        <p class="text-2xl font-bold text-white">{{ [...new Set(store.list.map(n => n.driver))].length }}</p>
        <p class="text-xs text-[#8B949E] mt-1">{{ drivers }}</p>
      </div>
    </div>

    <div class="flex items-center justify-between">
      <p class="text-xs text-[#8B949E]">{{ store.list.length }} networks</p>
    </div>

    <div class="bg-[#161B22] border border-[#30363D] rounded-xl overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-[#30363D]">
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Name</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Network ID</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Driver</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Scope</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Subnet</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Containers</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="n in filtered" :key="n.id"
            class="border-b border-[#30363D]/50 group hover:bg-white/[0.025] transition-colors"
            :class="{ 'opacity-60': n.containers.length === 0 && !SYSTEM_NETS.has(n.name) }">
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-lg flex items-center justify-center"
                  :class="n.driver === 'host' ? 'bg-purple-500/10' : n.containers.length > 0 ? 'bg-cyan-500/10' : 'bg-gray-500/10'">
                  <svg class="w-3.5 h-3.5" :class="n.driver === 'host' ? 'text-purple-400' : n.containers.length > 0 ? 'text-cyan-400' : 'text-gray-500'" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <circle cx="12" cy="5" r="2"/><circle cx="5" cy="19" r="2"/><circle cx="19" cy="19" r="2"/>
                    <path d="M12 7v4M12 11l-5 6M12 11l5 6"/>
                  </svg>
                </div>
                <span class="text-sm font-medium text-white">{{ n.name }}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-xs font-mono text-[#8B949E]">{{ n.id }}</td>
            <td class="px-4 py-3 text-xs text-[#8B949E]">{{ n.driver }}</td>
            <td class="px-4 py-3">
              <span class="text-xs px-2 py-0.5 rounded"
                :class="n.scope === 'local' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'">
                {{ n.scope }}
              </span>
            </td>
            <td class="px-4 py-3 font-mono text-xs text-[#8B949E]">{{ n.subnet || '—' }}</td>
            <td class="px-4 py-3">
              <div v-if="n.containers.length > 0" class="flex -space-x-1">
                <div v-for="name in n.containers.slice(0, 3)" :key="name"
                  class="w-5 h-5 rounded-full bg-green-500/20 border border-[#0D1117] flex items-center justify-center text-[8px] text-green-400 font-bold">
                  {{ name.charAt(0).toUpperCase() }}
                </div>
                <div v-if="n.containers.length > 3"
                  class="w-5 h-5 rounded-full bg-[#30363D] border border-[#0D1117] flex items-center justify-center text-[8px] text-[#8B949E] font-bold">
                  +{{ n.containers.length - 3 }}
                </div>
              </div>
              <span v-else class="text-xs text-[#8B949E]">0</span>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button v-if="!SYSTEM_NETS.has(n.name)"
                  @click="store.remove(n.id)"
                  class="text-xs px-2 py-1 rounded-md text-red-400 hover:bg-red-500/10">Remove</button>
                <span v-else class="text-xs px-2 py-1 text-[#8B949E] cursor-not-allowed">System</span>
              </div>
            </td>
          </tr>
          <tr v-if="filtered.length === 0">
            <td colspan="7" class="px-4 py-8 text-center text-[#8B949E] text-sm">No networks found</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
