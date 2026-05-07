<script setup lang="ts">
const props = defineProps<{ containerId: string; containerName: string }>()
const emit = defineEmits<{ close: [] }>()
const termEl = ref<HTMLDivElement>()

onMounted(async () => {
  // 動態 import，確保只在瀏覽器端執行，避免 SSR 的 `self is not defined` 錯誤
  const { Terminal } = await import('@xterm/xterm')
  const { FitAddon } = await import('@xterm/addon-fit')

  const term = new Terminal({
    theme: { background: '#0D1117', foreground: '#e6edf3', cursor: '#1D63ED' },
    fontSize: 13,
    fontFamily: 'Consolas, JetBrains Mono, monospace',
    cursorBlink: true,
  })
  const fit = new FitAddon()
  term.loadAddon(fit)

  if (termEl.value) {
    term.open(termEl.value)
    fit.fit()
  }

  const proto = location.protocol === 'https:' ? 'wss' : 'ws'
  const ws = new WebSocket(`${proto}://${location.host}/api/containers/${props.containerId}/exec`)

  ws.onmessage = (e) => term.write(e.data)
  term.onData((data) => ws.send(data))

  const onResize = () => fit.fit()
  window.addEventListener('resize', onResize)

  onUnmounted(() => {
    window.removeEventListener('resize', onResize)
    ws.close()
    term.dispose()
  })
})
</script>

<template>
  <div class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
    <div class="bg-[#161B22] border border-[#30363D] rounded-xl w-[800px] h-[520px] flex flex-col shadow-2xl">
      <div class="flex items-center justify-between px-5 py-3 border-b border-[#30363D]">
        <h3 class="text-sm font-semibold text-white">Terminal — {{ containerName }}</h3>
        <button @click="emit('close')" class="p-1 rounded text-[#8B949E] hover:text-white">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div ref="termEl" class="flex-1 p-2 overflow-hidden rounded-b-xl" />
    </div>
  </div>
</template>
