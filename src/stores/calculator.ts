import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { PanelSpec, InverterSpec, BatterySpec, InverterType, DcToAcInverterSpec } from '@/types'
import { useLoadAnalysis } from '@/composables/useLoadAnalysis'
import { usePanelSizing } from '@/composables/usePanelSizing'
import { useInverterSizing } from '@/composables/useInverterSizing'
import { useStringConfig } from '@/composables/useStringConfig'
import { useBatterySizing } from '@/composables/useBatterySizing'
import { useWireSizing } from '@/composables/useWireSizing'
import { useBreakerSizing } from '@/composables/useBreakerSizing'

export interface StepValidation {
  errors: string[]
  warnings: string[]
}

export type InputMode = 'direct' | 'device'

export interface DeviceEntry {
  id: number
  name: string
  wattage: number
  hoursPerDay: number
  quantity: number
}

let _nextDeviceId = 1

export const useCalculatorStore = defineStore('calculator', () => {
  // Step 1: Load Analysis inputs
  const inputMode = ref<InputMode>('direct')
  const directMonthlyKwh = ref(500)
  const devices = ref<DeviceEntry[]>([])
  const sunPeakHours = ref(4)

  // Computed monthly kWh based on input mode
  const deviceMonthlyKwh = computed(() => {
    return devices.value.reduce((sum, d) => {
      return sum + (d.wattage * d.hoursPerDay * d.quantity * 30) / 1000
    }, 0)
  })

  const monthlyKwh = computed({
    get: () => inputMode.value === 'direct' ? directMonthlyKwh.value : deviceMonthlyKwh.value,
    set: (val: number) => { directMonthlyKwh.value = val }
  })

  // Device management helpers
  function addDevice(device?: Partial<DeviceEntry>) {
    devices.value.push({
      id: _nextDeviceId++,
      name: device?.name ?? '',
      wattage: device?.wattage ?? 0,
      hoursPerDay: device?.hoursPerDay ?? 0,
      quantity: device?.quantity ?? 1,
    })
  }

  function removeDevice(id: number) {
    devices.value = devices.value.filter(d => d.id !== id)
  }

  // Step 2: Panel selection
  const selectedPanel = ref<PanelSpec | null>(null)

  // Step 3: Inverter selection
  const inverterType = ref<InverterType>('hybrid')
  const selectedInverter = ref<InverterSpec | null>(null)
  const selectedDcToAcInverter = ref<DcToAcInverterSpec | null>(null)

  // Step 5: Battery inputs
  const selectedBattery = ref<BatterySpec | null>(null)
  const autonomyDays = ref(1)
  const batteryEfficiency = ref(0.93)

  // Step 6: Wire sizing inputs
  const pvDistanceM = ref(10)
  const batteryDistanceM = ref(2)
  const acDistanceM = ref(15)
  const voltageDropPct = ref(3)

  // Current step
  const currentStep = ref(1)

  // Step 1
  const { dailyWh } = useLoadAnalysis(monthlyKwh, sunPeakHours)

  // Step 2
  const { pvPowerRequired, panelCount, totalPvPower } = usePanelSizing(
    dailyWh, sunPeakHours, selectedPanel
  )

  // Step 3
  const { peakLoad, safetyMarginLoad, recommendedInverter } = useInverterSizing(
    totalPvPower, dailyWh
  )

  // Step 4
  const { seriesCount, parallelStrings, totalStringVoltage, totalStringCurrent, warnings: stringWarnings } = useStringConfig(
    selectedPanel, selectedInverter, panelCount
  )

  // Step 5
  const { systemVoltage, requiredCapacityAh, batteryCount, totalCapacityAh, totalCapacityWh, warnings: batteryWarnings } = useBatterySizing(
    dailyWh, autonomyDays, batteryEfficiency, selectedBattery, selectedInverter
  )

  // Step 6
  const { pvWire, batteryWire, acWire } = useWireSizing(
    selectedPanel, selectedInverter, panelCount, parallelStrings, seriesCount, totalCapacityAh,
    pvDistanceM, batteryDistanceM, acDistanceM, voltageDropPct
  )

  // Step 7
  const { pvBreaker, batteryBreaker, acBreaker } = useBreakerSizing(pvWire, batteryWire, acWire)

  // All warnings combined
  const allWarnings = computed(() => [...stringWarnings.value, ...batteryWarnings.value])

  // Step validations — errors block, warnings allow proceed with confirmation
  const stepValidation = computed<Record<number, StepValidation>>(() => ({
    1: (() => {
      const errors: string[] = []
      const warnings: string[] = []
      if (monthlyKwh.value <= 0) errors.push('Monthly consumption must be greater than 0 kWh.')
      if (sunPeakHours.value <= 0) errors.push('Sun peak hours must be greater than 0.')
      if (sunPeakHours.value > 8) warnings.push(`Sun peak hours (${sunPeakHours.value}h) is unusually high. Typical range is 3–6 hours.`)
      if (monthlyKwh.value > 0 && dailyWh.value < 500) warnings.push(`Daily consumption (${dailyWh.value.toFixed(0)} Wh) is very low. Double-check your monthly kWh input.`)
      return { errors, warnings }
    })(),
    2: (() => {
      const errors: string[] = []
      const warnings: string[] = []
      if (!selectedPanel.value) errors.push('Please select a solar panel before proceeding.')
      if (selectedPanel.value) {
        if (selectedPanel.value.wattage <= 0) errors.push('Panel wattage must be greater than 0.')
        if (selectedPanel.value.voc <= 0) errors.push('Panel Voc must be greater than 0.')
        if (selectedPanel.value.vmp <= 0) errors.push('Panel Vmp must be greater than 0.')
        if (selectedPanel.value.isc <= 0) errors.push('Panel Isc must be greater than 0.')
        if (selectedPanel.value.imp <= 0) errors.push('Panel Imp must be greater than 0.')
        if (panelCount.value > 50) warnings.push(`Panel count (${panelCount.value}) is very high. Verify your load analysis inputs.`)
      }
      return { errors, warnings }
    })(),
    3: (() => {
      const errors: string[] = []
      const warnings: string[] = []
      if (!selectedInverter.value) errors.push('Please select or configure an inverter before proceeding.')
      if (selectedInverter.value) {
        const inv = selectedInverter.value
        if (inv.ratedPower <= 0) errors.push('Inverter rated power must be greater than 0.')
        if (inv.maxPvInput <= 0) errors.push('Inverter max PV input must be greater than 0.')
        if (inv.systemVoltage <= 0) errors.push('Inverter system voltage must be greater than 0.')
        if (inv.mpptCount <= 0) errors.push('MPPT count must be at least 1.')
        if (inv.maxVperMppt <= 0) errors.push('Max voltage per MPPT must be greater than 0.')
        if (inv.maxIperMppt <= 0) errors.push('Max current per MPPT must be greater than 0.')
        if (inv.ratedPower < safetyMarginLoad.value) {
          warnings.push(`Inverter rated power (${inv.ratedPower}W) is below the recommended ${safetyMarginLoad.value.toFixed(0)}W (load + 20% margin). The system may be overloaded.`)
        }
        if (totalPvPower.value > 0 && inv.maxPvInput < totalPvPower.value) {
          warnings.push(`Total PV power (${totalPvPower.value}W) exceeds inverter max PV input (${inv.maxPvInput}W). This may damage the inverter.`)
        }
        if (inv.maxPvPerMppt <= 0) warnings.push('Max PV per MPPT is 0 — string configuration calculations may be inaccurate.')
        if (inv.acOutput <= 0) warnings.push('AC output is 0 — wire and breaker sizing for AC side will be inaccurate.')
      }
      // Off-grid: validate DC to AC inverter
      if (inverterType.value === 'off-grid') {
        if (!selectedDcToAcInverter.value) {
          errors.push('Please select or configure a DC to AC inverter for your off-grid system.')
        } else {
          const dcAc = selectedDcToAcInverter.value
          if (dcAc.ratedPower <= 0) errors.push('DC to AC inverter rated power must be greater than 0.')
          if (dcAc.inputVoltage <= 0) errors.push('DC to AC inverter input voltage must be greater than 0.')
          if (dcAc.outputVoltage <= 0) errors.push('DC to AC inverter output voltage must be greater than 0.')
        }
      }
      return { errors, warnings }
    })(),
    4: (() => {
      const errors: string[] = []
      const warnings: string[] = [...stringWarnings.value]
      if (!selectedPanel.value || !selectedInverter.value) {
        errors.push('Please select both a panel (Step 2) and inverter (Step 3) first.')
      }
      return { errors, warnings }
    })(),
    5: (() => {
      const errors: string[] = []
      const warnings: string[] = [...batteryWarnings.value]
      if (!selectedBattery.value) errors.push('Please select a battery before proceeding.')
      if (!selectedInverter.value) errors.push('Please select an inverter (Step 3) first.')
      if (selectedBattery.value && selectedInverter.value) {
        const battV = selectedBattery.value.voltage
        const sysV = selectedInverter.value.systemVoltage
        if (battV !== sysV) {
          warnings.push(`Battery voltage (${battV}V) does not match inverter system voltage (${sysV}V). You may need to wire batteries in series.`)
        }
      }
      return { errors, warnings }
    })(),
    6: (() => {
      const errors: string[] = []
      const warnings: string[] = []
      if (!selectedPanel.value || !selectedInverter.value) {
        errors.push('Panel and inverter selections are required for wire sizing.')
      }
      if (pvDistanceM.value <= 0) warnings.push('PV distance is 0 — PV wire size cannot be calculated.')
      if (batteryDistanceM.value <= 0) warnings.push('Battery distance is 0 — battery wire size cannot be calculated.')
      if (acDistanceM.value <= 0) warnings.push('AC distance is 0 — AC wire size cannot be calculated.')
      if (pvDistanceM.value > 100) warnings.push(`PV distance (${pvDistanceM.value}m) is very long. Expect significant voltage drop.`)
      return { errors, warnings }
    })(),
    7: (() => {
      return { errors: [] as string[], warnings: [] as string[] }
    })(),
    8: (() => {
      return { errors: [] as string[], warnings: [] as string[] }
    })(),
  }))

  return {
    // Inputs
    inputMode, directMonthlyKwh, devices, deviceMonthlyKwh, addDevice, removeDevice,
    monthlyKwh, sunPeakHours, selectedPanel, inverterType, selectedInverter, selectedDcToAcInverter, selectedBattery,
    autonomyDays, batteryEfficiency, pvDistanceM, batteryDistanceM, acDistanceM, voltageDropPct,
    currentStep,
    // Step 1
    dailyWh,
    // Step 2
    pvPowerRequired, panelCount, totalPvPower,
    // Step 3
    peakLoad, safetyMarginLoad, recommendedInverter,
    // Step 4
    seriesCount, parallelStrings, totalStringVoltage, totalStringCurrent, stringWarnings,
    // Step 5
    systemVoltage, requiredCapacityAh, batteryCount, totalCapacityAh, totalCapacityWh, batteryWarnings,
    // Step 6
    pvWire, batteryWire, acWire,
    // Step 7
    pvBreaker, batteryBreaker, acBreaker,
    // Combined
    allWarnings,
    // Step validations
    stepValidation,
  }
})
