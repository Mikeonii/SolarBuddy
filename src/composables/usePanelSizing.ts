import { computed, type Ref } from 'vue'
import type { PanelSpec } from '@/types'

export function usePanelSizing(
  dailyWh: Ref<number>,
  sunPeakHours: Ref<number>,
  selectedPanel: Ref<PanelSpec | null>
) {
  const pvPowerRequired = computed(() => {
    if (dailyWh.value <= 0 || sunPeakHours.value <= 0) return 0
    return (dailyWh.value / sunPeakHours.value) * 1.25
  })

  const panelCount = computed(() => {
    if (!selectedPanel.value || pvPowerRequired.value <= 0) return 0
    return Math.ceil(pvPowerRequired.value / selectedPanel.value.wattage)
  })

  const totalPvPower = computed(() => {
    if (!selectedPanel.value) return 0
    return panelCount.value * selectedPanel.value.wattage
  })

  return { pvPowerRequired, panelCount, totalPvPower }
}
