<template>
  <v-card flat class="pa-2 pa-sm-4">
    <v-card-title class="text-subtitle-1 text-sm-h6 mb-4">
      <v-icon icon="mdi-battery-high" color="primary" class="mr-2" />
      Step 5: Battery Sizing
    </v-card-title>
    <v-card-text>
      <!-- AI Product Search for Battery -->
      <AiProductSearch
        type="battery"
        placeholder="Search brand/model (e.g. Pylontech US5000)"
        icon="mdi-battery-high"
        @select="onAiBatterySelect"
      />

      <v-switch
        v-model="useCustom"
        label="Use Custom Battery"
        color="primary"
        density="compact"
        class="mb-2"
      />

      <template v-if="!useCustom">
        <v-row>
          <v-col cols="12" sm="4">
            <v-select
              v-model="store.selectedBattery"
              :items="batteries"
              :item-title="(b: BatterySpec) => `${b.brand} ${b.model} (${b.capacityWh}Wh)`"
              label="Select Battery"
              return-object
              variant="outlined"
              density="comfortable"
              autocomplete="off"
            />
          </v-col>
          <v-col cols="12" sm="4">
            <v-text-field
              v-model.number="store.autonomyDays"
              label="Autonomy Days"
              suffix="days"
              type="number"
              variant="outlined"
              density="comfortable"
              autocomplete="off"
              :min="1"
              :max="5"
            />
          </v-col>
          <v-col cols="12" sm="4">
            <v-text-field
              v-model.number="store.batteryEfficiency"
              label="Efficiency"
              type="number"
              variant="outlined"
              density="comfortable"
              autocomplete="off"
              :min="0.85"
              :max="0.99"
              :step="0.01"
            />
          </v-col>
        </v-row>
      </template>

      <template v-else>
        <v-row dense>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="customBrand"
              label="Brand"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. EVE, CATL, Pylontech"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="customModel"
              label="Model"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. 48V 200Ah"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.number="customVoltage"
              label="Voltage (V)"
              type="number"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. 51.2"
              :step="0.1"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.number="customCapacityAh"
              label="Capacity (Ah)"
              type="number"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. 100"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              :model-value="computedCapacityWh"
              label="Capacity (Wh)"
              variant="outlined"
              density="comfortable"
              readonly
              hint="Auto-calculated: Voltage x Ah"
              persistent-hint
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.number="customDod"
              label="Depth of Discharge (DOD)"
              type="number"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. 0.90"
              :min="0.1"
              :max="1"
              :step="0.05"
              hint="0.80 for lead-acid, 0.90 for LiFePO4"
              persistent-hint
            />
          </v-col>
        </v-row>

        <v-divider class="my-3" />

        <v-row>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.number="store.autonomyDays"
              label="Autonomy Days"
              suffix="days"
              type="number"
              variant="outlined"
              density="comfortable"
              autocomplete="off"
              :min="1"
              :max="5"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.number="store.batteryEfficiency"
              label="Efficiency"
              type="number"
              variant="outlined"
              density="comfortable"
              autocomplete="off"
              :min="0.85"
              :max="0.99"
              :step="0.01"
            />
          </v-col>
        </v-row>
      </template>

      <WarningAlert :warnings="store.batteryWarnings" type="warning" />

      <v-row>
        <v-col cols="6" sm="3">
          <CalcResultCard label="System Voltage" :value="store.systemVoltage" unit="V" icon="mdi-flash" color="primary" />
        </v-col>
        <v-col cols="6" sm="3">
          <CalcResultCard label="Required Capacity" :value="store.requiredCapacityAh" unit="Ah" :decimals="0" icon="mdi-battery-outline" color="warning" />
        </v-col>
        <v-col cols="6" sm="3">
          <CalcResultCard label="Batteries Needed" :value="store.batteryCount" unit="pcs" icon="mdi-battery-high" color="secondary" />
        </v-col>
        <v-col cols="6" sm="3">
          <CalcResultCard label="Total Capacity" :value="store.totalCapacityWh" unit="Wh" :decimals="0" icon="mdi-battery-charging-100" color="accent" />
        </v-col>
      </v-row>

      <v-alert type="info" variant="tonal" density="compact" class="mt-4">
        <strong>Formula:</strong> Capacity = ({{ store.dailyWh.toFixed(0) }}Wh x {{ store.autonomyDays }}d) / ({{ store.selectedBattery?.dod || 0.9 }} DOD x {{ store.batteryEfficiency }} eff x {{ store.systemVoltage }}V) = <strong>{{ store.requiredCapacityAh.toFixed(0) }} Ah</strong>
      </v-alert>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { useCalculatorStore } from '@/stores/calculator'
import { batteries } from '@/data/batteries'
import type { BatterySpec } from '@/types'
import CalcResultCard from '@/components/common/CalcResultCard.vue'
import WarningAlert from '@/components/common/WarningAlert.vue'
import AiProductSearch from '@/components/common/AiProductSearch.vue'

const store = useCalculatorStore()

function onAiBatterySelect(item: BatterySpec) {
  store.selectedBattery = { ...item }
  useCustom.value = false
}

const useCustom = ref(false)
const customBrand = ref('Custom')
const customModel = ref('')
const customVoltage = ref<number>(51.2)
const customCapacityAh = ref<number>(100)
const customDod = ref<number>(0.90)

const computedCapacityWh = computed(() => {
  const wh = (customVoltage.value || 0) * (customCapacityAh.value || 0)
  return `${wh.toFixed(0)} Wh`
})

watch(useCustom, (isCustom) => {
  if (!isCustom) {
    store.selectedBattery = null
  } else {
    applyCustomBattery()
  }
})

watch(
  [customBrand, customModel, customVoltage, customCapacityAh, customDod],
  () => {
    if (useCustom.value) {
      applyCustomBattery()
    }
  }
)

function applyCustomBattery() {
  const v = customVoltage.value || 0
  const ah = customCapacityAh.value || 0
  store.selectedBattery = {
    brand: customBrand.value || 'Custom',
    model: customModel.value || 'Custom Battery',
    voltage: v,
    capacityAh: ah,
    capacityWh: v * ah,
    dod: customDod.value || 0.90,
  }
}
</script>
