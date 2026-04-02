import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  LayoutComponent,
  LayoutWire,
  LayoutComponentType,
  LayoutPort,
  LayoutState,
  PortType,
  PortPolarity,
} from '@/types'
import { useCalculatorStore } from './calculator'

// ─── Component Templates ────────────────────────────────────────────

interface ComponentTemplate {
  type: LayoutComponentType
  label: string
  width: number
  height: number
  color: string
  icon: string
  ports: Omit<LayoutPort, 'id'>[]
  category: 'generation' | 'protection' | 'conversion' | 'storage' | 'distribution' | 'consumption'
}

const COMPONENT_TEMPLATES: ComponentTemplate[] = [
  {
    type: 'solar-panel',
    label: 'Solar Array',
    width: 140,
    height: 90,
    color: '#00897B',
    icon: 'mdi-solar-panel',
    category: 'generation',
    ports: [
      { type: 'pv-out', label: 'PV+', rx: 1, ry: 0.3, polarity: 'positive' },
      { type: 'dc-out', label: 'PV-', rx: 1, ry: 0.7, polarity: 'negative' },
    ],
  },
  {
    type: 'charge-controller',
    label: 'Charge Controller',
    width: 140,
    height: 100,
    color: '#00695C',
    icon: 'mdi-tune-vertical',
    category: 'conversion',
    ports: [
      { type: 'pv-in', label: 'PV+', rx: 0, ry: 0.2, polarity: 'positive' },
      { type: 'dc-in', label: 'PV-', rx: 0, ry: 0.4, polarity: 'negative' },
      { type: 'dc-out', label: 'Batt+', rx: 1, ry: 0.2, polarity: 'positive' },
      { type: 'dc-out', label: 'Batt-', rx: 1, ry: 0.4, polarity: 'negative' },
      { type: 'dc-out', label: 'Load+', rx: 1, ry: 0.7, polarity: 'positive' },
      { type: 'dc-out', label: 'Load-', rx: 1, ry: 0.9, polarity: 'negative' },
    ],
  },
  {
    type: 'combiner-box',
    label: 'Combiner Box',
    width: 130,
    height: 100,
    color: '#004D40',
    icon: 'mdi-checkbox-multiple-blank',
    category: 'distribution',
    ports: [
      { type: 'pv-in', label: 'S1+', rx: 0, ry: 0.2, polarity: 'positive' },
      { type: 'dc-in', label: 'S1-', rx: 0, ry: 0.4, polarity: 'negative' },
      { type: 'pv-in', label: 'S2+', rx: 0, ry: 0.6, polarity: 'positive' },
      { type: 'dc-in', label: 'S2-', rx: 0, ry: 0.8, polarity: 'negative' },
      { type: 'pv-out', label: 'Out+', rx: 1, ry: 0.35, polarity: 'positive' },
      { type: 'dc-out', label: 'Out-', rx: 1, ry: 0.65, polarity: 'negative' },
    ],
  },
  {
    type: 'dc-spd',
    label: 'DC SPD',
    width: 110,
    height: 70,
    color: '#00796B',
    icon: 'mdi-flash-alert',
    category: 'protection',
    ports: [
      { type: 'dc-in', label: 'In+', rx: 0, ry: 0.3, polarity: 'positive' },
      { type: 'dc-in', label: 'In-', rx: 0, ry: 0.7, polarity: 'negative' },
      { type: 'dc-out', label: 'Out+', rx: 1, ry: 0.3, polarity: 'positive' },
      { type: 'dc-out', label: 'Out-', rx: 1, ry: 0.7, polarity: 'negative' },
    ],
  },
  {
    type: 'dc-disconnect',
    label: 'DC Disconnect',
    width: 120,
    height: 70,
    color: '#26A69A',
    icon: 'mdi-electric-switch',
    category: 'protection',
    ports: [
      { type: 'dc-in', label: 'In+', rx: 0, ry: 0.3, polarity: 'positive' },
      { type: 'dc-in', label: 'In-', rx: 0, ry: 0.7, polarity: 'negative' },
      { type: 'dc-out', label: 'Out+', rx: 1, ry: 0.3, polarity: 'positive' },
      { type: 'dc-out', label: 'Out-', rx: 1, ry: 0.7, polarity: 'negative' },
    ],
  },
  {
    type: 'inverter',
    label: 'Inverter',
    width: 160,
    height: 120,
    color: '#1B5E20',
    icon: 'mdi-swap-horizontal-bold',
    category: 'conversion',
    ports: [
      { type: 'pv-in', label: 'PV+', rx: 0, ry: 0.15, polarity: 'positive' },
      { type: 'dc-in', label: 'PV-', rx: 0, ry: 0.3, polarity: 'negative' },
      { type: 'batt-in', label: 'Batt+', rx: 0, ry: 0.6, polarity: 'positive' },
      { type: 'dc-in', label: 'Batt-', rx: 0, ry: 0.75, polarity: 'negative' },
      { type: 'ac-out', label: 'AC(L)', rx: 1, ry: 0.2, polarity: 'line' },
      { type: 'ac-out', label: 'AC(N)', rx: 1, ry: 0.4, polarity: 'neutral' },
      { type: 'ac-in', label: 'Grid(L)', rx: 1, ry: 0.7, polarity: 'line' },
      { type: 'ac-in', label: 'Grid(N)', rx: 1, ry: 0.85, polarity: 'neutral' },
    ],
  },
  {
    type: 'battery',
    label: 'Battery Bank',
    width: 140,
    height: 80,
    color: '#2E7D32',
    icon: 'mdi-battery-high',
    category: 'storage',
    ports: [
      { type: 'batt-out', label: 'B+', rx: 1, ry: 0.3, polarity: 'positive' },
      { type: 'dc-out', label: 'B-', rx: 1, ry: 0.7, polarity: 'negative' },
    ],
  },
  {
    type: 'ac-disconnect',
    label: 'AC Disconnect',
    width: 120,
    height: 70,
    color: '#2E7D32',
    icon: 'mdi-electric-switch',
    category: 'protection',
    ports: [
      { type: 'ac-in', label: 'In(L)', rx: 0, ry: 0.3, polarity: 'line' },
      { type: 'ac-in', label: 'In(N)', rx: 0, ry: 0.7, polarity: 'neutral' },
      { type: 'ac-out', label: 'Out(L)', rx: 1, ry: 0.3, polarity: 'line' },
      { type: 'ac-out', label: 'Out(N)', rx: 1, ry: 0.7, polarity: 'neutral' },
    ],
  },
  {
    type: 'breaker-panel',
    label: 'Breaker Panel',
    width: 140,
    height: 110,
    color: '#1B5E20',
    icon: 'mdi-lightning-bolt-circle',
    category: 'distribution',
    ports: [
      { type: 'ac-in', label: 'Main(L)', rx: 0, ry: 0.3, polarity: 'line' },
      { type: 'ac-in', label: 'Main(N)', rx: 0, ry: 0.7, polarity: 'neutral' },
      { type: 'ac-out', label: 'Ckt1(L)', rx: 1, ry: 0.15, polarity: 'line' },
      { type: 'ac-out', label: 'Ckt1(N)', rx: 1, ry: 0.35, polarity: 'neutral' },
      { type: 'ac-out', label: 'Ckt2(L)', rx: 1, ry: 0.65, polarity: 'line' },
      { type: 'ac-out', label: 'Ckt2(N)', rx: 1, ry: 0.85, polarity: 'neutral' },
    ],
  },
  {
    type: 'meter',
    label: 'Electric Meter',
    width: 110,
    height: 70,
    color: '#0277BD',
    icon: 'mdi-counter',
    category: 'distribution',
    ports: [
      { type: 'ac-in', label: 'In(L)', rx: 0, ry: 0.3, polarity: 'line' },
      { type: 'ac-in', label: 'In(N)', rx: 0, ry: 0.7, polarity: 'neutral' },
      { type: 'ac-out', label: 'Out(L)', rx: 1, ry: 0.3, polarity: 'line' },
      { type: 'ac-out', label: 'Out(N)', rx: 1, ry: 0.7, polarity: 'neutral' },
    ],
  },
  {
    type: 'ac-spd',
    label: 'AC SPD',
    width: 110,
    height: 70,
    color: '#0277BD',
    icon: 'mdi-flash-alert',
    category: 'protection',
    ports: [
      { type: 'ac-in', label: 'In(L)', rx: 0, ry: 0.3, polarity: 'line' },
      { type: 'ac-in', label: 'In(N)', rx: 0, ry: 0.7, polarity: 'neutral' },
      { type: 'ac-out', label: 'Out(L)', rx: 1, ry: 0.3, polarity: 'line' },
      { type: 'ac-out', label: 'Out(N)', rx: 1, ry: 0.7, polarity: 'neutral' },
    ],
  },
  {
    type: 'ats',
    label: 'ATS',
    width: 130,
    height: 110,
    color: '#388E3C',
    icon: 'mdi-swap-horizontal',
    category: 'distribution',
    ports: [
      { type: 'ac-in', label: 'Solar(L)', rx: 0, ry: 0.15, polarity: 'line' },
      { type: 'ac-in', label: 'Solar(N)', rx: 0, ry: 0.35, polarity: 'neutral' },
      { type: 'ac-in', label: 'Grid(L)', rx: 0, ry: 0.6, polarity: 'line' },
      { type: 'ac-in', label: 'Grid(N)', rx: 0, ry: 0.8, polarity: 'neutral' },
      { type: 'ac-out', label: 'Out(L)', rx: 1, ry: 0.35, polarity: 'line' },
      { type: 'ac-out', label: 'Out(N)', rx: 1, ry: 0.65, polarity: 'neutral' },
    ],
  },
  {
    type: 'grid',
    label: 'Grid Supply',
    width: 120,
    height: 70,
    color: '#0277BD',
    icon: 'mdi-transmission-tower',
    category: 'generation',
    ports: [
      { type: 'ac-out', label: 'L', rx: 1, ry: 0.3, polarity: 'line' },
      { type: 'ac-out', label: 'N', rx: 1, ry: 0.7, polarity: 'neutral' },
    ],
  },
  {
    type: 'load',
    label: 'Home Load',
    width: 130,
    height: 70,
    color: '#2E7D32',
    icon: 'mdi-home-lightning-bolt',
    category: 'consumption',
    ports: [
      { type: 'ac-in', label: 'L', rx: 0, ry: 0.3, polarity: 'line' },
      { type: 'ac-in', label: 'N', rx: 0, ry: 0.7, polarity: 'neutral' },
    ],
  },
]

// ─── Connection Compatibility ───────────────────────────────────────

const PORT_COMPATIBILITY: Record<PortType, PortType[]> = {
  'pv-out': ['pv-in', 'dc-in'],
  'pv-in': ['pv-out', 'dc-out'],
  'dc-out': ['dc-in', 'batt-in', 'pv-in'],
  'dc-in': ['dc-out', 'batt-out', 'pv-out'],
  'ac-out': ['ac-in'],
  'ac-in': ['ac-out'],
  'batt-out': ['batt-in', 'dc-in'],
  'batt-in': ['batt-out', 'dc-out'],
}

// ─── Wire Colors ────────────────────────────────────────────────────

const WIRE_COLORS: Record<string, string> = {
  dc: '#26A69A',
  ac: '#1B5E20',
  pv: '#00897B',
  battery: '#2E7D32',
}

// ─── Helper ─────────────────────────────────────────────────────────

let _idCounter = 0
function genId(prefix: string): string {
  return `${prefix}-${Date.now()}-${++_idCounter}`
}

function getSpecsForType(type: LayoutComponentType): Record<string, any> {
  const calc = useCalculatorStore()
  switch (type) {
    case 'solar-panel':
      return calc.selectedPanel
        ? {
            brand: calc.selectedPanel.brand,
            model: calc.selectedPanel.model,
            wattage: calc.selectedPanel.wattage,
            voc: calc.selectedPanel.voc,
            isc: calc.selectedPanel.isc,
            count: calc.panelCount,
            config: `${calc.seriesCount}S x ${calc.parallelStrings}P`,
            totalPower: `${calc.totalPvPower}W`,
          }
        : {}
    case 'inverter':
      return calc.selectedInverter
        ? {
            brand: calc.selectedInverter.brand,
            model: calc.selectedInverter.model,
            ratedPower: `${calc.selectedInverter.ratedPower}W`,
            systemVoltage: `${calc.selectedInverter.systemVoltage}V`,
            mpptCount: calc.selectedInverter.mpptCount,
          }
        : {}
    case 'battery':
      return calc.selectedBattery
        ? {
            brand: calc.selectedBattery.brand,
            model: calc.selectedBattery.model,
            voltage: `${calc.selectedBattery.voltage}V`,
            count: calc.batteryCount,
            totalAh: `${calc.totalCapacityAh.toFixed(0)}Ah`,
            totalWh: `${calc.totalCapacityWh.toFixed(0)}Wh`,
          }
        : {}
    case 'dc-disconnect':
      return { breakerAmps: `${calc.pvBreaker.breakerAmps}A`, type: 'DC' }
    case 'ac-disconnect':
      return { breakerAmps: `${calc.acBreaker.breakerAmps}A`, type: 'AC' }
    case 'breaker-panel':
      return {
        pvBreaker: `${calc.pvBreaker.breakerAmps}A DC`,
        battBreaker: `${calc.batteryBreaker.breakerAmps}A DC`,
        acBreaker: `${calc.acBreaker.breakerAmps}A AC`,
      }
    case 'load':
      return { dailyWh: `${calc.dailyWh.toFixed(0)} Wh/day` }
    default:
      return {}
  }
}

function inferWireType(fromPort: PortType, toPort: PortType): 'dc' | 'ac' | 'pv' | 'battery' {
  if (fromPort.startsWith('pv') || toPort.startsWith('pv')) return 'pv'
  if (fromPort.startsWith('batt') || toPort.startsWith('batt')) return 'battery'
  if (fromPort.startsWith('ac') || toPort.startsWith('ac')) return 'ac'
  return 'dc'
}

// ─── Store ──────────────────────────────────────────────────────────

export const useLayoutStore = defineStore('layout', () => {
  const components = ref<LayoutComponent[]>([])
  const wires = ref<LayoutWire[]>([])
  const canvasOffset = ref({ x: 0, y: 0 })
  const zoom = ref(1)

  // Selection state
  const selectedComponentId = ref<string | null>(null)
  const selectedWireId = ref<string | null>(null)

  // Wiring mode
  const wiringFrom = ref<{ componentId: string; portId: string } | null>(null)

  // Grid snap size
  const gridSize = 20

  const templates = COMPONENT_TEMPLATES

  const selectedComponent = computed(() =>
    components.value.find((c) => c.id === selectedComponentId.value) || null
  )

  const categories = computed(() => {
    const cats: Record<string, ComponentTemplate[]> = {}
    for (const t of COMPONENT_TEMPLATES) {
      if (!cats[t.category]) cats[t.category] = []
      cats[t.category].push(t)
    }
    return cats
  })

  function snapToGrid(val: number): number {
    return Math.round(val / gridSize) * gridSize
  }

  function addComponent(type: LayoutComponentType, x: number, y: number, snap: boolean = true): LayoutComponent {
    const template = COMPONENT_TEMPLATES.find((t) => t.type === type)
    if (!template) throw new Error(`Unknown component type: ${type}`)

    const comp: LayoutComponent = {
      id: genId('comp'),
      type: template.type,
      label: template.label,
      x: snap ? snapToGrid(x) : Math.round(x),
      y: snap ? snapToGrid(y) : Math.round(y),
      width: template.width,
      height: template.height,
      rotation: 0,
      color: template.color,
      icon: template.icon,
      specs: getSpecsForType(type),
      ports: template.ports.map((p, i) => ({
        ...p,
        id: genId(`port-${i}`),
      })),
    }

    components.value.push(comp)
    selectedComponentId.value = comp.id
    return comp
  }

  function moveComponent(id: string, x: number, y: number, snap: boolean = true) {
    const comp = components.value.find((c) => c.id === id)
    if (comp) {
      comp.x = snap ? snapToGrid(x) : Math.round(x)
      comp.y = snap ? snapToGrid(y) : Math.round(y)
    }
  }

  /**
   * Remap ports from horizontal (left/right) to vertical (top/bottom) orientation.
   * Left-side ports (rx=0) → top (ry=0), right-side ports (rx=1) → bottom (ry=1).
   */
  function remapPortsVertical(id: string) {
    const comp = components.value.find((c) => c.id === id)
    if (!comp) return

    // Separate ports into input (left, rx=0) and output (right, rx=1) groups
    const inputPorts = comp.ports.filter((p) => p.rx === 0)
    const outputPorts = comp.ports.filter((p) => p.rx === 1)

    // Remap input ports to the top edge (ry=0), spread horizontally
    inputPorts.forEach((p, i) => {
      const count = inputPorts.length
      p.rx = count === 1 ? 0.5 : 0.2 + (0.6 * i) / (count - 1)
      p.ry = 0
    })

    // Remap output ports to the bottom edge (ry=1), spread horizontally
    outputPorts.forEach((p, i) => {
      const count = outputPorts.length
      p.rx = count === 1 ? 0.5 : 0.2 + (0.6 * i) / (count - 1)
      p.ry = 1
    })
  }

  function rotateComponent(id: string, clockwise: boolean = true) {
    const comp = components.value.find((c) => c.id === id)
    if (comp) {
      const step = clockwise ? 90 : -90
      comp.rotation = ((comp.rotation + step) % 360 + 360) % 360
    }
  }

  function removeComponent(id: string) {
    wires.value = wires.value.filter(
      (w) => w.fromComponentId !== id && w.toComponentId !== id
    )
    components.value = components.value.filter((c) => c.id !== id)
    if (selectedComponentId.value === id) selectedComponentId.value = null
  }

  function selectComponent(id: string | null) {
    selectedComponentId.value = id
    selectedWireId.value = null
  }

  function selectWire(id: string | null) {
    selectedWireId.value = id
    selectedComponentId.value = null
  }

  // ─── Wiring ─────────────────────────────────────────────────

  function startWiring(componentId: string, portId: string) {
    wiringFrom.value = { componentId, portId }
  }

  function canConnect(fromCompId: string, fromPortId: string, toCompId: string, toPortId: string): boolean {
    if (fromCompId === toCompId) return false

    const fromComp = components.value.find((c) => c.id === fromCompId)
    const toComp = components.value.find((c) => c.id === toCompId)
    if (!fromComp || !toComp) return false

    const fromPort = fromComp.ports.find((p) => p.id === fromPortId)
    const toPort = toComp.ports.find((p) => p.id === toPortId)
    if (!fromPort || !toPort) return false

    // Check compatibility
    const compatible = PORT_COMPATIBILITY[fromPort.type]
    if (!compatible || !compatible.includes(toPort.type)) return false

    // Check for duplicate connections
    const exists = wires.value.some(
      (w) =>
        (w.fromComponentId === fromCompId && w.fromPortId === fromPortId && w.toComponentId === toCompId && w.toPortId === toPortId) ||
        (w.fromComponentId === toCompId && w.fromPortId === toPortId && w.toComponentId === fromCompId && w.toPortId === fromPortId)
    )
    return !exists
  }

  function completeWiring(toComponentId: string, toPortId: string): boolean {
    if (!wiringFrom.value) return false

    const { componentId: fromCompId, portId: fromPortId } = wiringFrom.value

    if (!canConnect(fromCompId, fromPortId, toComponentId, toPortId)) {
      wiringFrom.value = null
      return false
    }

    const fromComp = components.value.find((c) => c.id === fromCompId)
    const toComp = components.value.find((c) => c.id === toComponentId)
    const fromPort = fromComp?.ports.find((p) => p.id === fromPortId)
    const toPort = toComp?.ports.find((p) => p.id === toPortId)

    if (!fromPort || !toPort) {
      wiringFrom.value = null
      return false
    }

    const wireType = inferWireType(fromPort.type, toPort.type)

    wires.value.push({
      id: genId('wire'),
      fromComponentId: fromCompId,
      fromPortId: fromPortId,
      toComponentId: toComponentId,
      toPortId: toPortId,
      wireType,
      label: '',
    })

    wiringFrom.value = null
    return true
  }

  function cancelWiring() {
    wiringFrom.value = null
  }

  function removeWire(id: string) {
    wires.value = wires.value.filter((w) => w.id !== id)
    if (selectedWireId.value === id) selectedWireId.value = null
  }

  // ─── Port position helpers ──────────────────────────────────

  function getPortPosition(componentId: string, portId: string): { x: number; y: number } | null {
    const comp = components.value.find((c) => c.id === componentId)
    if (!comp) return null
    const port = comp.ports.find((p) => p.id === portId)
    if (!port) return null

    // Local port position relative to component origin
    const px = port.rx * comp.width
    const py = port.ry * comp.height
    const cx = comp.width / 2
    const cy = comp.height / 2

    if (!comp.rotation || comp.rotation === 0) {
      return { x: comp.x + px, y: comp.y + py }
    }

    // Rotate point (px, py) around center (cx, cy) by comp.rotation degrees
    const rad = (comp.rotation * Math.PI) / 180
    const cos = Math.cos(rad)
    const sin = Math.sin(rad)
    const dx = px - cx
    const dy = py - cy
    const rpx = cx + dx * cos - dy * sin
    const rpy = cy + dx * sin + dy * cos

    return { x: comp.x + rpx, y: comp.y + rpy }
  }

  function getWireColor(wireType: string): string {
    return WIRE_COLORS[wireType] || '#666'
  }

  // ─── Canvas ─────────────────────────────────────────────────

  function setZoom(z: number) {
    zoom.value = Math.max(0.25, Math.min(2, z))
  }

  function pan(dx: number, dy: number) {
    canvasOffset.value.x += dx
    canvasOffset.value.y += dy
  }

  function resetView() {
    canvasOffset.value = { x: 0, y: 0 }
    zoom.value = 1
  }

  // ─── Auto-populate from calculator ──────────────────────────

  type LayoutDirection = 'horizontal' | 'vertical'
  const layoutDirection = ref<LayoutDirection>('horizontal')

  function autoPopulate(direction?: LayoutDirection) {
    const calc = useCalculatorStore()
    if (direction) layoutDirection.value = direction
    const dir = layoutDirection.value

    // Clear existing
    components.value = []
    wires.value = []

    // Wire size labels from calculator
    const pvWireLabel = calc.pvWire.awg !== '-' ? `${calc.pvWire.awg} AWG (${calc.pvWire.mmSq}mm²)` : ''
    const battWireLabel = calc.batteryWire.awg !== '-' ? `${calc.batteryWire.awg} AWG (${calc.batteryWire.mmSq}mm²)` : ''
    const acWireLabel = calc.acWire.awg !== '-' ? `${calc.acWire.awg} AWG (${calc.acWire.mmSq}mm²)` : ''

    // Brand labels from BOM
    const panelBrand = calc.selectedPanel ? `${calc.selectedPanel.brand} ${calc.selectedPanel.model}` : ''
    const inverterBrand = calc.selectedInverter ? `${calc.selectedInverter.brand} ${calc.selectedInverter.model}` : ''
    const batteryBrand = calc.selectedBattery ? `${calc.selectedBattery.brand} ${calc.selectedBattery.model}` : ''

    if (dir === 'vertical') {
      // Vertical layout: top-to-bottom flow
      const startX = 200
      const startY = 40
      const vGap = 130
      const hOffset = 220

      // Column 1 (main flow): Solar → DC SPD → Inverter → AC Disconnect → Meter → ATS → Load
      addComponent('solar-panel', startX, startY)          // [0]
      addComponent('dc-spd', startX + 15, startY + vGap)   // [1]
      addComponent('inverter', startX - 10, startY + vGap * 2)  // [2]
      addComponent('ac-disconnect', startX + 20, startY + vGap * 3 + 10)  // [3]
      addComponent('meter', startX + 20, startY + vGap * 4 + 10)  // [4]
      addComponent('ats', startX + 10, startY + vGap * 5 + 10)  // [5]
      addComponent('load', startX + 10, startY + vGap * 6 + 10)  // [6]

      // Column 2 (side): Battery → DC Disconnect (connects to inverter horizontally)
      addComponent('battery', startX + hOffset, startY + vGap)  // [7]
      addComponent('dc-disconnect', startX + hOffset, startY + vGap * 2 + 10)  // [8]

      // Grid supply (connects to ATS horizontally)
      if (calc.selectedInverter) {
        addComponent('grid', startX + hOffset, startY + vGap * 5 + 10)  // [9]
      }

      // Remap main-flow column ports to top/bottom for vertical connections
      remapPortsVertical(components.value[0].id) // Solar
      remapPortsVertical(components.value[1].id) // DC SPD
      remapPortsVertical(components.value[3].id) // AC Disconnect
      remapPortsVertical(components.value[4].id) // Meter
      remapPortsVertical(components.value[6].id) // Load

      // Inverter: special handling — PV/Batt inputs on top, AC outputs on bottom
      const inv = components.value[2]
      // PV inputs → top-left area, Batt inputs → right side (for horizontal battery connection)
      // AC outputs → bottom-left, Grid inputs → bottom-right
      const invPorts = inv.ports
      // PV+ (0), PV- (1) → top
      invPorts[0].rx = 0.25; invPorts[0].ry = 0
      invPorts[1].rx = 0.45; invPorts[1].ry = 0
      // Batt+ (2), Batt- (3) → right side (horizontal from battery column)
      invPorts[2].rx = 1; invPorts[2].ry = 0.3
      invPorts[3].rx = 1; invPorts[3].ry = 0.7
      // AC(L) (4), AC(N) (5) → bottom
      invPorts[4].rx = 0.25; invPorts[4].ry = 1
      invPorts[5].rx = 0.45; invPorts[5].ry = 1
      // Grid(L) (6), Grid(N) (7) → bottom-right
      invPorts[6].rx = 0.65; invPorts[6].ry = 1
      invPorts[7].rx = 0.85; invPorts[7].ry = 1

      // ATS: Solar inputs on top, Grid inputs from right (horizontal), outputs on bottom
      const ats = components.value[5]
      const atsPorts = ats.ports
      // Solar(L) (0), Solar(N) (1) → top
      atsPorts[0].rx = 0.3; atsPorts[0].ry = 0
      atsPorts[1].rx = 0.7; atsPorts[1].ry = 0
      // Grid(L) (2), Grid(N) (3) → right side (horizontal from grid)
      atsPorts[2].rx = 1; atsPorts[2].ry = 0.3
      atsPorts[3].rx = 1; atsPorts[3].ry = 0.7
      // Out(L) (4), Out(N) (5) → bottom
      atsPorts[4].rx = 0.3; atsPorts[4].ry = 1
      atsPorts[5].rx = 0.7; atsPorts[5].ry = 1

      // Battery and DC Disconnect keep left/right ports (horizontal to inverter)
      // Grid keeps left/right ports (horizontal to ATS)
      // — no remapping needed for [7], [8], [9]

      // Update labels with brand names
      if (panelBrand) components.value[0].label = panelBrand
      if (inverterBrand) components.value[2].label = inverterBrand
      if (batteryBrand) components.value[7].label = batteryBrand
    } else {
      // Horizontal layout (original)
      const startX = 60
      const startY = 80
      const hGap = 180
      const vGap = 140

      // Row 1: Solar → DC SPD → Inverter
      addComponent('solar-panel', startX, startY)
      addComponent('dc-spd', startX + hGap, startY + 15)
      addComponent('inverter', startX + hGap * 2, startY - 5)

      // Row 2: Battery → DC Disconnect → (connect to inverter)
      addComponent('battery', startX, startY + vGap)
      addComponent('dc-disconnect', startX + hGap, startY + vGap + 10)

      // Row 1 cont: Inverter → AC Disconnect → Meter
      addComponent('ac-disconnect', startX + hGap * 3, startY + 20)
      addComponent('meter', startX + hGap * 3 + hGap, startY + 20)

      // Row 3: ATS → Load
      addComponent('ats', startX + hGap * 3 + hGap, startY + vGap - 5)
      addComponent('load', startX + hGap * 3 + hGap, startY + vGap * 2 - 20)

      // Grid supply
      if (calc.selectedInverter) {
        addComponent('grid', startX + hGap * 2, startY + vGap * 2 - 20)
      }

      // Update labels with brand names
      if (panelBrand) components.value[0].label = panelBrand
      if (inverterBrand) components.value[2].label = inverterBrand
      if (batteryBrand) components.value[3].label = batteryBrand
    }

    // Auto-wire: connect sequential components
    const comps = components.value
    function autoWire(fromIdx: number, fromPortIdx: number, toIdx: number, toPortIdx: number, wireLabel: string = '') {
      if (comps[fromIdx] && comps[toIdx]) {
        const fPort = comps[fromIdx].ports[fromPortIdx]
        const tPort = comps[toIdx].ports[toPortIdx]
        if (fPort && tPort) {
          const wireType = inferWireType(fPort.type, tPort.type)
          wires.value.push({
            id: genId('wire'),
            fromComponentId: comps[fromIdx].id,
            fromPortId: fPort.id,
            toComponentId: comps[toIdx].id,
            toPortId: tPort.id,
            wireType,
            label: wireLabel,
          })
        }
      }
    }

    if (dir === 'vertical') {
      // Vertical wiring: indices differ
      // Solar PV+ → DC SPD In+
      autoWire(0, 0, 1, 0, pvWireLabel)
      // Solar PV- → DC SPD In-
      autoWire(0, 1, 1, 1)
      // DC SPD Out+ → Inverter PV+
      autoWire(1, 2, 2, 0)
      // DC SPD Out- → Inverter PV-
      autoWire(1, 3, 2, 1)
      // Battery B+ → DC Disconnect In+
      autoWire(7, 0, 8, 0, battWireLabel)
      // Battery B- → DC Disconnect In-
      autoWire(7, 1, 8, 1)
      // DC Disconnect Out+ → Inverter Batt+
      autoWire(8, 2, 2, 2)
      // DC Disconnect Out- → Inverter Batt-
      autoWire(8, 3, 2, 3)
      // Inverter AC(L) → AC Disconnect In(L)
      autoWire(2, 4, 3, 0, acWireLabel)
      // Inverter AC(N) → AC Disconnect In(N)
      autoWire(2, 5, 3, 1)
      // AC Disconnect Out(L) → Meter In(L)
      autoWire(3, 2, 4, 0)
      // AC Disconnect Out(N) → Meter In(N)
      autoWire(3, 3, 4, 1)
      // Meter Out(L) → ATS Solar(L)
      autoWire(4, 2, 5, 0)
      // Meter Out(N) → ATS Solar(N)
      autoWire(4, 3, 5, 1)
      // ATS Out(L) → Load L
      autoWire(5, 4, 6, 0)
      // ATS Out(N) → Load N
      autoWire(5, 5, 6, 1)
      // Grid L → ATS Grid(L)
      if (comps[9]) {
        autoWire(9, 0, 5, 2)
        // Grid N → ATS Grid(N)
        autoWire(9, 1, 5, 3)
      }
    } else {
      // Horizontal wiring (original)
      // Solar PV+ → DC SPD In+
      autoWire(0, 0, 1, 0, pvWireLabel)
      // Solar PV- → DC SPD In-
      autoWire(0, 1, 1, 1)
      // DC SPD Out+ → Inverter PV+
      autoWire(1, 2, 2, 0)
      // DC SPD Out- → Inverter PV-
      autoWire(1, 3, 2, 1)
      // Battery B+ → DC Disconnect In+
      autoWire(3, 0, 4, 0, battWireLabel)
      // Battery B- → DC Disconnect In-
      autoWire(3, 1, 4, 1)
      // DC Disconnect Out+ → Inverter Batt+
      autoWire(4, 2, 2, 2)
      // DC Disconnect Out- → Inverter Batt-
      autoWire(4, 3, 2, 3)
      // Inverter AC(L) → AC Disconnect In(L)
      autoWire(2, 4, 5, 0, acWireLabel)
      // Inverter AC(N) → AC Disconnect In(N)
      autoWire(2, 5, 5, 1)
      // AC Disconnect Out(L) → Meter In(L)
      autoWire(5, 2, 6, 0)
      // AC Disconnect Out(N) → Meter In(N)
      autoWire(5, 3, 6, 1)
      // Meter Out(L) → ATS Solar(L)
      autoWire(6, 2, 7, 0)
      // Meter Out(N) → ATS Solar(N)
      autoWire(6, 3, 7, 1)
      // ATS Out(L) → Load L
      autoWire(7, 4, 8, 0)
      // ATS Out(N) → Load N
      autoWire(7, 5, 8, 1)
      // Grid L → ATS Grid(L)
      if (comps[9]) {
        autoWire(9, 0, 7, 2)
        // Grid N → ATS Grid(N)
        autoWire(9, 1, 7, 3)
      }
    }

    selectedComponentId.value = null
  }

  // ─── Save / Load ───────────────────────────────────────────

  function getSnapshot(): LayoutState {
    return {
      components: JSON.parse(JSON.stringify(components.value)),
      wires: JSON.parse(JSON.stringify(wires.value)),
      canvasOffset: { ...canvasOffset.value },
      zoom: zoom.value,
    }
  }

  function loadSnapshot(state: LayoutState) {
    components.value = (state.components || []).map((c) => ({ ...c, rotation: c.rotation || 0 }))
    wires.value = state.wires || []
    canvasOffset.value = state.canvasOffset || { x: 0, y: 0 }
    zoom.value = state.zoom || 1
    selectedComponentId.value = null
    selectedWireId.value = null
    wiringFrom.value = null
  }

  function clearAll() {
    components.value = []
    wires.value = []
    selectedComponentId.value = null
    selectedWireId.value = null
    wiringFrom.value = null
  }

  return {
    // State
    components,
    wires,
    canvasOffset,
    zoom,
    selectedComponentId,
    selectedWireId,
    wiringFrom,
    gridSize,
    templates,
    categories,

    // Computed
    selectedComponent,

    // Actions
    addComponent,
    moveComponent,
    rotateComponent,
    removeComponent,
    selectComponent,
    selectWire,
    startWiring,
    canConnect,
    completeWiring,
    cancelWiring,
    removeWire,
    getPortPosition,
    getWireColor,
    setZoom,
    pan,
    resetView,
    layoutDirection,
    autoPopulate,
    getSnapshot,
    loadSnapshot,
    clearAll,
    snapToGrid,
  }
})
