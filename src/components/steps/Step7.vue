<template>
  <v-card flat class="pa-2 pa-sm-4">
    <v-card-title class="text-subtitle-1 text-sm-h6 mb-4">
      <v-icon icon="mdi-lightning-bolt-circle" color="primary" class="mr-2" />
      Step 7: Breaker Sizing
    </v-card-title>
    <v-card-text>
      <div class="overflow-x-auto">
      <v-table density="comfortable">
        <thead>
          <tr>
            <th>Breaker</th>
            <th class="text-right">Current (A)</th>
            <th class="text-right">x 1.25</th>
            <th class="text-right">Breaker Size (A)</th>
            <th class="text-right">Type</th>
            <th class="text-right">Voltage Rating</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="b in [store.pvBreaker, store.batteryBreaker, store.acBreaker]" :key="b.label">
            <td>{{ b.label }}</td>
            <td class="text-right">{{ b.current.toFixed(1) }}</td>
            <td class="text-right">{{ b.requiredAmps.toFixed(1) }}</td>
            <td class="text-right font-weight-bold text-primary">{{ b.breakerAmps }}A</td>
            <td class="text-right">
              <v-chip :color="b.type === 'DC' ? 'warning' : 'info'" size="small" variant="tonal">{{ b.type }}</v-chip>
            </td>
            <td class="text-right">{{ b.voltageRating }}</td>
          </tr>
        </tbody>
      </v-table>
      </div>

      <v-alert type="info" variant="tonal" density="compact" class="mt-4">
        <strong>Formula:</strong> Breaker = Operating Current x 1.25 safety factor → round up to standard size
      </v-alert>

      <v-alert type="warning" variant="tonal" density="compact" class="mt-2">
        <v-icon icon="mdi-alert" class="mr-1" />
        Use DC-rated breakers for PV and battery circuits. Never use AC breakers for DC applications.
      </v-alert>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { useCalculatorStore } from '@/stores/calculator'

const store = useCalculatorStore()
</script>
