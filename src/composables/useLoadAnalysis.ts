import { computed, type Ref } from 'vue'

export function useLoadAnalysis(monthlyKwh: Ref<number>, sunPeakHours: Ref<number>) {
  const dailyWh = computed(() => {
    if (monthlyKwh.value <= 0) return 0
    return (monthlyKwh.value / 30) * 1000
  })

  return { dailyWh }
}
