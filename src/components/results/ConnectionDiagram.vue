<template>
  <div id="connection-diagram">
    <v-card variant="outlined" class="mb-4">
      <v-card-title class="text-h6 bg-secondary text-white pa-3">
        <v-icon icon="mdi-sitemap" class="mr-2" />
        Connection Diagram
      </v-card-title>
      <v-card-text class="pa-4 overflow-x-auto">
        <v-alert v-if="layout.components.length === 0" type="info" variant="tonal" density="compact" class="mb-3">
          No layout designed yet. Go to Step 8 and use Auto Layout or drag components to design your system.
        </v-alert>

        <svg
          v-else
          :viewBox="viewBox"
          class="d-block mx-auto"
          style="width: 100%; height: auto; min-width: 600px;"
          xmlns="http://www.w3.org/2000/svg"
        >
          <!-- Background -->
          <rect :x="bounds.minX - pad" :y="bounds.minY - pad" :width="bounds.w + pad * 2" :height="bounds.h + pad * 2" fill="#FAFAFA" rx="8" />

          <!-- Title -->
          <text :x="bounds.minX + bounds.w / 2" :y="bounds.minY - pad + 20" text-anchor="middle" font-size="14" font-weight="bold" fill="#333">
            System Connection Diagram
          </text>

          <!-- Arrow markers -->
          <defs>
            <marker id="diag-arrow-dc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#26A69A" />
            </marker>
            <marker id="diag-arrow-ac" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#1B5E20" />
            </marker>
            <marker id="diag-arrow-pv" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#00897B" />
            </marker>
            <marker id="diag-arrow-battery" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="#2E7D32" />
            </marker>
          </defs>

          <!-- Wires -->
          <g v-for="wire in layout.wires" :key="wire.id">
            <path
              v-if="getWirePath(wire)"
              :d="getWirePath(wire)"
              :stroke="layout.getWireColor(wire.wireType)"
              stroke-width="2.5"
              fill="none"
              :stroke-dasharray="wire.wireType === 'ac' ? 'none' : '8,4'"
              :marker-end="`url(#diag-arrow-${wire.wireType})`"
            />
            <!-- Wire label -->
            <text
              v-if="wire.label && getWireMidpoint(wire)"
              :x="getWireMidpoint(wire)!.x"
              :y="getWireMidpoint(wire)!.y - 6"
              text-anchor="middle"
              font-size="8"
              font-weight="bold"
              :fill="layout.getWireColor(wire.wireType)"
              class="wire-label-text"
            >
              {{ wire.label }}
            </text>
          </g>

          <!-- Components -->
          <g
            v-for="comp in layout.components"
            :key="comp.id"
            :transform="`translate(${comp.x}, ${comp.y}) rotate(${comp.rotation || 0}, ${comp.width / 2}, ${comp.height / 2})`"
          >
            <!-- Component SVG illustration -->
            <ComponentSvg
              :type="comp.type"
              :width="comp.width"
              :height="comp.height"
              :color="comp.color"
            />

            <!-- Component label -->
            <text
              :x="comp.width / 2"
              :y="comp.height / 2 - 4"
              text-anchor="middle"
              :font-size="10"
              font-weight="bold"
              :fill="comp.color"
            >
              {{ comp.label }}
            </text>

            <!-- Sub-label -->
            <text
              v-if="getSubLabel(comp)"
              :x="comp.width / 2"
              :y="comp.height / 2 + 10"
              text-anchor="middle"
              font-size="8"
              fill="#666"
            >
              {{ getSubLabel(comp) }}
            </text>

            <!-- Ports -->
            <g v-for="port in comp.ports" :key="port.id">
              <circle
                :cx="port.rx * comp.width"
                :cy="port.ry * comp.height"
                r="4"
                :fill="getPortColor(port.type, port.polarity)"
                stroke="#fff"
                stroke-width="1"
              />
              <!-- Polarity indicator -->
              <text
                v-if="port.polarity === 'positive' || port.polarity === 'line'"
                :x="port.rx * comp.width"
                :y="port.ry === 0 ? port.ry * comp.height - 7 : port.ry === 1 ? port.ry * comp.height + 11 : port.ry * comp.height - 7"
                text-anchor="middle"
                font-size="8"
                font-weight="bold"
                :fill="'#D32F2F'"
              >
                {{ port.polarity === 'positive' ? '+' : 'L' }}
              </text>
              <text
                v-if="port.polarity === 'negative' || port.polarity === 'neutral'"
                :x="port.rx * comp.width"
                :y="port.ry === 0 ? port.ry * comp.height - 7 : port.ry === 1 ? port.ry * comp.height + 11 : port.ry * comp.height - 7"
                text-anchor="middle"
                font-size="8"
                font-weight="bold"
                :fill="port.polarity === 'negative' ? '#212121' : '#1565C0'"
              >
                {{ port.polarity === 'negative' ? '−' : 'N' }}
              </text>
            </g>
          </g>
        </svg>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useLayoutStore } from '@/stores/layout'
import type { LayoutWire, LayoutComponent, PortType } from '@/types'
import ComponentSvg from '@/components/steps/layout/ComponentSvg.vue'

const layout = useLayoutStore()

const pad = 40

const bounds = computed(() => {
  if (layout.components.length === 0) return { minX: 0, minY: 0, w: 800, h: 400 }
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  for (const c of layout.components) {
    minX = Math.min(minX, c.x)
    minY = Math.min(minY, c.y)
    maxX = Math.max(maxX, c.x + c.width)
    maxY = Math.max(maxY, c.y + c.height)
  }
  return { minX, minY, w: maxX - minX, h: maxY - minY }
})

const viewBox = computed(() => {
  const b = bounds.value
  return `${b.minX - pad} ${b.minY - pad - 10} ${b.w + pad * 2} ${b.h + pad * 2 + 20}`
})

function getWirePath(wire: LayoutWire): string | null {
  const from = layout.getPortPosition(wire.fromComponentId, wire.fromPortId)
  const to = layout.getPortPosition(wire.toComponentId, wire.toPortId)
  if (!from || !to) return null

  // Manhattan routing
  const midX = Math.round((from.x + to.x) / 2)
  return `M ${from.x} ${from.y} L ${midX} ${from.y} L ${midX} ${to.y} L ${to.x} ${to.y}`
}

function getWireMidpoint(wire: LayoutWire): { x: number; y: number } | null {
  const from = layout.getPortPosition(wire.fromComponentId, wire.fromPortId)
  const to = layout.getPortPosition(wire.toComponentId, wire.toPortId)
  if (!from || !to) return null
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
}

function getSubLabel(comp: LayoutComponent): string {
  const specs = comp.specs
  if (!specs) return ''
  switch (comp.type) {
    case 'solar-panel':
      return specs.count ? `${specs.count}x ${specs.wattage}W` : ''
    case 'inverter':
      return specs.ratedPower || ''
    case 'battery':
      return specs.totalAh || ''
    case 'load':
      return specs.dailyWh || ''
    case 'dc-disconnect':
    case 'ac-disconnect':
      return specs.breakerAmps || ''
    default:
      return ''
  }
}

function getPortColor(type: PortType, polarity?: string): string {
  if (polarity === 'positive') return '#D32F2F'
  if (polarity === 'negative') return '#212121'
  if (polarity === 'line') return '#D32F2F'
  if (polarity === 'neutral') return '#1565C0'
  if (type.startsWith('pv')) return '#00897B'
  if (type.startsWith('batt')) return '#2E7D32'
  if (type.startsWith('ac')) return '#1B5E20'
  return '#26A69A'
}
</script>

<style scoped>
.wire-label-text {
  paint-order: stroke;
  stroke: #fafafa;
  stroke-width: 3px;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
