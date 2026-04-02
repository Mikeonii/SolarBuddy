<template>
  <v-card flat class="pa-2 pa-sm-4">
    <v-card-title class="text-subtitle-1 text-sm-h6 mb-4">
      <v-icon icon="mdi-lightning-bolt" color="primary" class="mr-2" />
      Step 1: Load Analysis
    </v-card-title>
    <v-card-text>
      <!-- Input Mode Toggle -->
      <v-btn-toggle
        v-model="store.inputMode"
        mandatory
        color="primary"
        density="comfortable"
        class="mb-4"
        rounded="lg"
      >
        <v-btn value="direct" prepend-icon="mdi-pencil-outline" size="small">
          Direct Input
        </v-btn>
        <v-btn value="device" prepend-icon="mdi-devices" size="small">
          Device-Based
        </v-btn>
      </v-btn-toggle>

      <!-- Mode A: Direct Input -->
      <v-row v-if="store.inputMode === 'direct'">
        <v-col cols="12" md="6">
          <v-text-field
            v-model.number="store.directMonthlyKwh"
            label="Monthly Consumption"
            suffix="kWh"
            type="number"
            variant="outlined"
            density="comfortable"
            autocomplete="off"
            :min="0"
            hint="Check your electric bill for this value"
            persistent-hint
          />
        </v-col>
        <v-col cols="12" md="6">
          <v-text-field
            v-model.number="store.sunPeakHours"
            label="Sun Peak Hours"
            suffix="hours/day"
            type="number"
            variant="outlined"
            density="comfortable"
            autocomplete="off"
            :min="1"
            :max="8"
            hint="Philippines average: 4-5 hours"
            persistent-hint
          />
        </v-col>
      </v-row>

      <!-- Mode B: Device-Based Input -->
      <div v-else>
        <v-row>
          <v-col cols="12" md="6">
            <v-text-field
              v-model.number="store.sunPeakHours"
              label="Sun Peak Hours"
              suffix="hours/day"
              type="number"
              variant="outlined"
              density="comfortable"
              autocomplete="off"
              :min="1"
              :max="8"
              hint="Philippines average: 4-5 hours"
              persistent-hint
            />
          </v-col>
        </v-row>

        <!-- Device List -->
        <v-card variant="outlined" class="mt-2 mb-4">
          <v-card-title class="text-subtitle-2 d-flex align-center py-2 px-4">
            <v-icon icon="mdi-format-list-bulleted" size="small" class="mr-2" />
            Appliances / Devices
            <v-spacer />
            <v-btn
              color="primary"
              size="small"
              variant="tonal"
              prepend-icon="mdi-plus"
              @click="store.addDevice()"
            >
              Add Device
            </v-btn>
          </v-card-title>

          <v-divider />

          <!-- Empty state -->
          <v-card-text v-if="store.devices.length === 0" class="text-center text-medium-emphasis py-8">
            <v-icon icon="mdi-power-plug-off-outline" size="48" class="mb-2" />
            <div class="text-body-2">No devices added yet.</div>
            <div class="text-caption">Click "Add Device" to start listing your appliances.</div>
          </v-card-text>

          <!-- Device rows -->
          <v-card-text v-else class="pa-2 pa-sm-4">
            <v-row
              v-for="(device, index) in store.devices"
              :key="device.id"
              align="center"
              dense
              class="mb-2"
            >
              <v-col cols="12" sm="3">
                <v-combobox
                  v-model="device.name"
                  :items="commonDevices"
                  label="Device Name"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  @update:model-value="onDeviceSelected(device, $event)"
                />
              </v-col>
              <v-col cols="4" sm="2">
                <v-text-field
                  v-model.number="device.wattage"
                  label="Watts"
                  suffix="W"
                  type="number"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  :min="0"
                />
              </v-col>
              <v-col cols="4" sm="2">
                <v-text-field
                  v-model.number="device.hoursPerDay"
                  label="Hours/Day"
                  suffix="hrs"
                  type="number"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  :min="0"
                  :max="24"
                />
              </v-col>
              <v-col cols="3" sm="2">
                <v-text-field
                  v-model.number="device.quantity"
                  label="Qty"
                  type="number"
                  variant="outlined"
                  density="compact"
                  hide-details="auto"
                  :min="1"
                />
              </v-col>
              <v-col cols="12" sm="2" class="d-flex align-center">
                <span class="text-body-2 text-medium-emphasis mr-2">
                  {{ ((device.wattage * device.hoursPerDay * device.quantity * 30) / 1000).toFixed(1) }} kWh/mo
                </span>
                <v-btn
                  icon="mdi-delete-outline"
                  size="x-small"
                  color="error"
                  variant="text"
                  @click="store.removeDevice(device.id)"
                />
              </v-col>
            </v-row>

            <!-- Quick-add buttons -->
            <v-divider class="my-3" />
            <div class="d-flex flex-wrap ga-2">
              <v-chip
                v-for="preset in quickPresets"
                :key="preset.name"
                size="small"
                variant="outlined"
                prepend-icon="mdi-plus-circle-outline"
                @click="store.addDevice(preset)"
                class="cursor-pointer"
              >
                {{ preset.name }}
              </v-chip>
            </div>
          </v-card-text>
        </v-card>

        <!-- Calculated total -->
        <v-alert type="success" variant="tonal" density="compact" class="mb-4">
          <strong>Total Monthly Consumption:</strong> {{ store.deviceMonthlyKwh.toFixed(1) }} kWh/month
          <span class="text-medium-emphasis ml-2">({{ (store.deviceMonthlyKwh / 30).toFixed(1) }} kWh/day)</span>
        </v-alert>
      </div>

      <v-divider class="my-4" />

      <v-row>
        <v-col cols="12" sm="4">
          <CalcResultCard
            label="Daily Consumption"
            :value="store.dailyWh"
            unit="Wh"
            icon="mdi-flash"
            color="primary"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <CalcResultCard
            label="Daily Consumption"
            :value="store.dailyWh / 1000"
            unit="kWh"
            :decimals="2"
            icon="mdi-flash"
            color="accent"
          />
        </v-col>
        <v-col cols="12" sm="4">
          <CalcResultCard
            label="Hourly Average"
            :value="store.dailyWh / 24"
            unit="W"
            :decimals="0"
            icon="mdi-clock-outline"
            color="secondary"
          />
        </v-col>
      </v-row>

      <v-alert type="info" variant="tonal" density="compact" class="mt-4">
        <strong>Formula:</strong> Daily Wh = ({{ store.monthlyKwh.toFixed(1) }} kWh / 30 days) x 1,000 = <strong>{{ store.dailyWh.toFixed(0) }} Wh</strong>
      </v-alert>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
import { useCalculatorStore, type DeviceEntry } from '@/stores/calculator'
import CalcResultCard from '@/components/common/CalcResultCard.vue'

const store = useCalculatorStore()

// Common device presets with typical wattages
const commonDevices = [
  'Air Conditioner (Window)',
  'Air Conditioner (Split)',
  'Refrigerator',
  'Washing Machine',
  'Electric Fan',
  'LED TV',
  'Rice Cooker',
  'Microwave Oven',
  'Water Heater',
  'Desktop Computer',
  'Laptop',
  'LED Light Bulb',
  'Iron',
  'Hair Dryer',
  'Water Pump',
  'Ceiling Fan',
  'Router / Modem',
  'Phone Charger',
  'Electric Kettle',
  'Chest Freezer',
]

const quickPresets: Partial<DeviceEntry>[] = [
  { name: 'LED Light Bulb', wattage: 10, hoursPerDay: 8, quantity: 1 },
  { name: 'Electric Fan', wattage: 75, hoursPerDay: 8, quantity: 1 },
  { name: 'Refrigerator', wattage: 150, hoursPerDay: 24, quantity: 1 },
  { name: 'Air Conditioner (Window)', wattage: 1000, hoursPerDay: 8, quantity: 1 },
  { name: 'LED TV', wattage: 80, hoursPerDay: 6, quantity: 1 },
  { name: 'Rice Cooker', wattage: 700, hoursPerDay: 1, quantity: 1 },
  { name: 'Washing Machine', wattage: 500, hoursPerDay: 1, quantity: 1 },
  { name: 'Router / Modem', wattage: 15, hoursPerDay: 24, quantity: 1 },
]

// Auto-fill wattage when a common device is selected from the dropdown
const deviceWattageMap: Record<string, number> = {
  'Air Conditioner (Window)': 1000,
  'Air Conditioner (Split)': 1500,
  'Refrigerator': 150,
  'Washing Machine': 500,
  'Electric Fan': 75,
  'LED TV': 80,
  'Rice Cooker': 700,
  'Microwave Oven': 1000,
  'Water Heater': 1500,
  'Desktop Computer': 300,
  'Laptop': 65,
  'LED Light Bulb': 10,
  'Iron': 1000,
  'Hair Dryer': 1200,
  'Water Pump': 750,
  'Ceiling Fan': 75,
  'Router / Modem': 15,
  'Phone Charger': 10,
  'Electric Kettle': 1500,
  'Chest Freezer': 200,
}

function onDeviceSelected(device: DeviceEntry, value: string) {
  if (typeof value === 'string' && deviceWattageMap[value] && device.wattage === 0) {
    device.wattage = deviceWattageMap[value]
  }
}
</script>
