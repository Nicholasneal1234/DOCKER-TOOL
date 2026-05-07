<script setup lang="ts">
import type { DockerImage } from '../types/index'
import { useImagesStore } from '../stores/images'

const store = useImagesStore()
try { await store.fetch() } catch { /* daemon offline */ }

const search = ref('')
const filtered = computed(() =>
  store.list.filter(i => i.tags.some(t => t.includes(search.value)) || i.id.includes(search.value))
)

const inspectData = ref<any>(null)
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
    if (data.done) { pulling.value = false; pullEs?.close(); store.fetch(); return }
    if (data.status) pullLines.value.push(data.id ? `[${data.id}] ${data.status} ${data.progress ?? ''}` : data.status)
  }
}

async function inspect(id: string) {
  inspectData.value = await $fetch(`/api/images/${id}/inspect`)
}

function fmtSize(bytes: number) {
  const mb = bytes / 1024 / 1024
  return mb >= 1000 ? `${(mb / 1024).toFixed(1)} GB` : `${mb.toFixed(0)} MB`
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
}

const totalSize = computed(() => {
  const gb = store.totalSize / 1024 / 1024 / 1024
  return `${gb.toFixed(2)} GB`
})
</script>

<template>
  <header class="flex-shrink-0 h-14 border-b border-[#30363D] bg-[#161B22]/60 backdrop-blur flex items-center px-6 gap-4">
    <div class="flex-1"><h1 class="text-base font-semibold text-white">Images</h1></div>
    <div class="relative">
      <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#8B949E]" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
      <input v-model="search" type="text" placeholder="Search images…" class="bg-[#0D1117] border border-[#30363D] rounded-lg pl-9 pr-4 py-1.5 text-sm text-gray-300 placeholder-[#8B949E] focus:outline-none focus:border-[#1D63ED] w-72" />
    </div>
    <button @click="showPullModal = true" class="flex items-center gap-2 bg-[#1D63ED] hover:bg-blue-600 text-white text-sm font-medium px-3 py-1.5 rounded-lg">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      Pull Image
    </button>
    <button @click="store.fetch()" class="p-2 rounded-lg border border-[#30363D] text-[#8B949E] hover:text-white">
      <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 11-2.12-9.36L23 10"/></svg>
    </button>
  </header>

  <div class="flex-1 overflow-y-auto p-6 space-y-4">
    <div class="flex items-center justify-between">
      <p class="text-xs text-[#8B949E]">{{ store.list.length }} images · {{ totalSize }} total</p>
      <div class="flex gap-2">
        <button @click="showPullModal = true" class="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-[#1D63ED] text-white">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>Pull Image
        </button>
        <button @click="store.prune()" class="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-[#30363D] text-[#8B949E] hover:text-white">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/></svg>Prune Unused
        </button>
      </div>
    </div>

    <div class="bg-[#161B22] border border-[#30363D] rounded-xl overflow-hidden">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-[#30363D]">
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Repository</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Tag</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Image ID</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Size</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Created</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-left">Used By</th>
            <th class="px-4 py-3 text-[11px] font-semibold text-[#8B949E] uppercase tracking-wider text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="img in filtered" :key="img.id"
            class="border-b border-[#30363D]/50 group hover:bg-white/[0.025] transition-colors"
            :class="{ 'opacity-50': !img.in_use }">
            <td class="px-4 py-3">
              <div class="flex items-center gap-2">
                <div class="w-6 h-6 rounded bg-[#0D1117] border border-[#30363D] flex items-center justify-center text-[10px] font-bold"
                  :class="img.in_use ? 'text-[#1D63ED]' : 'text-[#8B949E]'">
                  {{ (img.tags[0] || 'U').charAt(0).toUpperCase() }}
                </div>
                <span class="text-sm font-medium text-white">{{ (img.tags[0] || '<none>').split(':')[0] }}</span>
              </div>
            </td>
            <td class="px-4 py-3">
              <span class="text-xs px-2 py-0.5 bg-[#0D1117] border border-[#30363D] rounded font-mono text-[#8B949E]">
                {{ (img.tags[0] || '<none>:<none>').split(':')[1] || 'none' }}
              </span>
            </td>
            <td class="px-4 py-3 text-xs font-mono text-[#8B949E]">sha256:{{ img.id }}…</td>
            <td class="px-4 py-3 text-xs font-mono text-blue-400">{{ fmtSize(img.size) }}</td>
            <td class="px-4 py-3 text-xs text-[#8B949E]">{{ fmtDate(img.created) }}</td>
            <td class="px-4 py-3">
              <span class="text-xs" :class="img.in_use ? 'text-green-400' : 'text-[#8B949E]'">
                {{ img.in_use ? 'In use' : 'unused' }}
              </span>
            </td>
            <td class="px-4 py-3">
              <div class="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button @click="inspect(img.id)" class="text-xs px-2 py-1 rounded-md border border-[#30363D] text-[#8B949E] hover:text-white">Inspect</button>
                <button @click="store.remove(img.id)" class="text-xs px-2 py-1 rounded-md text-red-400 hover:bg-red-500/10">Remove</button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>

  <!-- Inspect Modal -->
  <div v-if="inspectData" class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
    <div class="bg-[#161B22] border border-[#30363D] rounded-xl w-[700px] max-h-[80vh] flex flex-col shadow-2xl">
      <div class="flex items-center justify-between px-5 py-3 border-b border-[#30363D]">
        <h3 class="text-sm font-semibold text-white">Image Inspect</h3>
        <button @click="inspectData = null" class="p-1 text-[#8B949E] hover:text-white">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <pre class="flex-1 overflow-auto p-4 font-mono text-xs text-green-400 bg-[#0D1117] rounded-b-xl">{{ JSON.stringify(inspectData, null, 2) }}</pre>
    </div>
  </div>

  <!-- Pull Modal -->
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
          <button @click="startPull" :disabled="pulling" class="px-4 py-2 bg-[#1D63ED] disabled:opacity-50 text-white text-sm rounded-lg">
            {{ pulling ? 'Pulling…' : 'Pull' }}
          </button>
        </div>
        <div v-if="pullLines.length" class="bg-[#0D1117] rounded-lg p-3 max-h-48 overflow-y-auto font-mono text-xs text-green-400 space-y-0.5">
          <p v-for="(l, i) in pullLines" :key="i">{{ l }}</p>
        </div>
      </div>
    </div>
  </div>
</template>
