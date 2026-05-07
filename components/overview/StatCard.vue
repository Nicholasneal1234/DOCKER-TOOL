<script setup lang="ts">
defineProps<{
  label: string
  value: number | string
  subtitle?: string
  subtitleColor?: string
  barPercent?: number
  barColor?: string
  barLabel?: string
  iconBg?: string
}>()
</script>

<template>
  <div class="stat-card bg-[#161B22] border border-[#30363D] rounded-xl p-4">
    <div class="flex items-start justify-between">
      <div>
        <p class="text-xs text-[#8B949E] mb-1">{{ label }}</p>
        <p class="text-3xl font-bold text-white">{{ value }}</p>
        <p v-if="subtitle" class="text-xs mt-1" :class="subtitleColor ?? 'text-[#8B949E]'">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.icon" class="w-10 h-10 rounded-lg flex items-center justify-center" :class="iconBg">
        <slot name="icon" />
      </div>
    </div>
    <div v-if="barPercent !== undefined" class="mt-3 h-1 bg-[#30363D] rounded-full overflow-hidden">
      <div class="h-full rounded-full transition-all duration-500" :class="barColor" :style="{ width: `${barPercent}%` }" />
    </div>
    <p v-if="barLabel" class="text-[10px] text-[#8B949E] mt-1">{{ barLabel }}</p>
  </div>
</template>

<style scoped>
.stat-card { transition: transform 0.15s, box-shadow 0.15s; }
.stat-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.4); }
</style>
