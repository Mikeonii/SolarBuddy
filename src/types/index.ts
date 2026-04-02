export interface Appliance {
  id: string
  name: string
  watts: number
  quantity: number
  hoursPerDay: number
}

export interface PanelSpec {
  brand: string
  model: string
  wattage: number
  voc: number
  vmp: number
  isc: number
  imp: number
  efficiency: number
}

export interface InverterSpec {
  brand: string
  model: string
  ratedPower: number
  maxPvInput: number
  systemVoltage: number
  mpptCount: number
  maxVperMppt: number
  maxIperMppt: number
  maxPvPerMppt: number
  acOutput: number
}

export type InverterType = 'hybrid' | 'off-grid'

export interface DcToAcInverterSpec {
  brand: string
  model: string
  ratedPower: number
  inputVoltage: number
  outputVoltage: number
  efficiency: number
  waveform: 'Pure Sine Wave' | 'Modified Sine Wave'
}

export interface BatterySpec {
  brand: string
  model: string
  voltage: number
  capacityAh: number
  capacityWh: number
  dod: number
}

export interface WireEntry {
  vdiMin: number
  vdiMax: number
  awg: string
  mmSq: number
}

export interface LoadAnalysis {
  monthlyKwh: number
  sunPeakHours: number
  dailyWh: number
}

export interface PanelSizing {
  panel: PanelSpec | null
  pvPowerRequired: number
  panelCount: number
  totalPvPower: number
}

export interface InverterSizing {
  inverter: InverterSpec | null
  peakLoad: number
  safetyMarginLoad: number
  recommended: boolean
}

export interface StringConfig {
  seriesCount: number
  parallelStrings: number
  totalStringVoltage: number
  totalStringCurrent: number
  warnings: string[]
}

export interface BatterySizing {
  battery: BatterySpec | null
  autonomyDays: number
  efficiency: number
  requiredCapacityAh: number
  batteryCount: number
  totalCapacityAh: number
  totalCapacityWh: number
}

export interface WireSection {
  label: string
  current: number
  voltage: number
  distanceM: number
  voltageDrop: number
  vdi: number
  awg: string
  mmSq: number
}

export interface WireSizing {
  pvWire: WireSection
  batteryWire: WireSection
  acWire: WireSection
}

export interface BreakerSection {
  label: string
  current: number
  safetyFactor: number
  requiredAmps: number
  breakerAmps: number
  type: 'DC' | 'AC'
  voltageRating: string
}

export interface BreakerSizing {
  pvBreaker: BreakerSection
  batteryBreaker: BreakerSection
  acBreaker: BreakerSection
}

// ─── Layout Designer Types ──────────────────────────────────────────

export type LayoutComponentType =
  | 'solar-panel'
  | 'inverter'
  | 'battery'
  | 'charge-controller'
  | 'combiner-box'
  | 'dc-disconnect'
  | 'ac-disconnect'
  | 'meter'
  | 'breaker-panel'
  | 'load'
  | 'grid'
  | 'ac-spd'
  | 'dc-spd'
  | 'ats'

export type PortType = 'dc-in' | 'dc-out' | 'ac-in' | 'ac-out' | 'pv-in' | 'pv-out' | 'batt-in' | 'batt-out'

export type PortPolarity = 'positive' | 'negative' | 'line' | 'neutral'

export interface LayoutPort {
  id: string
  type: PortType
  label: string
  /** Relative x position within the component (0-1) */
  rx: number
  /** Relative y position within the component (0-1) */
  ry: number
  /** Electrical polarity for visual distinction */
  polarity?: PortPolarity
}

export interface LayoutComponent {
  id: string
  type: LayoutComponentType
  label: string
  x: number
  y: number
  width: number
  height: number
  /** Rotation in degrees (0, 90, 180, 270) */
  rotation: number
  ports: LayoutPort[]
  /** Component-specific data from calculator */
  specs: Record<string, any>
  /** Color theme for this component type */
  color: string
  icon: string
}

export interface LayoutWire {
  id: string
  fromComponentId: string
  fromPortId: string
  toComponentId: string
  toPortId: string
  /** Wire type affects color */
  wireType: 'dc' | 'ac' | 'pv' | 'battery'
  label: string
}

export interface LayoutState {
  components: LayoutComponent[]
  wires: LayoutWire[]
  canvasOffset: { x: number; y: number }
  zoom: number
}
