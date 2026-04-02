<script setup lang="ts">
import { ref } from 'vue'
import { useProjectsStore } from '@/stores/projects'

const projectsStore = useProjectsStore()

const dialog = ref(false)
const name = ref('')
const description = ref('')
const error = ref('')

function openDialog() {
  // Pre-fill with loaded project name if available
  if (projectsStore.currentProjectName) {
    name.value = projectsStore.currentProjectName
    description.value = projectsStore.currentProjectDescription
  }
  dialog.value = true
}

async function handleSave() {
  if (!name.value.trim()) {
    error.value = 'Project name is required.'
    return
  }
  error.value = ''
  try {
    await projectsStore.saveProject(name.value.trim(), description.value.trim(), 'complete')
    dialog.value = false
    name.value = ''
    description.value = ''
  } catch (e: any) {
    error.value = e.message
  }
}
</script>

<template>
  <v-btn
    color="secondary"
    variant="elevated"
    size="large"
    prepend-icon="mdi-content-save"
    @click="openDialog"
  >
    Save Project
  </v-btn>

  <v-dialog v-model="dialog" max-width="500" :fullscreen="false" persistent>
    <v-card rounded="xl">
      <v-card-title class="pa-4">
        <v-icon icon="mdi-content-save" class="mr-2" />
        Save Project
      </v-card-title>

      <v-card-text class="px-4 pb-0">
        <v-alert v-if="error" type="error" variant="tonal" density="compact" class="mb-4">
          {{ error }}
        </v-alert>

        <v-text-field
          v-model="name"
          label="Project Name"
          placeholder="e.g. Bahay ni Kuya - 3kW System"
          variant="outlined"
          density="comfortable"
          autocomplete="off"
          class="mb-2"
          autofocus
        />

        <v-textarea
          v-model="description"
          label="Description (optional)"
          placeholder="e.g. Off-grid setup for a 2-bedroom house"
          variant="outlined"
          density="comfortable"
          autocomplete="off"
          rows="3"
        />
      </v-card-text>

      <v-card-actions class="pa-4 pt-0">
        <v-spacer />
        <v-btn variant="text" @click="dialog = false">Cancel</v-btn>
        <v-btn
          color="secondary"
          variant="elevated"
          :loading="projectsStore.saving"
          @click="handleSave"
        >
          Save
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
