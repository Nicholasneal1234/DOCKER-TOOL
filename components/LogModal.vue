<script setup lang="ts">
const props = defineProps<{ containerId: string; containerName: string }>()
const emit = defineEmits<{ close: [] }>()

const lines = ref<string[]>([])
const logEl = ref<HTMLDivElement>()
let es: EventSource | null = null

onMounted(() => {
  es = new EventSource(`/api/containers/${props.containerId}/logs`)
  es.onmessage = (e) => {
    const { line } = JSON.parse(e.data)
    lines.value.push(line)
    nextTick(() => {
      if (logEl.value) logEl.value.scrollTop = logEl.value.scrollHeight
    })
  }
})

onUnmounted(() => es?.close())
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
    <div class="bg-[#161B22] border border-[#30363D] rounded-xl w-[700px] max-h-[80vh] flex flex-col shadow-2xl">
      <div class="flex items-center justify-between px-5 py-3 border-b border-[#30363D]">
        <h3 class="text-sm font-semibold text-white">Logs — {{ containerName }}</h3>
        <button @click="emit('close')" class="p-1 rounded text-[#8B949E] hover:text-white">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div ref="logEl" class="flex-1 overflow-y-auto p-4 font-mono text-xs text-green-400 bg-[#0D1117] rounded-b-xl space-y-0.5">
        <p v-for="(line, i) in lines" :key="i" class="whitespace-pre-wrap break-all leading-5">{{ line }}</p>
        <p v-if="lines.length === 0" class="text-[#8B949E]">Waiting for logs…</p>
      </div>
    </div>
  </div>
</template>
