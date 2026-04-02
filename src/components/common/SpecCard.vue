<template>
  <v-card variant="outlined" class="mb-3">
    <v-card-title class="text-subtitle-1">
      <v-icon :icon="icon" class="mr-2" size="small" />
      {{ title }}
    </v-card-title>
    <v-card-text>
      <v-table density="compact">
        <tbody>
          <tr v-for="(spec, i) in specs" :key="i">
            <td class="text-medium-emphasis">{{ spec.label }}</td>
            <td class="font-weight-medium text-right">{{ spec.value }}</td>
          </tr>
        </tbody>
      </v-table>
    </v-card-text>
  </v-card>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  icon: string
  specs: { label: string; value: string }[]
}>()
</script>
