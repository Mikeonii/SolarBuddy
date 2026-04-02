import { computed, type Ref } from 'vue'
import type { WireSection, PanelSpec, InverterSpec } from '@/types'
import { lookupWireByVdi } from '@/data/wire-table'

function metersToFeet(m: number): number {
  return m * 3.28084
}

function calculateWireSection(
  label: string,
  current: number,
  voltage: number,
  distanceM: number,
  voltageDrop: number
): WireSection {
  const distanceFt = metersToFeet(distanceM)
  const vdi = voltage > 0 && voltageDrop > 0
    ? (current * distanceFt) / (voltageDrop * voltage)
    : 0
  const wire = lookupWireByVdi(vdi)
  return {
    label,
    current,
    voltage,
    distanceM,
    voltageDrop,
    vdi,
    awg: wire.awg,
    mmSq: wire.mmSq,
  }
}

export function useWireSizing(
  selectedPanel: Ref<PanelSpec | null>,
  selectedInverter: Ref<InverterSpec | null>,
  panelCount: Ref<number>,
  parallelStrings: Ref<number>,
  seriesCount: Ref<number>,
  totalCapacityAh: Ref<number>,
  pvDistanceM: Ref<number>,
  batteryDistanceM: Ref<number>,
  acDistanceM: Ref<number>,
  voltageDropPct: Ref<number>
) {
  const pvWire = computed<WireSection>(() => {
    if (!selectedPanel.value || !selectedInverter.value) {
      return { label: 'PV to Inverter', current: 0, voltage: 0, distanceM: 0, voltageDrop: 0, vdi: 0, awg: '-', mmSq: 0 }
    }
    const current = selectedPanel.value.isc * parallelStrings.value
    const voltage = selectedPanel.value.vmp * seriesCount.value
    return calculateWireSection('PV to Inverter', current, voltage, pvDistanceM.value, voltageDropPct.value)
  })

  const batteryWire = computed<WireSection>(() => {
    if (!selectedInverter.value) {
      return { label: 'Battery to Inverter', current: 0, voltage: 0, distanceM: 0, voltageDrop: 0, vdi: 0, awg: '-', mmSq: 0 }
    }
    const sysV = selectedInverter.value.systemVoltage
    const current = selectedInverter.value.ratedPower / sysV
    return calculateWireSection('Battery to Inverter', current, sysV, batteryDistanceM.value, voltageDropPct.value)
  })

  const acWire = computed<WireSection>(() => {
    if (!selectedInverter.value) {
      return { label: 'Inverter to Load', current: 0, voltage: 0, distanceM: 0, voltageDrop: 0, vdi: 0, awg: '-', mmSq: 0 }
    }
    const current = selectedInverter.value.acOutput / 220
    return calculateWireSection('Inverter to Load', current, 220, acDistanceM.value, voltageDropPct.value)
  })

  return { pvWire, batteryWire, acWire }
}
