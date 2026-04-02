import { computed, type Ref } from 'vue'
import type { PanelSpec, InverterSpec } from '@/types'

export function useStringConfig(
  selectedPanel: Ref<PanelSpec | null>,
  selectedInverter: Ref<InverterSpec | null>,
  panelCount: Ref<number>
) {
  const seriesCount = computed(() => {
    if (!selectedPanel.value || !selectedInverter.value) return 0
    return Math.floor(selectedInverter.value.maxVperMppt / selectedPanel.value.voc)
  })

  const parallelStrings = computed(() => {
    if (seriesCount.value <= 0) return 0
    return Math.ceil(panelCount.value / seriesCount.value)
  })

  const totalStringVoltage = computed(() => {
    if (!selectedPanel.value) return 0
    return seriesCount.value * selectedPanel.value.voc
  })

  const totalStringCurrent = computed(() => {
    if (!selectedPanel.value) return 0
    return parallelStrings.value * selectedPanel.value.isc
  })

  const warnings = computed(() => {
    const w: string[] = []
    if (!selectedPanel.value || !selectedInverter.value) return w

    const inv = selectedInverter.value
    const totalPv = panelCount.value * selectedPanel.value.wattage

    if (totalPv > inv.maxPvInput) {
      w.push(`Total PV power (${totalPv}W) exceeds inverter max PV input (${inv.maxPvInput}W)`)
    }
    if (totalStringVoltage.value > inv.maxVperMppt) {
      w.push(`String voltage (${totalStringVoltage.value.toFixed(1)}V) exceeds inverter Vmax per MPPT (${inv.maxVperMppt}V)`)
    }
    if (parallelStrings.value > inv.mpptCount * 2) {
      w.push(`Parallel strings (${parallelStrings.value}) may exceed MPPT capacity (${inv.mpptCount} MPPTs)`)
    }
    if (totalStringCurrent.value > inv.maxIperMppt * inv.mpptCount) {
      w.push(`Total string current (${totalStringCurrent.value.toFixed(1)}A) exceeds max input current (${inv.maxIperMppt * inv.mpptCount}A)`)
    }

    return w
  })

  return { seriesCount, parallelStrings, totalStringVoltage, totalStringCurrent, warnings }
}
