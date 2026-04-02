<template>
  <v-card flat class="pa-2 pa-sm-4">
    <v-card-title class="text-subtitle-1 text-sm-h6 mb-4">
      <v-icon icon="mdi-connection" color="primary" class="mr-2" />
      Step 4: PV String Configuration
    </v-card-title>
    <v-card-text>
      <v-alert v-if="!store.selectedPanel || !store.selectedInverter" type="warning" variant="tonal" class="mb-4">
        Please select a panel (Step 2) and inverter (Step 3) first.
      </v-alert>

      <template v-else>
        <WarningAlert :warnings="store.stringWarnings" type="error" />

        <v-switch
          v-model="showHints"
          label="Show field hints"
          color="primary"
          density="compact"
          hide-details
          class="mb-2"
        />

        <v-row>
          <v-col cols="6" sm="3">
            <CalcResultCard label="Panels in Series" :value="store.seriesCount" unit="pcs" icon="mdi-arrow-right-bold" color="primary" />
          </v-col>
          <v-col cols="6" sm="3">
            <CalcResultCard label="Parallel Strings" :value="store.parallelStrings" unit="strings" icon="mdi-arrow-down-bold" color="secondary" />
          </v-col>
          <v-col cols="6" sm="3">
            <CalcResultCard label="String Voltage" :value="store.totalStringVoltage" unit="V" :decimals="1" icon="mdi-flash" color="warning" />
          </v-col>
          <v-col cols="6" sm="3">
            <CalcResultCard label="Total Current" :value="store.totalStringCurrent" unit="A" :decimals="1" icon="mdi-current-ac" color="accent" />
          </v-col>
        </v-row>

        <v-divider class="my-4" />

        <v-alert type="info" variant="tonal" density="compact">
          <div><strong>Series:</strong> {{ store.selectedInverter.maxVperMppt }}V (max MPPT) / {{ store.selectedPanel.voc }}V (Voc{{ showHints ? ' — Open-Circuit Voltage' : '' }}) = <strong>{{ store.seriesCount }} panels</strong></div>
          <div><strong>Parallel:</strong> {{ store.panelCount }} panels / {{ store.seriesCount }} series = <strong>{{ store.parallelStrings }} strings</strong></div>
          <div class="mt-2 text-caption">Total panels: {{ store.seriesCount * store.parallelStrings }} ({{ store.panelCount }} needed)</div>
        </v-alert>
      </template>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useCalculatorStore } from '@/stores/calculator'
import CalcResultCard from '@/components/common/CalcResultCard.vue'
import WarningAlert from '@/components/common/WarningAlert.vue'

const store = useCalculatorStore()
const showHints = ref(false)
</script>
