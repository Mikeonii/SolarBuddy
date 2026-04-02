<template>
  <div id="results-summary">
    <v-card class="mb-4" variant="outlined">
      <v-card-title class="text-h6 bg-primary text-white pa-3">
        <v-icon icon="mdi-clipboard-check" class="mr-2" />
        System Design Summary
      </v-card-title>
      <v-card-text class="pa-2 pa-sm-4">
        <WarningAlert :warnings="store.allWarnings" type="error" />

        <!-- System Description -->
        <v-alert type="info" variant="tonal" class="mb-4" border="start">
          <div class="text-subtitle-2 font-weight-bold mb-1">System Overview</div>
          <div class="text-body-2">
            {{ systemDescription }}
          </div>
        </v-alert>

        <!-- Layman's Explanation -->
        <v-alert color="teal-darken-2" variant="tonal" class="mb-4" border="start">
          <div class="text-subtitle-2 font-weight-bold mb-1">
            <v-icon icon="mdi-account-question" size="small" class="mr-1" />
            In Simple Terms
          </div>
          <div class="text-body-2" style="line-height: 1.6;">
            {{ laymanDescription }}
          </div>
        </v-alert>

        <v-row>
          <v-col cols="12" sm="6">
            <h3 class="text-subtitle-1 font-weight-bold mb-2">Load & Solar</h3>
            <v-table density="compact">
              <tbody>
                <tr><td>Monthly Consumption</td><td class="text-right font-weight-bold">{{ store.monthlyKwh }} kWh</td></tr>
                <tr><td>Daily Consumption</td><td class="text-right font-weight-bold">{{ store.dailyWh.toFixed(0) }} Wh</td></tr>
                <tr><td>Sun Peak Hours</td><td class="text-right font-weight-bold">{{ store.sunPeakHours }} hrs</td></tr>
                <tr><td>Required PV Power</td><td class="text-right font-weight-bold">{{ store.pvPowerRequired.toFixed(0) }} W</td></tr>
              </tbody>
            </v-table>
          </v-col>
          <v-col cols="12" sm="6">
            <h3 class="text-subtitle-1 font-weight-bold mb-2">Battery</h3>
            <v-table density="compact">
              <tbody>
                <tr><td>System Voltage</td><td class="text-right font-weight-bold">{{ store.systemVoltage }}V</td></tr>
                <tr><td>Required Capacity</td><td class="text-right font-weight-bold">{{ store.requiredCapacityAh.toFixed(0) }} Ah</td></tr>
                <tr><td>Battery Count</td><td class="text-right font-weight-bold">{{ store.batteryCount }} pcs</td></tr>
                <tr><td>Total Capacity</td><td class="text-right font-weight-bold">{{ store.totalCapacityWh.toFixed(0) }} Wh</td></tr>
              </tbody>
            </v-table>
          </v-col>
        </v-row>

        <v-divider class="my-4" />

        <h3 class="text-subtitle-1 font-weight-bold mb-2">Bill of Materials (BOM)</h3>
        <div class="overflow-x-auto">
        <v-table density="compact">
          <thead>
            <tr>
              <th>Item</th>
              <th class="text-right">Qty</th>
              <th>Specification</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Solar Panels</td>
              <td class="text-right font-weight-bold">{{ store.panelCount }}</td>
              <td>{{ store.selectedPanel ? `${store.selectedPanel.brand} ${store.selectedPanel.model}` : '-' }}</td>
            </tr>
            <tr>
              <td>{{ store.inverterType === 'off-grid' ? 'Charge Controller' : 'Hybrid Inverter' }}</td>
              <td class="text-right font-weight-bold">1</td>
              <td>{{ store.selectedInverter ? `${store.selectedInverter.brand} ${store.selectedInverter.model}` : '-' }}</td>
            </tr>
            <tr v-if="store.inverterType === 'off-grid' && store.selectedDcToAcInverter">
              <td>DC to AC Inverter</td>
              <td class="text-right font-weight-bold">1</td>
              <td>{{ store.selectedDcToAcInverter.brand }} {{ store.selectedDcToAcInverter.model }} ({{ store.selectedDcToAcInverter.ratedPower }}W)</td>
            </tr>
            <tr>
              <td>Batteries</td>
              <td class="text-right font-weight-bold">{{ store.batteryCount }}</td>
              <td>{{ store.selectedBattery ? `${store.selectedBattery.brand} ${store.selectedBattery.model}` : '-' }}</td>
            </tr>
            <tr>
              <td>PV Wire</td>
              <td class="text-right font-weight-bold">{{ (store.pvWire.distanceM * 2).toFixed(0) }}m</td>
              <td>AWG {{ store.pvWire.awg }} ({{ store.pvWire.mmSq }}mm²)</td>
            </tr>
            <tr>
              <td>Battery Wire</td>
              <td class="text-right font-weight-bold">{{ (store.batteryWire.distanceM * 2).toFixed(0) }}m</td>
              <td>AWG {{ store.batteryWire.awg }} ({{ store.batteryWire.mmSq }}mm²)</td>
            </tr>
            <tr>
              <td>AC Wire</td>
              <td class="text-right font-weight-bold">{{ (store.acWire.distanceM * 2).toFixed(0) }}m</td>
              <td>AWG {{ store.acWire.awg }} ({{ store.acWire.mmSq }}mm²)</td>
            </tr>
            <tr>
              <td>PV DC Breaker</td>
              <td class="text-right font-weight-bold">1</td>
              <td>{{ store.pvBreaker.breakerAmps }}A DC ({{ store.pvBreaker.voltageRating }})</td>
            </tr>
            <tr>
              <td>Battery DC MCCB</td>
              <td class="text-right font-weight-bold">1</td>
              <td>{{ store.batteryBreaker.breakerAmps }}A DC</td>
            </tr>
            <tr>
              <td>AC Breaker</td>
              <td class="text-right font-weight-bold">1</td>
              <td>{{ store.acBreaker.breakerAmps }}A AC</td>
            </tr>
          </tbody>
        </v-table>
        </div>

        <v-divider class="my-4" />

        <!-- String Configuration Summary -->
        <v-row class="mb-2">
          <v-col cols="12" sm="6">
            <h3 class="text-subtitle-1 font-weight-bold mb-2">String Configuration</h3>
            <v-table density="compact">
              <tbody>
                <tr><td>Panels in Series</td><td class="text-right font-weight-bold">{{ store.seriesCount }}</td></tr>
                <tr><td>Parallel Strings</td><td class="text-right font-weight-bold">{{ store.parallelStrings }}</td></tr>
                <tr><td>String Voltage (Vmp)</td><td class="text-right font-weight-bold">{{ store.totalStringVoltage.toFixed(1) }}V</td></tr>
                <tr><td>String Current (Imp)</td><td class="text-right font-weight-bold">{{ store.totalStringCurrent.toFixed(1) }}A</td></tr>
                <tr><td>Total PV Array</td><td class="text-right font-weight-bold">{{ store.totalPvPower.toFixed(0) }}W</td></tr>
              </tbody>
            </v-table>
          </v-col>
          <v-col cols="12" sm="6">
            <h3 class="text-subtitle-1 font-weight-bold mb-2">Protection Devices</h3>
            <v-table density="compact">
              <tbody>
                <tr><td>PV DC Breaker</td><td class="text-right font-weight-bold">{{ store.pvBreaker.breakerAmps }}A DC</td></tr>
                <tr><td>Battery DC MCCB</td><td class="text-right font-weight-bold">{{ store.batteryBreaker.breakerAmps }}A DC</td></tr>
                <tr><td>AC Breaker</td><td class="text-right font-weight-bold">{{ store.acBreaker.breakerAmps }}A AC</td></tr>
                <tr><td>PV Voltage Drop</td><td class="text-right font-weight-bold">{{ store.pvWire.voltageDrop.toFixed(2) }}%</td></tr>
                <tr><td>Battery Voltage Drop</td><td class="text-right font-weight-bold">{{ store.batteryWire.voltageDrop.toFixed(2) }}%</td></tr>
              </tbody>
            </v-table>
          </v-col>
        </v-row>

        <v-divider class="my-4" />

        <!-- Advantages -->
        <h3 class="text-subtitle-1 font-weight-bold mb-2">
          <v-icon icon="mdi-thumb-up" color="success" size="small" class="mr-1" />
          Advantages
        </h3>
        <v-list density="compact" class="mb-4">
          <v-list-item v-for="(pro, i) in advantages" :key="i" class="px-0">
            <template #prepend>
              <v-icon icon="mdi-check-circle" color="success" size="small" />
            </template>
            <v-list-item-title class="text-body-2 text-wrap">{{ pro }}</v-list-item-title>
          </v-list-item>
        </v-list>

        <!-- Considerations / Limitations -->
        <h3 class="text-subtitle-1 font-weight-bold mb-2">
          <v-icon icon="mdi-alert-circle" color="warning" size="small" class="mr-1" />
          Considerations &amp; Limitations
        </h3>
        <v-list density="compact" class="mb-4">
          <v-list-item v-for="(con, i) in considerations" :key="i" class="px-0">
            <template #prepend>
              <v-icon icon="mdi-alert" color="warning" size="small" />
            </template>
            <v-list-item-title class="text-body-2 text-wrap">{{ con }}</v-list-item-title>
          </v-list-item>
        </v-list>

        <!-- Precautions & Recommendations -->
        <h3 class="text-subtitle-1 font-weight-bold mb-2">
          <v-icon icon="mdi-shield-check" color="error" size="small" class="mr-1" />
          Safety Precautions &amp; Recommendations
        </h3>
        <v-list density="compact">
          <v-list-item v-for="(item, i) in precautions" :key="i" class="px-0">
            <template #prepend>
              <v-icon icon="mdi-shield-alert" color="error" size="small" />
            </template>
            <v-list-item-title class="text-body-2 text-wrap">{{ item }}</v-list-item-title>
          </v-list-item>
        </v-list>

      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useCalculatorStore } from '@/stores/calculator'
import { useProjectsStore } from '@/stores/projects'
import WarningAlert from '@/components/common/WarningAlert.vue'

const store = useCalculatorStore()
const projectsStore = useProjectsStore()

const systemSizeKw = computed(() => (store.totalPvPower / 1000).toFixed(2))
const isOffGrid = computed(() => store.inverterType === 'off-grid')
const systemTypeLabel = computed(() => isOffGrid.value ? 'Off-Grid' : 'Hybrid')

const systemDescription = computed(() => {
  const panel = store.selectedPanel
  const inverter = store.selectedInverter
  const battery = store.selectedBattery
  const projectName = projectsStore.currentProjectName

  const nameIntro = projectName ? `Project "${projectName}" is a` : 'This is a'

  const panelDesc = panel
    ? `${store.panelCount}x ${panel.brand} ${panel.model} (${panel.wattage}W each)`
    : `${store.panelCount} solar panels`

  const inverterDesc = inverter
    ? `${inverter.brand} ${inverter.model} (${inverter.ratedPower}W rated)`
    : 'an inverter'

  const batteryDesc = battery
    ? `${store.batteryCount}x ${battery.brand} ${battery.model} (${battery.voltage}V/${battery.capacityAh}Ah each)`
    : `${store.batteryCount} batteries`

  const dcAcDesc = isOffGrid.value && store.selectedDcToAcInverter
    ? ` with a ${store.selectedDcToAcInverter.brand} ${store.selectedDcToAcInverter.model} DC-to-AC inverter (${store.selectedDcToAcInverter.ratedPower}W)`
    : ''

  return `${nameIntro} ${systemSizeKw.value} kWp ${systemTypeLabel.value} Solar Power System designed for a monthly consumption of ${store.monthlyKwh} kWh (${store.dailyWh.toFixed(0)} Wh/day) with ${store.sunPeakHours} sun peak hours. The PV array consists of ${panelDesc} producing a total of ${store.totalPvPower.toFixed(0)}W. Power conversion is handled by ${inverterDesc}${dcAcDesc}. Energy storage uses ${batteryDesc} providing ${store.totalCapacityWh.toFixed(0)} Wh total capacity at ${store.systemVoltage}V system voltage with ${store.autonomyDays} day(s) of autonomy.`
})

const laymanDescription = computed(() => {
  const panels = store.panelCount
  const batteries = store.batteryCount
  const monthlyBill = store.monthlyKwh

  // Estimate appliance equivalence for relatability
  const dailyKwh = store.dailyWh / 1000
  const hoursOfAc = (store.dailyWh / 800).toFixed(1) // rough: 1HP aircon ~ 800W
  const hoursOfTv = (store.dailyWh / 100).toFixed(0) // rough: TV ~ 100W

  const autonomyExplain = store.autonomyDays === 1
    ? 'the batteries can power your home for about 1 full day even without sunlight'
    : `the batteries can keep your home running for about ${store.autonomyDays} days even without any sunlight`

  let systemExplain = ''
  if (isOffGrid.value) {
    systemExplain = 'This is an off-grid setup, meaning your home will run entirely on solar power and batteries — no electric company needed. Think of it like having your own personal power plant on your roof.'
  } else {
    systemExplain = 'This is a hybrid setup, meaning your home will use solar power during the day, store extra energy in batteries for nighttime, and still stay connected to the electric grid as backup. You get the best of both worlds — lower bills and reliable power.'
  }

  return `In simple words: we will install ${panels} solar panel${panels > 1 ? 's' : ''} on your roof to catch sunlight and turn it into electricity. That energy goes through a special device (the inverter) that makes it usable for your appliances — lights, TV, aircon, ref, etc. We also include ${batteries} batter${batteries > 1 ? 'ies' : 'y'} to store energy so you still have power at night or when it's cloudy. ${systemExplain} Based on your current electric bill of about ${monthlyBill} kWh per month, this system is sized to cover your daily usage. To give you an idea, your daily consumption is roughly equivalent to running a 1HP aircon for ${hoursOfAc} hours, or a TV for ${hoursOfTv} hours. Best of all, ${autonomyExplain} — so brownouts won't be a problem.`
})

const advantages = computed(() => {
  const pros: string[] = []

  // System type advantages
  if (isOffGrid.value) {
    pros.push('Complete energy independence — no reliance on the utility grid.')
    pros.push('Ideal for remote locations where grid connection is unavailable or expensive.')
  } else {
    pros.push('Hybrid system allows seamless switching between solar, battery, and grid power for maximum reliability.')
    pros.push('Excess solar energy can be fed back to the grid or stored in batteries, reducing electricity bills.')
    pros.push('Grid backup ensures continuous power supply even during extended cloudy periods.')
  }

  // Battery autonomy
  if (store.autonomyDays >= 2) {
    pros.push(`${store.autonomyDays}-day battery autonomy provides extended backup during power outages or consecutive cloudy days.`)
  } else if (store.autonomyDays === 1) {
    pros.push('1-day battery autonomy provides overnight power and basic outage protection.')
  }

  // PV oversizing
  const pvRatio = store.totalPvPower / store.pvPowerRequired
  if (pvRatio >= 1.1) {
    pros.push(`PV array is sized ${((pvRatio - 1) * 100).toFixed(0)}% above minimum requirement, compensating for real-world losses (shading, temperature, soiling).`)
  }

  // Battery type
  if (store.selectedBattery) {
    if (store.selectedBattery.dod >= 0.8) {
      pros.push(`Battery depth of discharge (${(store.selectedBattery.dod * 100).toFixed(0)}%) allows efficient use of stored energy, maximizing usable capacity.`)
    }
  }

  // Inverter capacity
  if (store.selectedInverter && store.selectedInverter.ratedPower >= store.safetyMarginLoad) {
    pros.push(`Inverter rated power (${store.selectedInverter.ratedPower}W) meets or exceeds the recommended load with safety margin (${store.safetyMarginLoad.toFixed(0)}W).`)
  }

  // Wire sizing
  if (store.pvWire.voltageDrop <= 2) {
    pros.push('PV wiring voltage drop is within the recommended 2% limit, ensuring efficient power delivery from panels to inverter.')
  }

  pros.push('All wire sizes and breaker ratings are computed per Philippine Electrical Code (PEC) and NEC standards.')

  return pros
})

const considerations = computed(() => {
  const cons: string[] = []

  // System type considerations
  if (isOffGrid.value) {
    cons.push('No grid backup — system must be sized to handle all loads independently. Oversizing is recommended.')
    cons.push('Battery bank requires periodic maintenance and eventual replacement (lifespan depends on chemistry and usage).')
  } else {
    cons.push('System performance depends on grid availability for hybrid operation; grid outages may limit functionality if battery is depleted.')
  }

  // Autonomy limitations
  if (store.autonomyDays <= 1) {
    cons.push('With only 1 day of autonomy, consecutive cloudy days or extended outages may deplete the battery bank.')
  }

  // High panel count
  if (store.panelCount > 20) {
    cons.push(`Large panel array (${store.panelCount} panels) requires significant roof or ground-mount area. Verify available installation space.`)
  }

  // Voltage drop warnings
  if (store.pvWire.voltageDrop > 2) {
    cons.push(`PV wiring voltage drop (${store.pvWire.voltageDrop.toFixed(2)}%) exceeds the ideal 2% threshold. Consider shorter cable runs or larger wire gauge.`)
  }
  if (store.batteryWire.voltageDrop > 2) {
    cons.push(`Battery wiring voltage drop (${store.batteryWire.voltageDrop.toFixed(2)}%) is above 2%. This reduces charging/discharging efficiency.`)
  }

  // Inverter undersized
  if (store.selectedInverter && store.selectedInverter.ratedPower < store.safetyMarginLoad) {
    cons.push(`Inverter rated power (${store.selectedInverter.ratedPower}W) is below the recommended ${store.safetyMarginLoad.toFixed(0)}W. The system may experience overload during peak demand.`)
  }

  // PV exceeds inverter input
  if (store.selectedInverter && store.totalPvPower > store.selectedInverter.maxPvInput) {
    cons.push(`Total PV power (${store.totalPvPower.toFixed(0)}W) exceeds inverter max PV input (${store.selectedInverter.maxPvInput}W). The inverter will clip excess power, reducing overall yield.`)
  }

  // Long wire runs
  if (store.pvDistanceM > 30) {
    cons.push(`PV cable distance (${store.pvDistanceM}m) is relatively long. Power losses increase with distance; consider mounting the inverter closer to the PV array.`)
  }

  // Battery count
  if (store.batteryCount > 8) {
    cons.push(`Large battery bank (${store.batteryCount} units) increases upfront cost and requires careful balancing. Ensure all units are the same batch and age.`)
  }

  cons.push('System output varies seasonally — actual production during rainy season may be 30-50% lower than peak sun conditions.')
  cons.push('Initial investment cost is significant; typical ROI for solar systems in the Philippines is 5-8 years depending on electricity rates.')

  return cons
})

const precautions = computed(() => {
  const items: string[] = []

  // Electrical safety
  items.push('All installation work must be performed by a licensed electrician following the Philippine Electrical Code (PEC).')
  items.push(`Ensure all DC circuits are protected with properly rated breakers: PV (${store.pvBreaker.breakerAmps}A DC), Battery (${store.batteryBreaker.breakerAmps}A DC), AC (${store.acBreaker.breakerAmps}A AC).`)
  items.push('Install surge protection devices (SPD) on both DC and AC sides to protect against lightning and power surges.')

  // Grounding
  items.push('Proper grounding of the PV array frame, inverter chassis, and battery enclosure is mandatory for safety.')

  // Battery safety
  if (store.selectedBattery) {
    items.push(`Battery bank operates at ${store.systemVoltage}V DC — voltages above 48V present serious shock hazards. Use insulated tools and follow proper lockout/tagout procedures.`)
    items.push('Install batteries in a well-ventilated, temperature-controlled area away from direct sunlight and heat sources.')
    items.push('Do not mix old and new batteries or different battery brands/models in the same bank.')
  }

  // Inverter placement
  items.push('Mount the inverter in a shaded, ventilated location. Avoid enclosures without airflow, as overheating reduces lifespan and efficiency.')

  // Wire safety
  items.push(`Use UV-resistant solar cable for all outdoor PV wiring. Minimum wire sizes: PV AWG ${store.pvWire.awg}, Battery AWG ${store.batteryWire.awg}, AC AWG ${store.acWire.awg}.`)
  items.push('All wire connections must use properly crimped MC4 connectors (PV side) and appropriately rated terminals. Avoid loose or taped connections.')

  // Off-grid specific
  if (isOffGrid.value) {
    items.push('Off-grid systems have no grid backup. Install a generator transfer switch for emergency backup power.')
    if (store.selectedDcToAcInverter) {
      items.push(`DC-to-AC inverter (${store.selectedDcToAcInverter.waveform}) must be properly matched to sensitive loads. Pure sine wave is recommended for electronics and motor-driven appliances.`)
    }
  }

  // Maintenance
  items.push('Schedule regular maintenance: clean panels monthly, check wire connections quarterly, and test battery health every 6 months.')
  items.push('Keep a system logbook recording daily production, battery voltage readings, and any anomalies for warranty and troubleshooting purposes.')

  // Compliance
  items.push('Obtain necessary permits from the local building office and coordinate with the electric utility (for hybrid/grid-tied systems) before installation.')

  return items
})
</script>
