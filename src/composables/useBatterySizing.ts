import { computed, type Ref } from 'vue'
import type { BatterySpec, InverterSpec } from '@/types'

export function useBatterySizing(
  dailyWh: Ref<number>,
  autonomyDays: Ref<number>,
  efficiency: Ref<number>,
  selectedBattery: Ref<BatterySpec | null>,
  selectedInverter: Ref<InverterSpec | null>
) {
  const systemVoltage = computed(() => selectedInverter.value?.systemVoltage || 48)

  const requiredCapacityAh = computed(() => {
    if (!selectedBattery.value || dailyWh.value <= 0) return 0
    const dod = selectedBattery.value.dod
    return (dailyWh.value * autonomyDays.value) / (dod * efficiency.value * systemVoltage.value)
  })

  const batteryCount = computed(() => {
    if (!selectedBattery.value || requiredCapacityAh.value <= 0) return 0
    return Math.ceil(requiredCapacityAh.value / selectedBattery.value.capacityAh)
  })

  const totalCapacityAh = computed(() => {
    if (!selectedBattery.value) return 0
    return batteryCount.value * selectedBattery.value.capacityAh
  })

  const totalCapacityWh = computed(() => totalCapacityAh.value * systemVoltage.value)

  const warnings = computed(() => {
    const w: string[] = []
    if (totalCapacityAh.value > 0 && totalCapacityAh.value < requiredCapacityAh.value) {
      w.push('Battery bank is undersized for chosen autonomy days')
    }
    return w
  })

  return { systemVoltage, requiredCapacityAh, batteryCount, totalCapacityAh, totalCapacityWh, warnings }
}
