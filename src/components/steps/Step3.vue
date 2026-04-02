<template>
  <v-card flat class="pa-2 pa-sm-4">
    <v-card-title class="text-subtitle-1 text-sm-h6 mb-4">
      <v-icon icon="mdi-power-plug" color="primary" class="mr-2" />
      Step 3: Inverter Sizing
    </v-card-title>
    <v-card-text>
      <!-- Inverter Type Selection -->
      <div class="mb-4">
        <div class="text-subtitle-2 mb-2">Inverter Type</div>
        <v-btn-toggle
          v-model="store.inverterType"
          mandatory
          color="primary"
          density="comfortable"
        >
          <v-btn value="hybrid">
            <v-icon start icon="mdi-swap-horizontal" />
            Hybrid
          </v-btn>
          <v-btn value="off-grid">
            <v-icon start icon="mdi-transmission-tower-off" />
            Off-Grid
          </v-btn>
        </v-btn-toggle>
      </div>

      <v-alert
        v-if="store.inverterType === 'off-grid'"
        type="info"
        variant="tonal"
        density="compact"
        class="mb-4"
      >
        Off-grid systems use a charge controller (inverter) for PV-to-battery charging and a separate DC to AC inverter for powering AC loads.
      </v-alert>

      <v-divider class="mb-4" />

      <!-- AI Product Search for Inverter -->
      <AiProductSearch
        type="inverter"
        placeholder="Search brand/model (e.g. Deye SUN-5K-SG03LP1)"
        icon="mdi-power-plug"
        @select="onAiInverterSelect"
      />

      <!-- Main Inverter / Charge Controller Section -->
      <div class="text-subtitle-1 font-weight-bold mb-3">
        {{ store.inverterType === 'off-grid' ? 'Charge Controller (Solar Inverter)' : 'Hybrid Inverter' }}
      </div>

      <v-alert v-if="store.recommendedInverter" type="success" variant="tonal" density="compact" class="mb-4">
        <strong>Recommended:</strong> {{ store.recommendedInverter.brand }} {{ store.recommendedInverter.model }}
        ({{ store.recommendedInverter.ratedPower }}W) — based on {{ store.safetyMarginLoad.toFixed(0) }}W load with 20% safety margin
      </v-alert>

      <v-switch
        v-model="useCustom"
        label="Use Custom Inverter"
        color="primary"
        density="compact"
        class="mb-2"
      />

      <template v-if="!useCustom">
        <v-select
          v-model="store.selectedInverter"
          :items="inverters"
          :item-title="(inv: InverterSpec) => `${inv.brand} ${inv.model} (${inv.ratedPower}W, ${inv.systemVoltage}V)`"
          label="Select Inverter"
          return-object
          variant="outlined"
          density="comfortable"
          autocomplete="off"
        />

        <v-btn
          v-if="store.recommendedInverter && (!store.selectedInverter || store.selectedInverter.model !== store.recommendedInverter.model)"
          color="secondary"
          variant="tonal"
          size="small"
          class="mb-4"
          @click="store.selectedInverter = store.recommendedInverter"
        >
          Use Recommended
        </v-btn>
      </template>

      <template v-else>
        <v-row dense>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="customBrand"
              label="Brand"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. Growatt"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="customModel"
              label="Model"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. SPF-5000ES"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.number="customRatedPower"
              label="Rated Power (W)"
              type="number"
              variant="outlined"
              density="comfortable"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.number="customMaxPvInput"
              label="Max PV Input (W)"
              type="number"
              variant="outlined"
              density="comfortable"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-select
              v-model="customSystemVoltage"
              :items="[12, 24, 48]"
              label="System Voltage (V)"
              variant="outlined"
              density="comfortable"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.number="customMpptCount"
              label="MPPT Count"
              type="number"
              variant="outlined"
              density="comfortable"
              :min="1"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.number="customMaxVperMppt"
              label="Max V per MPPT (V)"
              type="number"
              variant="outlined"
              density="comfortable"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.number="customMaxIperMppt"
              label="Max I per MPPT (A)"
              type="number"
              variant="outlined"
              density="comfortable"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.number="customMaxPvPerMppt"
              label="Max PV per MPPT (W)"
              type="number"
              variant="outlined"
              density="comfortable"
            />
          </v-col>
          <v-col cols="12" sm="6">
            <v-text-field
              v-model.number="customAcOutput"
              label="AC Output (W)"
              type="number"
              variant="outlined"
              density="comfortable"
            />
          </v-col>
        </v-row>
      </template>

      <template v-if="store.selectedInverter">
        <SpecCard
          title="Inverter Specifications"
          icon="mdi-information"
          :specs="[
            { label: 'Rated Power', value: `${store.selectedInverter.ratedPower}W` },
            { label: 'Max PV Input', value: `${store.selectedInverter.maxPvInput}W` },
            { label: 'System Voltage', value: `${store.selectedInverter.systemVoltage}V` },
            { label: 'MPPT Count', value: `${store.selectedInverter.mpptCount}` },
            { label: 'Max V per MPPT', value: `${store.selectedInverter.maxVperMppt}V` },
            { label: 'Max I per MPPT', value: `${store.selectedInverter.maxIperMppt}A` },
          ]"
        />
      </template>

      <!-- DC to AC Inverter Section (Off-Grid only) -->
      <template v-if="store.inverterType === 'off-grid'">
        <v-divider class="my-4" />

        <div class="text-subtitle-1 font-weight-bold mb-3">
          <v-icon icon="mdi-sine-wave" color="secondary" class="mr-1" />
          DC to AC Inverter
        </div>

        <v-alert type="info" variant="tonal" density="compact" class="mb-4">
          This inverter converts DC power from your battery bank to AC power for your household loads.
        </v-alert>

        <v-btn-toggle
          v-model="dcAcMode"
          mandatory
          color="secondary"
          density="comfortable"
          class="mb-4"
        >
          <v-btn value="template">
            <v-icon start icon="mdi-format-list-bulleted" />
            Select from List
          </v-btn>
          <v-btn value="custom">
            <v-icon start icon="mdi-pencil" />
            Manual Input
          </v-btn>
        </v-btn-toggle>

        <!-- Template selection -->
        <template v-if="dcAcMode === 'template'">
          <v-select
            v-model="store.selectedDcToAcInverter"
            :items="dcToAcInverters"
            :item-title="(inv: DcToAcInverterSpec) => `${inv.brand} ${inv.model} (${inv.ratedPower}W, ${inv.inputVoltage}V DC → ${inv.outputVoltage}V AC)`"
            label="Select DC to AC Inverter"
            return-object
            variant="outlined"
            density="comfortable"
            autocomplete="off"
          />
        </template>

        <!-- Manual input -->
        <template v-else>
          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="dcAcCustomBrand"
                label="Brand"
                variant="outlined"
                density="comfortable"
                placeholder="e.g. Giandel"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="dcAcCustomModel"
                label="Model"
                variant="outlined"
                density="comfortable"
                placeholder="e.g. PS-3000"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model.number="dcAcCustomRatedPower"
                label="Rated Power (W)"
                type="number"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model.number="dcAcCustomInputVoltage"
                label="DC Input Voltage (V)"
                type="number"
                variant="outlined"
                density="comfortable"
                hint="Must match your battery bank voltage"
                persistent-hint
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="dcAcCustomOutputVoltage"
                :items="[110, 120, 220, 230, 240]"
                label="AC Output Voltage (V)"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model.number="dcAcCustomEfficiency"
                label="Efficiency (%)"
                type="number"
                variant="outlined"
                density="comfortable"
                :min="50"
                :max="100"
                hint="Typical range: 85-95%"
                persistent-hint
              />
            </v-col>
            <v-col cols="12" sm="6">
              <v-select
                v-model="dcAcCustomWaveform"
                :items="['Pure Sine Wave', 'Modified Sine Wave']"
                label="Waveform"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
          </v-row>
        </template>

        <!-- DC to AC Inverter Spec Card -->
        <template v-if="store.selectedDcToAcInverter">
          <SpecCard
            title="DC to AC Inverter Specifications"
            icon="mdi-sine-wave"
            :specs="[
              { label: 'Rated Power', value: `${store.selectedDcToAcInverter.ratedPower}W` },
              { label: 'DC Input', value: `${store.selectedDcToAcInverter.inputVoltage}V` },
              { label: 'AC Output', value: `${store.selectedDcToAcInverter.outputVoltage}V` },
              { label: 'Efficiency', value: `${store.selectedDcToAcInverter.efficiency}%` },
              { label: 'Waveform', value: store.selectedDcToAcInverter.waveform },
            ]"
          />
        </template>
      </template>

      <v-divider class="my-4" />

      <v-row>
        <v-col cols="12" sm="4">
          <CalcResultCard label="Total PV Power" :value="store.totalPvPower" unit="W" icon="mdi-solar-power" color="primary" />
        </v-col>
        <v-col cols="12" sm="4">
          <CalcResultCard label="Peak Load" :value="store.peakLoad" unit="W" icon="mdi-flash-alert" color="warning" />
        </v-col>
        <v-col cols="12" sm="4">
          <CalcResultCard label="With 20% Margin" :value="store.safetyMarginLoad" unit="W" :decimals="0" icon="mdi-shield-check" color="secondary" />
        </v-col>
      </v-row>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { useCalculatorStore } from '@/stores/calculator'
import { inverters } from '@/data/inverters'
import { dcToAcInverters } from '@/data/dcToAcInverters'
import type { InverterSpec, DcToAcInverterSpec } from '@/types'
import CalcResultCard from '@/components/common/CalcResultCard.vue'
import SpecCard from '@/components/common/SpecCard.vue'
import AiProductSearch from '@/components/common/AiProductSearch.vue'

const store = useCalculatorStore()

function onAiInverterSelect(item: InverterSpec) {
  store.selectedInverter = { ...item }
  useCustom.value = false
}

// --- Main Inverter (Hybrid / Charge Controller) ---
const useCustom = ref(false)
const customBrand = ref('Custom')
const customModel = ref('')
const customRatedPower = ref<number>(5000)
const customMaxPvInput = ref<number>(6500)
const customSystemVoltage = ref<number>(48)
const customMpptCount = ref<number>(2)
const customMaxVperMppt = ref<number>(500)
const customMaxIperMppt = ref<number>(15)
const customMaxPvPerMppt = ref<number>(3500)
const customAcOutput = ref<number>(5000)

watch(useCustom, (isCustom) => {
  if (!isCustom) {
    store.selectedInverter = store.recommendedInverter ?? null
  } else {
    applyCustomInverter()
  }
})

watch(
  [customBrand, customModel, customRatedPower, customMaxPvInput, customSystemVoltage,
   customMpptCount, customMaxVperMppt, customMaxIperMppt, customMaxPvPerMppt, customAcOutput],
  () => {
    if (useCustom.value) {
      applyCustomInverter()
    }
  }
)

function applyCustomInverter() {
  store.selectedInverter = {
    brand: customBrand.value || 'Custom',
    model: customModel.value || 'Custom Inverter',
    ratedPower: customRatedPower.value || 0,
    maxPvInput: customMaxPvInput.value || 0,
    systemVoltage: customSystemVoltage.value || 48,
    mpptCount: customMpptCount.value || 1,
    maxVperMppt: customMaxVperMppt.value || 0,
    maxIperMppt: customMaxIperMppt.value || 0,
    maxPvPerMppt: customMaxPvPerMppt.value || 0,
    acOutput: customAcOutput.value || 0,
  }
}

// --- DC to AC Inverter (Off-Grid only) ---
const dcAcMode = ref<'template' | 'custom'>('template')
const dcAcCustomBrand = ref('Custom')
const dcAcCustomModel = ref('')
const dcAcCustomRatedPower = ref<number>(3000)
const dcAcCustomInputVoltage = ref<number>(48)
const dcAcCustomOutputVoltage = ref<number>(220)
const dcAcCustomEfficiency = ref<number>(90)
const dcAcCustomWaveform = ref<'Pure Sine Wave' | 'Modified Sine Wave'>('Pure Sine Wave')

// When switching to manual mode, apply custom values; when switching to template, clear
watch(dcAcMode, (mode) => {
  if (mode === 'custom') {
    applyCustomDcAcInverter()
  } else {
    store.selectedDcToAcInverter = null
  }
})

// Watch all custom DC-AC fields
watch(
  [dcAcCustomBrand, dcAcCustomModel, dcAcCustomRatedPower, dcAcCustomInputVoltage,
   dcAcCustomOutputVoltage, dcAcCustomEfficiency, dcAcCustomWaveform],
  () => {
    if (dcAcMode.value === 'custom') {
      applyCustomDcAcInverter()
    }
  }
)

function applyCustomDcAcInverter() {
  store.selectedDcToAcInverter = {
    brand: dcAcCustomBrand.value || 'Custom',
    model: dcAcCustomModel.value || 'Custom DC-AC Inverter',
    ratedPower: dcAcCustomRatedPower.value || 0,
    inputVoltage: dcAcCustomInputVoltage.value || 0,
    outputVoltage: dcAcCustomOutputVoltage.value || 220,
    efficiency: dcAcCustomEfficiency.value || 90,
    waveform: dcAcCustomWaveform.value,
  }
}

// When switching from off-grid back to hybrid, clear the DC to AC inverter
watch(() => store.inverterType, (type) => {
  if (type === 'hybrid') {
    store.selectedDcToAcInverter = null
  }
})
</script>
