<template>
  <v-alert
    v-for="(warning, i) in warnings"
    :key="i"
    :type="type"
    variant="tonal"
    density="compact"
    class="mb-2"
    closable
  >
    {{ warning }}
  </v-alert>
</template>

<script setup lang="ts">
defineProps<{
  warnings: string[]
  type?: 'error' | 'warning' | 'info'
}>()
</script>
