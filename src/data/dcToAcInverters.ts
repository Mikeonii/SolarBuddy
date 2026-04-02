import type { DcToAcInverterSpec } from '@/types'

export const dcToAcInverters: DcToAcInverterSpec[] = [
  // Common pure sine wave DC to AC inverters for off-grid systems
  { brand: 'Giandel', model: 'PS-1000', ratedPower: 1000, inputVoltage: 12, outputVoltage: 220, efficiency: 90, waveform: 'Pure Sine Wave' },
  { brand: 'Giandel', model: 'PS-2000', ratedPower: 2000, inputVoltage: 12, outputVoltage: 220, efficiency: 90, waveform: 'Pure Sine Wave' },
  { brand: 'Giandel', model: 'PS-3000', ratedPower: 3000, inputVoltage: 24, outputVoltage: 220, efficiency: 92, waveform: 'Pure Sine Wave' },
  { brand: 'AIMS', model: 'PWRIG300012120S', ratedPower: 3000, inputVoltage: 12, outputVoltage: 120, efficiency: 90, waveform: 'Pure Sine Wave' },
  { brand: 'AIMS', model: 'PWRIG500024120S', ratedPower: 5000, inputVoltage: 24, outputVoltage: 120, efficiency: 88, waveform: 'Pure Sine Wave' },
  { brand: 'Growatt', model: 'SPF 3000TL', ratedPower: 3000, inputVoltage: 48, outputVoltage: 220, efficiency: 93, waveform: 'Pure Sine Wave' },
  { brand: 'Growatt', model: 'SPF 5000TL', ratedPower: 5000, inputVoltage: 48, outputVoltage: 220, efficiency: 93, waveform: 'Pure Sine Wave' },
  { brand: 'Must', model: 'EP3000 Pro', ratedPower: 3000, inputVoltage: 24, outputVoltage: 220, efficiency: 91, waveform: 'Pure Sine Wave' },
  { brand: 'Must', model: 'EP3000 Pro 48V', ratedPower: 3000, inputVoltage: 48, outputVoltage: 220, efficiency: 92, waveform: 'Pure Sine Wave' },
  { brand: 'Soyosource', model: 'GTI-1000W', ratedPower: 1000, inputVoltage: 48, outputVoltage: 220, efficiency: 90, waveform: 'Pure Sine Wave' },
]
