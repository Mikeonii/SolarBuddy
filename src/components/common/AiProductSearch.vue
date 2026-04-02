<template>
  <v-card variant="tonal" color="deep-purple" class="mb-4">
    <v-card-text class="pa-3">
      <div class="d-flex align-center mb-2">
        <v-icon icon="mdi-robot" color="deep-purple" size="20" class="mr-2" />
        <span class="text-subtitle-2 font-weight-bold">AI Product Search</span>
      </div>

      <div class="d-flex ga-2">
        <v-text-field
          v-model="query"
          :label="placeholder"
          variant="outlined"
          density="compact"
          hide-details
          bg-color="white"
          @keydown.enter="handleSearch"
        />
        <v-btn
          color="deep-purple"
          variant="elevated"
          :loading="aiSearch.state.value.loading"
          :disabled="!query.trim()"
          @click="handleSearch"
        >
          <v-icon icon="mdi-magnify" />
        </v-btn>
      </div>

      <v-alert
        v-if="aiSearch.state.value.error"
        type="error"
        variant="tonal"
        density="compact"
        class="mt-2"
        closable
        @click:close="aiSearch.clear()"
      >
        {{ aiSearch.state.value.error }}
      </v-alert>

      <div v-if="aiSearch.state.value.results.length > 0" class="mt-3">
        <div class="text-caption text-medium-emphasis mb-1">Select a result to auto-fill:</div>
        <v-list density="compact" class="rounded" bg-color="white">
          <v-list-item
            v-for="(item, i) in aiSearch.state.value.results"
            :key="i"
            class="ai-result-item"
            @click="$emit('select', item)"
          >
            <template #prepend>
              <v-icon :icon="icon" size="18" color="deep-purple" class="mr-2" />
            </template>
            <v-list-item-title class="text-body-2 font-weight-medium">
              {{ item.brand }} {{ item.model }}
            </v-list-item-title>
            <v-list-item-subtitle class="text-caption">
              {{ subtitle(item) }}
            </v-list-item-subtitle>
          </v-list-item>
        </v-list>
      </div>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useAiProductSearch, type ProductType } from '@/composables/useAiProductSearch'

const props = defineProps<{
  type: ProductType
  placeholder?: string
  icon?: string
}>()

defineEmits<{
  select: [item: any]
}>()

const query = ref('')
const aiSearch = useAiProductSearch(props.type)

function handleSearch() {
  if (query.value.trim()) {
    aiSearch.search(query.value.trim())
  }
}

function subtitle(item: any): string {
  switch (props.type) {
    case 'panel':
      return `${item.wattage}W | Voc: ${item.voc}V | Isc: ${item.isc}A | Eff: ${item.efficiency}%`
    case 'inverter':
      return `${item.ratedPower}W | ${item.systemVoltage}V | ${item.mpptCount} MPPT | PV: ${item.maxPvInput}W`
    case 'battery':
      return `${item.voltage}V | ${item.capacityAh}Ah (${item.capacityWh}Wh) | DOD: ${(item.dod * 100).toFixed(0)}%`
    default:
      return ''
  }
}
</script>

<style scoped>
.ai-result-item {
  cursor: pointer;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}
.ai-result-item:hover {
  background: rgba(103, 58, 183, 0.06);
}
.ai-result-item:last-child {
  border-bottom: none;
}
</style>
