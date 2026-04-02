import { computed, type Ref } from 'vue'
import type { InverterSpec } from '@/types'
import { inverters } from '@/data/inverters'

export function useInverterSizing(
  totalPvPower: Ref<number>,
  dailyWh: Ref<number>
) {
  const peakLoad = computed(() => totalPvPower.value)

  const safetyMarginLoad = computed(() => peakLoad.value * 1.20)

  const recommendedInverter = computed<InverterSpec | null>(() => {
    if (safetyMarginLoad.value <= 0) return null
    const sorted = [...inverters].sort((a, b) => a.ratedPower - b.ratedPower)
    return sorted.find(inv => inv.ratedPower >= safetyMarginLoad.value) || sorted[sorted.length - 1]
  })

  return { peakLoad, safetyMarginLoad, recommendedInverter }
}
