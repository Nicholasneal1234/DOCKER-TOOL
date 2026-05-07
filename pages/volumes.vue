<script setup lang="ts">
import { useVolumesStore } from '../stores/volumes'

const store = useVolumesStore()
try { await store.fetch() } catch { /* daemon offline */ }

const search = ref('')
const filtered = computed(() =>
  store.list.filter(v => v.name.includes(search.value))
)
const inUseCount = computed(() => store.list.filter(v => v.in_use).length)
const unusedCount = computed(() => store.list.filter(v => !v.in_use).length)

const showCreateModal = ref(false)
const newName = ref('')
const newDriver = ref('local')

async function create() {
  if (!newName.value.trim()) return
  await store.create(newName.value.trim(), newDriver.value)
  showCreateModal.value = false
  newName.value = ''
  newDriver.value = 'local'
}

function fmtDate(iso: string) {
  try { return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) } catch { return iso }
}
</script>

<template>
  <header class="flex-shrink-0 h-14 border-b border-[#30363D] bg-[#161B22]/60 backdrop-blur flex items-center px-6 gap-4">
    <div class="flex-1"><h1 class="text-base font-semibold text-white">Volumes</h1></div>
    <div class="relative">
      <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8B949E]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input v-model="search" type="text" placeholder="Search volumes…" class="bg-[#0D1117] border border-[#30363D] rounded-lg pl-9 pr-4 py-1.5 text-sm text-gray-300 placeholder-[#8B949E] focus:outline-none focus:border-[#1D63ED] w-72" />
    </div>
    <button @click="store.fetch()" class="p-2 rounded-lg border border-[#30363D] text-[#8B949E] hover:text-white">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
    </button>
  </header>

  <div class="flex-1 overflow-y-auto p-6 space-y-4">
    <!-- Summary Cards -->
    <div class="grid grid-cols-3 gap-4">
      <div class="bg-[#161B22] border border-[#30363D] rounded-xl p-4">
        <p class="text-xs text-[#8B949E] mb-1">Total Volumes</p>
        <p class="text-2xl font-bold text-white">{{ store.list.length }}</p>
      </div>
      <div class="bg-[#161B22] border border-[#30363D] rounded-xl p-4">
        <p class="text-xs text-[#8B949E] mb-1">In Use</p>
        <p class="text-2xl font-bold text-white">{{ inUseCount }}</p>
        <p class="text-xs text-green-400 mt-1">Attached to containers</p>
      </div>
      <div class="bg-[#161B22] border border-[#30363D] rounded-xl p-4">
        <p class="text-xs text-[#8B949E] mb-1">Unused</p>
        <p class="text-2xl font-bold text-white">{{ unusedCount }}</p>
        <p class="text-xs text-amber-400 mt-1">Can be pruned</p>
      </div>
    </div>

    <div class="flex items-center justify-between">
      <p class="text-xs text-[#8B949E]">{{ store.list.length }} volumes</p>
      <div class="flex gap-2">
        <button @click="showCreateModal = true" class="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#1D63ED] text-white">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>Create Volume
        </button>
      </div>
    </div>

    <div class="bg-[#161B22] border border-[#30363D] rounded-xl overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-[#30363D]">
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Name</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Driver</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Mount Point</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Status</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Created</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="v in filtered" :key="v.name"
            class="border-b border-[#30363D]/50 group hover:bg-white/[0.025] transition-colors"
            :class="{ 'opacity-60': !v.in_use }">
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <div class="w-7 h-7 rounded-lg flex items-center justify-center" :class="v.in_use ? 'bg-purple-500/10' : 'bg-gray-500/10'">
                  <svg class="w-3.5 h-3.5" :class="v.in_use ? 'text-purple-400' : 'text-gray-500'" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
                  </svg>
                </div>
                <span class="font-mono text-xs text-white">{{ v.name }}</span>
              </div>
            </td>
            <td class="px-4 py-3 text-xs text-[#8B949E]">{{ v.driver }}</td>
            <td class="px-4 py-3 font-mono text-xs text-[#8B949E] max-w-xs truncate">{{ v.mountpoint }}</td>
            <td class="px-4 py-3">
              <span class="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                :class="v.in_use ? 'bg-green-500/10 text-green-400' : 'bg-amber-500/10 text-amber-400'">
                <span class="w-1 h-1 rounded-full" :class="v.in_use ? 'bg-green-400' : 'bg-amber-400'" />
                {{ v.in_use ? 'in use' : 'unused' }}
              </span>
            </td>
            <td class="px-4 py-3 text-xs text-[#8B949E]">{{ fmtDate(v.created) }}</td>
            <td class="px-4 py-3">
              <div class="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button @click="store.remove(v.name)" class="text-xs px-2 py-1 rounded-md text-red-400 hover:bg-red-500/10">Remove</button>
              </div>
            </td>
          </tr>
          <tr v-if="filtered.length === 0">
            <td colspan="6" class="px-4 py-8 text-center text-[#8B949E] text-sm">No volumes found</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Create Volume Modal -->
  <div v-if="showCreateModal" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
    <div class="bg-[#161B22] border border-[#30363D] rounded-xl w-96 flex flex-col shadow-2xl">
      <div class="flex items-center justify-between px-5 py-3 border-b border-[#30363D]">
        <h3 class="text-sm font-semibold text-white">Create Volume</h3>
        <button @click="showCreateModal = false" class="p-1 text-[#8B949E] hover:text-white">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <div class="p-5 space-y-3">
        <div>
          <label class="text-xs text-[#8B949E] mb-1 block">Volume Name *</label>
          <input v-model="newName" type="text" placeholder="my-volume"
            class="w-full bg-[#0D1117] border border-[#30363D] rounded-lg px-3 py-2 text-sm text-gray-300 placeholder-[#8B949E] focus:outline-none focus:border-[#1D63ED]" />
        </div>
        <div>
          <label class="text-xs text-[#8B949E] mb-1 block">Driver</label>
          <input v-model="newDriver" type="text" placeholder="local"
            class="w-full bg-[#0D1117] border border-[#30363D] rounded-lg px-3 py-2 text-sm text-gray-300 placeholder-[#8B949E] focus:outline-none focus:border-[#1D63ED]" />
        </div>
        <div class="flex justify-end gap-2 pt-2">
          <button @click="showCreateModal = false" class="px-4 py-2 text-sm text-[#8B949E] border border-[#30363D] rounded-lg">Cancel</button>
          <button @click="create" class="px-4 py-2 text-sm bg-[#1D63ED] text-white rounded-lg">Create</button>
        </div>
      </div>
    </div>
  </div>
</template>
