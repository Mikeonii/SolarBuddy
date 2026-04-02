<template>
  <v-card flat class="pa-2 pa-sm-4">
    <v-card-title class="text-subtitle-1 text-sm-h6 mb-4">
      <v-icon icon="mdi-solar-panel" color="primary" class="mr-2" />
      Step 2: Solar Panel Sizing
    </v-card-title>
    <v-card-text>
      <v-btn-toggle
        v-model="panelMode"
        mandatory
        color="primary"
        density="comfortable"
        class="mb-4"
      >
        <v-btn value="preset">
          <v-icon start icon="mdi-format-list-bulleted" />
          Select from List
        </v-btn>
        <v-btn value="custom">
          <v-icon start icon="mdi-pencil" />
          Custom Panel
        </v-btn>
      </v-btn-toggle>

      <!-- AI Product Search -->
      <AiProductSearch
        type="panel"
        placeholder="Search brand/model (e.g. Jinko Tiger Neo 580W)"
        icon="mdi-solar-panel"
        @select="onAiPanelSelect"
      />

      <!-- Preset panel selection (includes saved custom panels) -->
      <v-select
        v-if="panelMode === 'preset'"
        v-model="store.selectedPanel"
        :items="allPanels"
        :item-title="(p: PanelSpec) => `${p.brand} ${p.model} (${p.wattage}W)`"
        label="Select Solar Panel"
        return-object
        variant="outlined"
        density="comfortable"
        autocomplete="off"
      >
        <template #item="{ item, props: itemProps }">
          <v-list-item v-bind="itemProps">
            <template #append v-if="isCustomSaved(item.raw)">
              <v-btn
                icon
                size="x-small"
                variant="text"
                color="error"
                @click.stop="handleDeleteCustomPanel(item.raw)"
              >
                <v-icon icon="mdi-delete" size="small" />
              </v-btn>
            </template>
          </v-list-item>
        </template>
      </v-select>

      <!-- Custom panel input -->
      <template v-if="panelMode === 'custom'">
        <v-switch
          v-model="showHints"
          label="Show field hints"
          color="primary"
          density="compact"
          hide-details
          class="mb-2"
        />
        <v-row dense>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="customPanel.brand"
              label="Brand"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. Jinko"
            />
          </v-col>
          <v-col cols="12" md="6">
            <v-text-field
              v-model="customPanel.model"
              label="Model"
              variant="outlined"
              density="comfortable"
              placeholder="e.g. Tiger Neo 500W"
            />
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field
              v-model.number="customPanel.wattage"
              label="Wattage (W)"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[positiveRule]"
              :hint="showHints ? 'Rated power output of the panel in Watts' : undefined"
              :persistent-hint="showHints"
            />
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field
              v-model.number="customPanel.voc"
              label="Voc (V)"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[positiveRule]"
              :hint="showHints ? 'Open-Circuit Voltage — max voltage when no load is connected. Used to calculate series string sizing.' : undefined"
              :persistent-hint="showHints"
            />
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field
              v-model.number="customPanel.vmp"
              label="Vmp (V)"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[positiveRule]"
              :hint="showHints ? 'Voltage at Maximum Power — operating voltage at peak output' : undefined"
              :persistent-hint="showHints"
            />
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field
              v-model.number="customPanel.isc"
              label="Isc (A)"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[positiveRule]"
              :hint="showHints ? 'Short-Circuit Current — max current when output is shorted. Used for fuse/breaker sizing.' : undefined"
              :persistent-hint="showHints"
            />
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field
              v-model.number="customPanel.imp"
              label="Imp (A)"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[positiveRule]"
              :hint="showHints ? 'Current at Maximum Power — operating current at peak output' : undefined"
              :persistent-hint="showHints"
            />
          </v-col>
          <v-col cols="12" md="4">
            <v-text-field
              v-model.number="customPanel.efficiency"
              label="Efficiency (%)"
              type="number"
              variant="outlined"
              density="comfortable"
              :rules="[positiveRule]"
              :hint="showHints ? 'How much sunlight the panel converts to electricity' : undefined"
              :persistent-hint="showHints"
            />
          </v-col>
        </v-row>

        <v-btn
          color="success"
          variant="tonal"
          :disabled="!isCustomValid"
          :loading="customPanelsStore.saving"
          class="mb-4"
          @click="saveCustomPanel"
        >
          <v-icon start icon="mdi-content-save" />
          Save to Panel List
        </v-btn>

        <v-alert v-if="saveError" type="error" variant="tonal" density="compact" class="mb-4" closable @click:close="saveError = ''">
          {{ saveError }}
        </v-alert>

        <v-alert v-if="!authStore.isAuthenticated" type="warning" variant="tonal" density="compact" class="mb-4">
          You must be logged in to save custom panels.
        </v-alert>
      </template>

      <template v-if="store.selectedPanel">
        <div class="d-flex align-center mb-2">
          <v-switch
            v-model="showHints"
            label="Show field hints"
            color="primary"
            density="compact"
            hide-details
          />
        </div>
        <SpecCard
          title="Panel Specifications"
          icon="mdi-information"
          :specs="[
            { label: 'Wattage', value: `${store.selectedPanel.wattage}W` },
            { label: showHints ? 'Voc (Open-Circuit Voltage)' : 'Voc', value: `${store.selectedPanel.voc}V` },
            { label: showHints ? 'Vmp (Voltage at Max Power)' : 'Vmp', value: `${store.selectedPanel.vmp}V` },
            { label: showHints ? 'Isc (Short-Circuit Current)' : 'Isc', value: `${store.selectedPanel.isc}A` },
            { label: showHints ? 'Imp (Current at Max Power)' : 'Imp', value: `${store.selectedPanel.imp}A` },
            { label: 'Efficiency', value: `${store.selectedPanel.efficiency}%` },
          ]"
        />
      </template>

      <v-divider class="my-4" />

      <v-row>
        <v-col cols="12" sm="4">
          <CalcResultCard
            label="Required PV Power"
            :value="store.pvPowerRequired"
            unit="W"
            :decimals="0"
            icon="mdi-solar-power"
            color="primary"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <CalcResultCard
            label="Panels Needed"
            :value="store.panelCount"
            unit="pcs"
            icon="mdi-solar-panel"
            color="secondary"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <CalcResultCard
            label="Total PV Power"
            :value="store.totalPvPower"
            unit="W"
            icon="mdi-flash"
            color="accent"
          />
        </v-col>
      </v-row>

      <v-alert type="info" variant="tonal" density="compact" class="mt-4">
        <strong>Formula:</strong> PV Power = ({{ store.dailyWh.toFixed(0) }}Wh / {{ store.sunPeakHours }}h) x 1.25 = <strong>{{ store.pvPowerRequired.toFixed(0) }}W</strong>
      </v-alert>

      <v-snackbar v-model="snackbar" :timeout="3000" color="success">
        Panel saved to your list!
      </v-snackbar>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { useCalculatorStore } from '@/stores/calculator'
import { useCustomPanelsStore } from '@/stores/customPanels'
import { useAuthStore } from '@/stores/auth'
import { panels } from '@/data/panels'
import type { PanelSpec } from '@/types'
import CalcResultCard from '@/components/common/CalcResultCard.vue'
import SpecCard from '@/components/common/SpecCard.vue'
import AiProductSearch from '@/components/common/AiProductSearch.vue'

const store = useCalculatorStore()
const customPanelsStore = useCustomPanelsStore()
const authStore = useAuthStore()

const panelMode = ref<'preset' | 'custom'>('preset')
const showHints = ref(false)
const snackbar = ref(false)
const saveError = ref('')

const customPanel = reactive<PanelSpec>({
  brand: '',
  model: '',
  wattage: 0,
  voc: 0,
  vmp: 0,
  isc: 0,
  imp: 0,
  efficiency: 0,
})

function onAiPanelSelect(item: PanelSpec) {
  store.selectedPanel = { ...item }
  panelMode.value = 'preset'
}

const positiveRule = (v: number) => v > 0 || 'Must be greater than 0'

const isCustomValid = computed(() => {
  return customPanel.wattage > 0
    && customPanel.voc > 0
    && customPanel.vmp > 0
    && customPanel.isc > 0
    && customPanel.imp > 0
    && customPanel.brand.trim() !== ''
    && customPanel.model.trim() !== ''
})

// Merge preset panels with user's saved custom panels
const allPanels = computed<PanelSpec[]>(() => {
  const saved = customPanelsStore.customPanels.map((cp) => ({
    brand: cp.brand,
    model: cp.model,
    wattage: cp.wattage,
    voc: cp.voc,
    vmp: cp.vmp,
    isc: cp.isc,
    imp: cp.imp,
    efficiency: cp.efficiency,
    _customId: cp.id,
  }))
  return [...saved, ...panels]
})

function isCustomSaved(panel: any): boolean {
  return !!panel._customId
}

async function handleDeleteCustomPanel(panel: any) {
  if (!panel._customId) return
  await customPanelsStore.deleteCustomPanel(panel._customId)
  // If the deleted panel was selected, clear selection
  if (store.selectedPanel && (store.selectedPanel as any)._customId === panel._customId) {
    store.selectedPanel = null
  }
}

// When switching to custom mode, clear preset selection and apply custom values
// When switching back to preset, clear custom panel from store
watch(panelMode, (mode) => {
  if (mode === 'custom') {
    applyCustomPanel()
  } else {
    store.selectedPanel = null
  }
})

// Watch custom panel fields and update store reactively
watch(customPanel, () => {
  if (panelMode.value === 'custom') {
    applyCustomPanel()
  }
}, { deep: true })

function applyCustomPanel() {
  const { brand, model, wattage, voc, vmp, isc, imp, efficiency } = customPanel
  if (wattage > 0 && voc > 0 && vmp > 0 && isc > 0 && imp > 0) {
    store.selectedPanel = {
      brand: brand || 'Custom',
      model: model || 'Custom Panel',
      wattage,
      voc,
      vmp,
      isc,
      imp,
      efficiency,
    }
  } else {
    store.selectedPanel = null
  }
}

async function saveCustomPanel() {
  if (!isCustomValid.value) return
  saveError.value = ''
  try {
    const saved = await customPanelsStore.addCustomPanel({ ...customPanel })
    snackbar.value = true
    // Switch to preset mode and select the newly saved panel
    panelMode.value = 'preset'
    store.selectedPanel = {
      brand: saved.brand,
      model: saved.model,
      wattage: saved.wattage,
      voc: saved.voc,
      vmp: saved.vmp,
      isc: saved.isc,
      imp: saved.imp,
      efficiency: saved.efficiency,
      _customId: saved.id,
    } as any
    // Reset custom form
    Object.assign(customPanel, { brand: '', model: '', wattage: 0, voc: 0, vmp: 0, isc: 0, imp: 0, efficiency: 0 })
  } catch (e: any) {
    saveError.value = e.message || 'Failed to save panel'
  }
}

// Fetch custom panels on mount if authenticated
onMounted(() => {
  if (authStore.user) {
    customPanelsStore.fetchCustomPanels()
  }
})

// Also fetch when user logs in
watch(() => authStore.user, (user) => {
  if (user) {
    customPanelsStore.fetchCustomPanels()
  }
})
</script>
