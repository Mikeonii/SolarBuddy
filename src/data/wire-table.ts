import type { WireEntry } from '@/types'

// VDI-to-AWG lookup table (based on standard copper wire ampacity)
export const wireTable: WireEntry[] = [
  { vdiMin: 0, vdiMax: 1, awg: '14', mmSq: 2.08 },
  { vdiMin: 1, vdiMax: 2, awg: '12', mmSq: 3.31 },
  { vdiMin: 2, vdiMax: 4, awg: '10', mmSq: 5.26 },
  { vdiMin: 4, vdiMax: 7, awg: '8', mmSq: 8.37 },
  { vdiMin: 7, vdiMax: 11, awg: '6', mmSq: 13.3 },
  { vdiMin: 11, vdiMax: 17, awg: '4', mmSq: 21.2 },
  { vdiMin: 17, vdiMax: 27, awg: '2', mmSq: 33.6 },
  { vdiMin: 27, vdiMax: 43, awg: '1', mmSq: 42.4 },
  { vdiMin: 43, vdiMax: 54, awg: '1/0', mmSq: 53.5 },
  { vdiMin: 54, vdiMax: 68, awg: '2/0', mmSq: 67.4 },
  { vdiMin: 68, vdiMax: 86, awg: '3/0', mmSq: 85.0 },
  { vdiMin: 86, vdiMax: 108, awg: '4/0', mmSq: 107.2 },
  { vdiMin: 108, vdiMax: 136, awg: '250 MCM', mmSq: 126.7 },
  { vdiMin: 136, vdiMax: 171, awg: '300 MCM', mmSq: 152.0 },
  { vdiMin: 171, vdiMax: 216, awg: '350 MCM', mmSq: 177.3 },
  { vdiMin: 216, vdiMax: 272, awg: '500 MCM', mmSq: 253.4 },
]

export function lookupWireByVdi(vdi: number): WireEntry {
  const entry = wireTable.find(w => vdi >= w.vdiMin && vdi < w.vdiMax)
  return entry || wireTable[wireTable.length - 1]
}
