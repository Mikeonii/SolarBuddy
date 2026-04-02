import type { BatterySpec } from '@/types'

export const batteries: BatterySpec[] = [
  { brand: 'LiFePO4', model: '51.2V 100Ah', voltage: 51.2, capacityAh: 100, capacityWh: 5120, dod: 0.90 },
  { brand: 'LiFePO4', model: '51.2V 200Ah', voltage: 51.2, capacityAh: 200, capacityWh: 10240, dod: 0.90 },
  { brand: 'LiFePO4', model: '51.2V 300Ah', voltage: 51.2, capacityAh: 300, capacityWh: 15360, dod: 0.90 },
]
