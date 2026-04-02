<template>
  <v-card flat class="pa-2 pa-sm-4">
    <v-card-title class="text-subtitle-1 text-sm-h6 mb-4">
      <v-icon icon="mdi-cable-data" color="primary" class="mr-2" />
      Step 6: Wire Sizing (VDI Method)
    </v-card-title>
    <v-card-text>
      <v-row>
        <v-col cols="6" sm="3">
          <v-text-field
            v-model.number="store.pvDistanceM"
            label="PV to Inverter"
            suffix="m"
            type="number"
            variant="outlined"
            density="comfortable"
            autocomplete="off"
            :min="1"
          />
        </v-col>
        <v-col cols="6" sm="3">
          <v-text-field
            v-model.number="store.batteryDistanceM"
            label="Battery to Inverter"
            suffix="m"
            type="number"
            variant="outlined"
            density="comfortable"
            autocomplete="off"
            :min="1"
          />
        </v-col>
        <v-col cols="6" sm="3">
          <v-text-field
            v-model.number="store.acDistanceM"
            label="Inverter to Load"
            suffix="m"
            type="number"
            variant="outlined"
            density="comfortable"
            autocomplete="off"
            :min="1"
          />
        </v-col>
        <v-col cols="6" sm="3">
          <v-text-field
            v-model.number="store.voltageDropPct"
            label="Voltage Drop"
            suffix="%"
            type="number"
            variant="outlined"
            density="comfortable"
            autocomplete="off"
            :min="1"
            :max="5"
          />
        </v-col>
      </v-row>

      <div class="overflow-x-auto">
      <v-table density="comfortable" class="mt-4">
        <thead>
          <tr>
            <th>Section</th>
            <th class="text-right">Current (A)</th>
            <th class="text-right">Voltage (V)</th>
            <th class="text-right">Distance (m)</th>
            <th class="text-right">VDI</th>
            <th class="text-right">Wire (AWG)</th>
            <th class="text-right">Wire (mm²)</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="section in [store.pvWire, store.batteryWire, store.acWire]" :key="section.label">
            <td>{{ section.label }}</td>
            <td class="text-right">{{ section.current.toFixed(1) }}</td>
            <td class="text-right">{{ section.voltage.toFixed(1) }}</td>
            <td class="text-right">{{ section.distanceM }}</td>
            <td class="text-right">{{ section.vdi.toFixed(1) }}</td>
            <td class="text-right font-weight-bold">{{ section.awg }}</td>
            <td class="text-right">{{ section.mmSq }}</td>
          </tr>
        </tbody>
      </v-table>
      </div>

      <v-alert type="info" variant="tonal" density="compact" class="mt-4">
        <strong>VDI Formula:</strong> VDI = (Current x Distance_ft) / (% Voltage Drop x Voltage) → lookup AWG from table
      </v-alert>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { useCalculatorStore } from '@/stores/calculator'

const store = useCalculatorStore()
</script>
