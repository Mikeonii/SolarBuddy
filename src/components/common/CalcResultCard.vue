<template>
  <v-card variant="tonal" :color="color" class="mb-3">
    <v-card-text class="d-flex align-center justify-space-between pa-3 pa-sm-4">
      <div class="overflow-hidden">
        <div class="text-caption text-medium-emphasis text-truncate">{{ label }}</div>
        <div class="text-h6 text-sm-h5 font-weight-bold">{{ formattedValue }}</div>
      </div>
      <v-icon v-if="icon" :icon="icon" size="32" :color="color" class="opacity-40 flex-shrink-0 d-none d-sm-block" />
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  label: string
  value: number
  unit: string
  decimals?: number
  icon?: string
  color?: string
}>()

const formattedValue = computed(() => {
  const d = props.decimals ?? 0
  return `${props.value.toFixed(d)} ${props.unit}`
})
</script>
