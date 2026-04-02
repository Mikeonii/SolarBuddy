<template>
  <v-card flat class="pa-0">
    <v-card-title class="text-subtitle-1 text-sm-h6 px-2 px-sm-4 pt-2 pt-sm-4 pb-0">
      <v-icon icon="mdi-floor-plan" color="primary" class="mr-2" />
      Step 8: Visual Layout Designer
    </v-card-title>

    <v-card-text class="pa-2 pa-sm-4 pt-2">
      <v-alert type="info" variant="tonal" density="compact" class="mb-3">
        Drag components from the toolbox onto the canvas. Click ports (colored dots) to draw wires between components.
      </v-alert>

      <!-- Normal inline designer (hidden when fullscreen) -->
      <div v-if="isFullscreen" class="layout-designer-placeholder text-center pa-8 rounded border">
        <v-icon icon="mdi-fullscreen" size="48" color="grey-lighten-1" />
        <div class="text-body-2 text-medium-emphasis mt-2">Layout Designer is in fullscreen mode</div>
        <v-btn size="small" variant="tonal" class="mt-2" @click="toggleFullscreen">Exit Fullscreen</v-btn>
      </div>

      <Teleport to="body" :disabled="!isFullscreen">
      <div
        ref="designerEl"
        class="layout-designer"
        :class="{ 'is-wiring': !!layout.wiringFrom, 'layout-fullscreen': isFullscreen }"
      >
        <!-- Toolbar -->
        <div class="layout-toolbar d-flex align-center ga-1 pa-2 flex-wrap">
          <v-btn
            size="small"
            variant="tonal"
            color="primary"
            prepend-icon="mdi-auto-fix"
            @click="layout.autoPopulate('horizontal')"
          >
            Auto Horizontal
          </v-btn>
          <v-btn
            size="small"
            variant="tonal"
            color="primary"
            prepend-icon="mdi-auto-fix"
            @click="layout.autoPopulate('vertical')"
          >
            Auto Vertical
          </v-btn>
          <v-btn
            size="small"
            variant="tonal"
            color="error"
            prepend-icon="mdi-delete-sweep"
            @click="handleClearAll"
          >
            Clear
          </v-btn>
          <v-divider vertical class="mx-1" />
          <v-btn size="small" variant="text" icon="mdi-minus" @click="layout.setZoom(layout.zoom - 0.1)" />
          <span class="text-caption mx-1">{{ Math.round(layout.zoom * 100) }}%</span>
          <v-btn size="small" variant="text" icon="mdi-plus" @click="layout.setZoom(layout.zoom + 0.1)" />
          <v-btn size="small" variant="text" icon="mdi-fit-to-screen" @click="layout.resetView()" />
          <v-btn
            size="small"
            variant="text"
            :icon="showGrid ? 'mdi-grid' : 'mdi-grid-off'"
            :color="showGrid ? 'primary' : 'default'"
            @click="showGrid = !showGrid"
            :title="showGrid ? 'Hide Grid' : 'Show Grid'"
          />
          <v-divider vertical class="mx-1" />
          <v-btn
            size="small"
            variant="tonal"
            :color="isFullscreen ? 'warning' : 'default'"
            :prepend-icon="isFullscreen ? 'mdi-fullscreen-exit' : 'mdi-fullscreen'"
            @click="toggleFullscreen"
          >
            {{ isFullscreen ? 'Exit' : 'Fullscreen' }}
          </v-btn>
          <v-spacer />
          <v-chip v-if="layout.wiringFrom" color="warning" size="small" closable @click:close="layout.cancelWiring()">
            Drawing wire... click a port or ESC to cancel
          </v-chip>
          <template v-if="layout.selectedComponent">
            <v-chip color="primary" size="small" variant="tonal">
              {{ layout.selectedComponent.label }}
            </v-chip>
            <v-btn
              size="small"
              variant="tonal"
              color="primary"
              icon="mdi-rotate-left"
              title="Rotate counter-clockwise (Shift+R)"
              @click="layout.rotateComponent(layout.selectedComponentId!, false)"
            />
            <v-btn
              size="small"
              variant="tonal"
              color="primary"
              icon="mdi-rotate-right"
              title="Rotate clockwise (R)"
              @click="layout.rotateComponent(layout.selectedComponentId!, true)"
            />
          </template>
        </div>

        <div class="layout-body d-flex">
          <!-- Toolbox Sidebar -->
          <div class="layout-toolbox" :class="{ 'toolbox-collapsed': toolboxCollapsed }">
            <div class="d-flex align-center pa-2">
              <span v-if="!toolboxCollapsed" class="text-caption font-weight-bold text-uppercase">Components</span>
              <v-spacer />
              <v-btn
                size="x-small"
                variant="text"
                :icon="toolboxCollapsed ? 'mdi-chevron-right' : 'mdi-chevron-left'"
                @click="toolboxCollapsed = !toolboxCollapsed"
              />
            </div>

            <template v-if="!toolboxCollapsed">
              <div v-for="(items, cat) in layout.categories" :key="cat" class="mb-2">
                <div class="text-caption text-medium-emphasis px-2 mb-1 text-uppercase">{{ cat }}</div>
                <div
                  v-for="tpl in items"
                  :key="tpl.type"
                  class="toolbox-item pa-2 mx-1 mb-1 rounded d-flex align-center"
                  draggable="true"
                  @dragstart="onDragStart($event, tpl.type)"
                >
                  <v-icon :icon="tpl.icon" :color="tpl.color" size="18" class="mr-2" />
                  <span class="text-caption">{{ tpl.label }}</span>
                </div>
              </div>
            </template>
          </div>

          <!-- Canvas -->
          <div
            ref="canvasContainer"
            class="layout-canvas-container"
            @drop.prevent="onDrop"
            @dragover.prevent="onDragOver"
            @pointerdown="onCanvasPointerDown"
            @pointermove="onCanvasPointerMove"
            @pointerup="onCanvasPointerUp"
            @wheel.prevent="onWheel"
            @keydown.escape="handleEscape"
            @keydown.delete="handleDelete"
            tabindex="0"
          >
            <svg
              ref="canvasSvg"
              class="layout-canvas"
              :viewBox="viewBox"
              xmlns="http://www.w3.org/2000/svg"
            >
              <!-- Grid Pattern -->
              <defs>
                <pattern id="grid-pattern" :width="layout.gridSize" :height="layout.gridSize" patternUnits="userSpaceOnUse">
                  <circle :cx="layout.gridSize / 2" :cy="layout.gridSize / 2" r="1" fill="#bbb" />
                </pattern>
                <!-- Arrow markers -->
                <marker id="layout-arrow-dc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#26A69A" />
                </marker>
                <marker id="layout-arrow-ac" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#1B5E20" />
                </marker>
                <marker id="layout-arrow-pv" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#00897B" />
                </marker>
                <marker id="layout-arrow-battery" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="#2E7D32" />
                </marker>
              </defs>

              <!-- Background grid -->
              <rect x="-5000" y="-5000" width="10000" height="10000" :fill="showGrid ? 'url(#grid-pattern)' : '#fafafa'" />

              <!-- Wires -->
              <g v-for="wire in layout.wires" :key="wire.id">
                <path
                  v-if="getWirePath(wire)"
                  :d="getWirePath(wire)"
                  :stroke="layout.getWireColor(wire.wireType)"
                  stroke-width="2.5"
                  fill="none"
                  :stroke-dasharray="wire.wireType === 'ac' ? 'none' : '8,4'"
                  :marker-end="`url(#layout-arrow-${wire.wireType})`"
                  class="layout-wire"
                  :class="{ 'wire-selected': wire.id === layout.selectedWireId }"
                  @pointerdown.stop="layout.selectWire(wire.id)"
                />
                <!-- Invisible wider hit area for wire selection -->
                <path
                  v-if="getWirePath(wire)"
                  :d="getWirePath(wire)"
                  stroke="transparent"
                  stroke-width="12"
                  fill="none"
                  @pointerdown.stop="layout.selectWire(wire.id)"
                  style="cursor: pointer;"
                />
                <!-- Wire label (wire size) -->
                <text
                  v-if="wire.label && getWireMidpoint(wire)"
                  :x="getWireMidpoint(wire)!.x"
                  :y="getWireMidpoint(wire)!.y - 6"
                  text-anchor="middle"
                  font-size="8"
                  font-weight="bold"
                  :fill="layout.getWireColor(wire.wireType)"
                  pointer-events="none"
                  class="wire-label"
                >
                  {{ wire.label }}
                </text>
              </g>

              <!-- Live wiring preview -->
              <line
                v-if="layout.wiringFrom && wiringPreviewPos"
                :x1="getWiringFromPos()?.x ?? 0"
                :y1="getWiringFromPos()?.y ?? 0"
                :x2="wiringPreviewPos.x"
                :y2="wiringPreviewPos.y"
                stroke="#999"
                stroke-width="2"
                stroke-dasharray="6,4"
                pointer-events="none"
              />

              <!-- Components -->
              <g
                v-for="comp in layout.components"
                :key="comp.id"
                class="layout-component"
                :class="{
                  'comp-selected': comp.id === layout.selectedComponentId,
                  'comp-dragging': comp.id === draggingCompId,
                }"
                :transform="`translate(${comp.x}, ${comp.y}) rotate(${comp.rotation || 0}, ${comp.width / 2}, ${comp.height / 2})`"
                @pointerdown.stop="onComponentPointerDown($event, comp.id)"
              >
                <!-- Component body (SVG illustration) -->
                <ComponentSvg
                  :type="comp.type"
                  :width="comp.width"
                  :height="comp.height"
                  :color="comp.color"
                />

                <!-- Selection highlight -->
                <rect
                  v-if="comp.id === layout.selectedComponentId"
                  :x="-3"
                  :y="-3"
                  :width="comp.width + 6"
                  :height="comp.height + 6"
                  rx="10"
                  fill="none"
                  :stroke="comp.color"
                  stroke-width="1.5"
                  stroke-dasharray="5,3"
                  opacity="0.5"
                />

                <!-- Component label -->
                <text
                  :x="comp.width / 2"
                  :y="comp.height / 2 - 4"
                  text-anchor="middle"
                  :font-size="11"
                  font-weight="bold"
                  :fill="comp.color"
                >
                  {{ comp.label }}
                </text>

                <!-- Sub-label: first spec value -->
                <text
                  v-if="getSubLabel(comp)"
                  :x="comp.width / 2"
                  :y="comp.height / 2 + 11"
                  text-anchor="middle"
                  font-size="9"
                  fill="#666"
                >
                  {{ getSubLabel(comp) }}
                </text>

                <!-- Ports -->
                <g
                  v-for="port in comp.ports"
                  :key="port.id"
                  class="layout-port"
                  :class="{
                    'port-compatible': isPortCompatible(comp.id, port.id),
                    'port-incompatible': layout.wiringFrom && !isPortCompatible(comp.id, port.id) && !(layout.wiringFrom.componentId === comp.id && layout.wiringFrom.portId === port.id),
                  }"
                  @pointerdown.stop="onPortClick(comp.id, port.id)"
                >
                  <!-- Port hit area -->
                  <circle
                    :cx="port.rx * comp.width"
                    :cy="port.ry * comp.height"
                    r="10"
                    fill="transparent"
                    style="cursor: crosshair;"
                  />
                  <!-- Port circle -->
                  <circle
                    :cx="port.rx * comp.width"
                    :cy="port.ry * comp.height"
                    :r="layout.wiringFrom ? 6 : 5"
                    :fill="getPortColor(port.type, port.polarity)"
                    :stroke="isPortCompatible(comp.id, port.id) ? '#4CAF50' : '#fff'"
                    :stroke-width="isPortCompatible(comp.id, port.id) ? 2.5 : 1.5"
                    class="port-circle"
                  />
                  <!-- Port polarity indicator (+/-) -->
                  <text
                    v-if="port.polarity === 'positive' || port.polarity === 'line'"
                    :x="port.ry === 0 ? port.rx * comp.width : port.ry === 1 ? port.rx * comp.width : port.rx * comp.width"
                    :y="port.ry === 0 ? port.ry * comp.height - 8 : port.ry === 1 ? port.ry * comp.height + 12 : port.ry * comp.height - 8"
                    text-anchor="middle"
                    font-size="9"
                    font-weight="bold"
                    :fill="port.polarity === 'positive' ? '#D32F2F' : '#D32F2F'"
                  >
                    {{ port.polarity === 'positive' ? '+' : 'L' }}
                  </text>
                  <text
                    v-if="port.polarity === 'negative' || port.polarity === 'neutral'"
                    :x="port.ry === 0 ? port.rx * comp.width : port.ry === 1 ? port.rx * comp.width : port.rx * comp.width"
                    :y="port.ry === 0 ? port.ry * comp.height - 8 : port.ry === 1 ? port.ry * comp.height + 12 : port.ry * comp.height - 8"
                    text-anchor="middle"
                    font-size="9"
                    font-weight="bold"
                    :fill="port.polarity === 'negative' ? '#212121' : '#1565C0'"
                  >
                    {{ port.polarity === 'negative' ? '−' : 'N' }}
                  </text>
                  <!-- Port label -->
                  <text
                    :x="portLabelX(port, comp)"
                    :y="portLabelY(port, comp)"
                    :text-anchor="portLabelAnchor(port)"
                    font-size="7"
                    fill="#888"
                  >
                    {{ port.label }}
                  </text>
                </g>
              </g>
            </svg>
          </div>
        </div>

        <!-- Properties Panel -->
        <v-expand-transition>
          <div v-if="layout.selectedComponent" class="layout-properties pa-3">
            <div class="d-flex align-center mb-2">
              <v-icon :icon="layout.selectedComponent.icon" :color="layout.selectedComponent.color" size="20" class="mr-2" />
              <span class="text-subtitle-2 font-weight-bold">{{ layout.selectedComponent.label }}</span>
              <v-spacer />
              <v-btn
                size="x-small"
                variant="text"
                color="primary"
                icon="mdi-rotate-left"
                title="Rotate counter-clockwise (Shift+R)"
                @click="layout.rotateComponent(layout.selectedComponentId!, false)"
              />
              <v-btn
                size="x-small"
                variant="text"
                color="primary"
                icon="mdi-rotate-right"
                title="Rotate clockwise (R)"
                @click="layout.rotateComponent(layout.selectedComponentId!, true)"
              />
              <v-btn
                size="x-small"
                variant="text"
                color="error"
                icon="mdi-delete"
                @click="layout.removeComponent(layout.selectedComponentId!)"
              />
              <v-btn
                size="x-small"
                variant="text"
                icon="mdi-close"
                @click="layout.selectComponent(null)"
              />
            </div>

            <v-chip :color="layout.selectedComponent.color" size="x-small" variant="tonal" class="mb-2">
              {{ layout.selectedComponent.type }}
            </v-chip>

            <div class="text-caption text-medium-emphasis mb-1">Position: ({{ layout.selectedComponent.x }}, {{ layout.selectedComponent.y }}) | Rotation: {{ layout.selectedComponent.rotation || 0 }}°</div>

            <template v-if="Object.keys(layout.selectedComponent.specs).length > 0">
              <v-divider class="my-2" />
              <div class="text-caption font-weight-bold mb-1">Specifications</div>
              <div
                v-for="(val, key) in layout.selectedComponent.specs"
                :key="String(key)"
                class="d-flex justify-space-between text-caption"
              >
                <span class="text-medium-emphasis">{{ formatSpecKey(String(key)) }}</span>
                <span class="font-weight-medium">{{ val }}</span>
              </div>
            </template>

            <template v-if="connectedWires.length > 0">
              <v-divider class="my-2" />
              <div class="text-caption font-weight-bold mb-1">Connections ({{ connectedWires.length }})</div>
              <div v-for="cw in connectedWires" :key="cw.id" class="d-flex align-center text-caption mb-1">
                <div
                  class="wire-color-dot mr-2"
                  :style="{ backgroundColor: layout.getWireColor(cw.wireType) }"
                />
                <span>{{ getConnectionLabel(cw) }}</span>
              </div>
            </template>
          </div>
        </v-expand-transition>

        <!-- Wire selected footer -->
        <v-expand-transition>
          <div v-if="layout.selectedWireId && !layout.selectedComponent" class="layout-properties pa-3">
            <div class="d-flex align-center">
              <v-icon icon="mdi-vector-line" size="18" class="mr-2" />
              <span class="text-subtitle-2">Wire Connection</span>
              <v-spacer />
              <v-btn
                size="x-small"
                variant="text"
                color="error"
                icon="mdi-delete"
                @click="layout.removeWire(layout.selectedWireId!)"
              />
            </div>
          </div>
        </v-expand-transition>
      </div>
      </Teleport>
    </v-card-text>

    <!-- Clear confirmation dialog -->
    <v-dialog v-model="showClearDialog" max-width="360" persistent>
      <v-card>
        <v-card-title class="text-subtitle-1">Clear All Components?</v-card-title>
        <v-card-text>This will remove all placed components and wires from the canvas. This cannot be undone.</v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="showClearDialog = false">Cancel</v-btn>
          <v-btn color="error" variant="elevated" @click="confirmClear">Clear All</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-card>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useLayoutStore } from '@/stores/layout'
import type { LayoutWire, LayoutComponent, PortType } from '@/types'
import ComponentSvg from './layout/ComponentSvg.vue'

const layout = useLayoutStore()

const canvasContainer = ref<HTMLDivElement | null>(null)
const canvasSvg = ref<SVGSVGElement | null>(null)
const designerEl = ref<HTMLDivElement | null>(null)
const toolboxCollapsed = ref(false)
const showClearDialog = ref(false)
const isFullscreen = ref(false)
const showGrid = ref(true)

function toggleFullscreen() {
  isFullscreen.value = !isFullscreen.value
  // Lock/unlock body scroll
  document.body.style.overflow = isFullscreen.value ? 'hidden' : ''
}

// ─── Drag from toolbox ────────────────────────────────────────

let dragType = ''

function onDragStart(e: DragEvent, type: string) {
  dragType = type
  if (e.dataTransfer) {
    e.dataTransfer.effectAllowed = 'copy'
    e.dataTransfer.setData('text/plain', type)
  }
}

function onDragOver(e: DragEvent) {
  if (e.dataTransfer) {
    e.dataTransfer.dropEffect = 'copy'
  }
}

function onDrop(e: DragEvent) {
  const type = e.dataTransfer?.getData('text/plain') || dragType
  if (!type || !canvasContainer.value) return

  const pos = screenToCanvas(e.clientX, e.clientY)
  // Center the component on the drop point
  const tpl = layout.templates.find((t: any) => t.type === type)
  if (tpl) {
    layout.addComponent(type as any, pos.x - tpl.width / 2, pos.y - tpl.height / 2, showGrid.value)
  }
}

// ─── Canvas panning ───────────────────────────────────────────

let isPanning = false
let panStartX = 0
let panStartY = 0

function onCanvasPointerDown(e: PointerEvent) {
  // Only start pan on middle mouse or if clicking empty space
  const target = e.target as Element
  const bgFill = target.getAttribute('fill')
  const isCanvas = target === canvasSvg.value || (target.tagName === 'rect' && (bgFill === 'url(#grid-pattern)' || bgFill === '#fafafa'))

  if (e.button === 1 || (e.button === 0 && isCanvas)) {
    if (isCanvas && e.button === 0) {
      layout.selectComponent(null)
      layout.selectWire(null)

      if (layout.wiringFrom) {
        layout.cancelWiring()
        return
      }
    }

    isPanning = true
    panStartX = e.clientX
    panStartY = e.clientY
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }
}

function onCanvasPointerMove(e: PointerEvent) {
  // Update wiring preview
  if (layout.wiringFrom) {
    wiringPreviewPos.value = screenToCanvas(e.clientX, e.clientY)
  }

  if (isPanning) {
    const dx = (e.clientX - panStartX) / layout.zoom
    const dy = (e.clientY - panStartY) / layout.zoom
    layout.pan(dx, dy)
    panStartX = e.clientX
    panStartY = e.clientY
    return
  }

  // Component dragging
  if (draggingCompId.value && canvasContainer.value) {
    const pos = screenToCanvas(e.clientX, e.clientY)
    layout.moveComponent(
      draggingCompId.value,
      pos.x - dragOffset.x,
      pos.y - dragOffset.y,
      showGrid.value
    )
  }
}

function onCanvasPointerUp(e: PointerEvent) {
  isPanning = false
  draggingCompId.value = null
  ;(e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId)
}

// ─── Component dragging ───────────────────────────────────────

const draggingCompId = ref<string | null>(null)
const dragOffset = { x: 0, y: 0 }

function onComponentPointerDown(e: PointerEvent, compId: string) {
  if (layout.wiringFrom) return // Don't drag while wiring

  layout.selectComponent(compId)

  const comp = layout.components.find((c) => c.id === compId)
  if (!comp) return

  const pos = screenToCanvas(e.clientX, e.clientY)
  dragOffset.x = pos.x - comp.x
  dragOffset.y = pos.y - comp.y
  draggingCompId.value = compId
}

// ─── Wiring ───────────────────────────────────────────────────

const wiringPreviewPos = ref<{ x: number; y: number } | null>(null)

function onPortClick(componentId: string, portId: string) {
  if (!layout.wiringFrom) {
    layout.startWiring(componentId, portId)
  } else {
    layout.completeWiring(componentId, portId)
    wiringPreviewPos.value = null
  }
}

function portLabelX(port: any, comp: any): number {
  if (port.ry === 0 || port.ry === 1) return port.rx * comp.width // top/bottom: centered on port
  return port.rx === 0 ? port.rx * comp.width - 8 : port.rx * comp.width + 8 // left/right
}

function portLabelY(port: any, comp: any): number {
  if (port.ry === 0) return port.ry * comp.height - 16 // top: above port
  if (port.ry === 1) return port.ry * comp.height + 20 // bottom: below port
  return port.ry * comp.height + 3 // left/right: vertically centered
}

function portLabelAnchor(port: any): string {
  if (port.ry === 0 || port.ry === 1) return 'middle' // top/bottom: centered
  return port.rx === 0 ? 'end' : 'start' // left/right
}

function getWireMidpoint(wire: LayoutWire): { x: number; y: number } | null {
  const from = layout.getPortPosition(wire.fromComponentId, wire.fromPortId)
  const to = layout.getPortPosition(wire.toComponentId, wire.toPortId)
  if (!from || !to) return null
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
}

function getWiringFromPos() {
  if (!layout.wiringFrom) return null
  return layout.getPortPosition(layout.wiringFrom.componentId, layout.wiringFrom.portId)
}

function isPortCompatible(compId: string, portId: string): boolean {
  if (!layout.wiringFrom) return false
  if (layout.wiringFrom.componentId === compId && layout.wiringFrom.portId === portId) return false
  return layout.canConnect(layout.wiringFrom.componentId, layout.wiringFrom.portId, compId, portId)
}

// ─── Coordinate transform ────────────────────────────────────

function screenToCanvas(clientX: number, clientY: number): { x: number; y: number } {
  if (!canvasContainer.value) return { x: 0, y: 0 }
  const rect = canvasContainer.value.getBoundingClientRect()
  const containerX = clientX - rect.left
  const containerY = clientY - rect.top
  return {
    x: containerX / layout.zoom - layout.canvasOffset.x,
    y: containerY / layout.zoom - layout.canvasOffset.y,
  }
}

// ─── Zoom ─────────────────────────────────────────────────────

function onWheel(e: WheelEvent) {
  const delta = e.deltaY > 0 ? -0.05 : 0.05
  layout.setZoom(layout.zoom + delta)
}

// ─── Wire path ────────────────────────────────────────────────

function snapVal(v: number): number {
  return Math.round(v / layout.gridSize) * layout.gridSize
}

function getWirePath(wire: LayoutWire): string | null {
  const from = layout.getPortPosition(wire.fromComponentId, wire.fromPortId)
  const to = layout.getPortPosition(wire.toComponentId, wire.toPortId)
  if (!from || !to) return null

  if (showGrid.value) {
    // Manhattan / orthogonal routing snapped to grid
    const fx = snapVal(from.x)
    const fy = snapVal(from.y)
    const tx = snapVal(to.x)
    const ty = snapVal(to.y)

    // Horizontal-first then vertical routing with a midpoint
    const midX = snapVal((fx + tx) / 2)

    return `M ${fx} ${fy} L ${midX} ${fy} L ${midX} ${ty} L ${tx} ${ty}`
  }

  // Bezier curves when grid is off
  const dx = Math.abs(to.x - from.x) * 0.5
  const cp1x = from.x + dx
  const cp2x = to.x - dx

  return `M ${from.x} ${from.y} C ${cp1x} ${from.y}, ${cp2x} ${to.y}, ${to.x} ${to.y}`
}

// ─── Viewbox ──────────────────────────────────────────────────

const viewBox = computed(() => {
  if (!canvasContainer.value) return '0 0 1200 600'
  const w = canvasContainer.value.clientWidth / layout.zoom
  const h = canvasContainer.value.clientHeight / layout.zoom
  const ox = -layout.canvasOffset.x
  const oy = -layout.canvasOffset.y
  return `${ox} ${oy} ${w} ${h}`
})

// ─── Helpers ──────────────────────────────────────────────────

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
  // Polarity-based coloring takes priority
  if (polarity === 'positive') return '#D32F2F'  // Red for positive (+)
  if (polarity === 'negative') return '#212121'   // Black for negative (-)
  if (polarity === 'line') return '#D32F2F'       // Red for Line
  if (polarity === 'neutral') return '#1565C0'    // Blue for Neutral
  // Fallback to type-based
  if (type.startsWith('pv')) return '#00897B'
  if (type.startsWith('batt')) return '#2E7D32'
  if (type.startsWith('ac')) return '#1B5E20'
  return '#26A69A'
}

function formatSpecKey(key: string): string {
  return key.replace(/([A-Z])/g, ' $1').replace(/^./, (s) => s.toUpperCase())
}

const connectedWires = computed(() => {
  if (!layout.selectedComponentId) return []
  return layout.wires.filter(
    (w) => w.fromComponentId === layout.selectedComponentId || w.toComponentId === layout.selectedComponentId
  )
})

function getConnectionLabel(wire: LayoutWire): string {
  const otherId = wire.fromComponentId === layout.selectedComponentId ? wire.toComponentId : wire.fromComponentId
  const other = layout.components.find((c) => c.id === otherId)
  return other ? `→ ${other.label}` : '→ ?'
}

// ─── Keyboard ─────────────────────────────────────────────────

function handleEscape() {
  if (layout.wiringFrom) {
    layout.cancelWiring()
    wiringPreviewPos.value = null
  } else if (isFullscreen.value) {
    toggleFullscreen()
  } else {
    layout.selectComponent(null)
    layout.selectWire(null)
  }
}

function handleDelete() {
  if (layout.selectedComponentId) {
    layout.removeComponent(layout.selectedComponentId)
  } else if (layout.selectedWireId) {
    layout.removeWire(layout.selectedWireId)
  }
}

function handleClearAll() {
  if (layout.components.length === 0) return
  showClearDialog.value = true
}

function confirmClear() {
  layout.clearAll()
  showClearDialog.value = false
}

// ─── Lifecycle ────────────────────────────────────────────────

function handleRotate(e: KeyboardEvent) {
  if (layout.selectedComponentId) {
    layout.rotateComponent(layout.selectedComponentId, !e.shiftKey)
  }
}

function handleGlobalKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') handleEscape()
  if (e.key === 'r' || e.key === 'R') {
    // Don't rotate if typing in an input field
    const tag = (e.target as HTMLElement)?.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
    handleRotate(e)
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleGlobalKeydown)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleGlobalKeydown)
  document.body.style.overflow = ''
})
</script>

<style>
/* Unscoped — needed because Teleport moves the element outside the component DOM */
.layout-fullscreen {
  position: fixed !important;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 9999;
  border-radius: 0 !important;
  border: none !important;
  background: #fafafa;
}

.layout-fullscreen .layout-body {
  height: calc(100vh - 44px) !important;
}

.layout-fullscreen .layout-toolbar {
  background: #fff;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  min-height: 44px;
}

.layout-fullscreen .layout-toolbox {
  width: 200px;
  min-width: 200px;
  background: #fff;
  border-right: 1px solid rgba(0, 0, 0, 0.08);
  overflow-y: auto;
}

.layout-fullscreen .layout-toolbox.toolbox-collapsed {
  width: 40px;
  min-width: 40px;
}

.layout-fullscreen .layout-canvas-container {
  flex: 1;
  overflow: hidden;
  cursor: grab;
  outline: none;
  position: relative;
}

.layout-fullscreen .layout-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.layout-fullscreen .layout-component {
  cursor: move;
  user-select: none;
}

.layout-fullscreen .layout-port {
  cursor: crosshair;
}

.layout-fullscreen .layout-wire {
  cursor: pointer;
}

.layout-fullscreen .wire-selected {
  stroke-width: 4;
  filter: drop-shadow(0 0 3px rgba(0, 0, 0, 0.3));
}

.layout-fullscreen .layout-properties {
  background: #fff;
  border-top: 1px solid rgba(0, 0, 0, 0.08);
  max-height: 300px;
  overflow-y: auto;
}

.layout-fullscreen .toolbox-item {
  cursor: grab;
  border: 1px solid transparent;
  user-select: none;
}

.layout-fullscreen .toolbox-item:hover {
  background: rgba(255, 111, 0, 0.06);
  border-color: rgba(255, 111, 0, 0.2);
}

.layout-designer-placeholder {
  border: 2px dashed rgba(0, 0, 0, 0.12) !important;
  min-height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}
</style>

<style scoped>
.layout-designer:not(.layout-fullscreen) {
  border: 1px solid rgba(0, 0, 0, 0.12);
  border-radius: 8px;
  overflow: hidden;
  background: #fafafa;
}

.layout-toolbar {
  background: #fff;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  min-height: 44px;
}

.layout-body {
  position: relative;
  height: 520px;
}

.layout-toolbox {
  width: 200px;
  min-width: 200px;
  background: #fff;
  border-right: 1px solid rgba(0, 0, 0, 0.08);
  overflow-y: auto;
  transition: width 0.2s, min-width 0.2s;
}

.layout-toolbox.toolbox-collapsed {
  width: 40px;
  min-width: 40px;
}

.toolbox-item {
  cursor: grab;
  border: 1px solid transparent;
  transition: all 0.15s;
  user-select: none;
}

.toolbox-item:hover {
  background: rgba(255, 111, 0, 0.06);
  border-color: rgba(255, 111, 0, 0.2);
}

.toolbox-item:active {
  cursor: grabbing;
  transform: scale(0.97);
}

.layout-canvas-container {
  flex: 1;
  overflow: hidden;
  cursor: grab;
  outline: none;
  position: relative;
}

.layout-canvas-container:active {
  cursor: grabbing;
}

.is-wiring .layout-canvas-container {
  cursor: crosshair;
}

.layout-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.layout-component {
  cursor: move;
  user-select: none;
}

.layout-component:hover rect:first-child {
  filter: brightness(0.95);
}

.layout-port {
  cursor: crosshair;
}

.port-circle {
  transition: r 0.15s, stroke-width 0.15s;
}

.layout-port:hover .port-circle {
  r: 7;
  stroke-width: 2;
}

.port-compatible .port-circle {
  r: 7;
  stroke: #4CAF50;
  stroke-width: 2.5;
  animation: port-pulse 0.8s infinite alternate;
}

.port-incompatible .port-circle {
  opacity: 0.3;
}

@keyframes port-pulse {
  from { r: 6; }
  to { r: 8; }
}

.layout-wire {
  cursor: pointer;
  transition: stroke-width 0.15s;
}

.layout-wire:hover {
  stroke-width: 4;
}

.wire-selected {
  stroke-width: 4;
  filter: drop-shadow(0 0 3px rgba(0, 0, 0, 0.3));
}

.layout-properties {
  background: #fff;
  border-top: 1px solid rgba(0, 0, 0, 0.08);
  max-height: 300px;
  overflow-y: auto;
}

.wire-label {
  paint-order: stroke;
  stroke: #fafafa;
  stroke-width: 3px;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.wire-color-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* Responsive */
@media (max-width: 600px) {
  .layout-body {
    height: 400px;
    flex-direction: column;
  }

  .layout-toolbox {
    width: 100% !important;
    min-width: 100% !important;
    height: auto;
    max-height: 120px;
    border-right: none;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  }

  .layout-toolbox.toolbox-collapsed {
    max-height: 36px;
  }
}
</style>
