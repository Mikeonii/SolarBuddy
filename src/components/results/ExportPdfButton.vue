<template>
  <v-btn
    color="primary"
    variant="elevated"
    size="large"
    prepend-icon="mdi-file-pdf-box"
    :loading="exporting"
    @click="handleExport"
  >
    Export PDF
  </v-btn>
</template>

<script setup lang="ts">
import { useDiagramExport } from '@/composables/useDiagramExport'

const { exporting, exportPdf } = useDiagramExport()

function handleExport() {
  exportPdf([
    { id: 'results-summary', title: 'System Design Summary' },
    { id: 'connection-diagram', title: 'Connection Diagram' },
  ])
}
</script>
