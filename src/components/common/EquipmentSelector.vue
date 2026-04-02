<template>
  <v-select
    :model-value="modelValue"
    :items="items"
    :item-title="itemTitle"
    :item-value="itemValue"
    :label="label"
    return-object
    variant="outlined"
    density="comfortable"
    autocomplete="off"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <template #item="{ item, props: itemProps }">
      <v-list-item v-bind="itemProps">
        <template #subtitle>
          <slot name="item-subtitle" :item="item.raw" />
        </template>
      </v-list-item>
    </template>
  </v-select>
</template>

<script setup lang="ts">
defineProps<{
  modelValue: any
  items: any[]
  itemTitle: string | ((item: any) => string)
  itemValue?: string
  label: string
}>()

defineEmits(['update:modelValue'])
</script>
