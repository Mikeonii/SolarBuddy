<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useProjectsStore, type SavedProject } from '@/stores/projects'

const emit = defineEmits<{
  (e: 'load-project', isDraft: boolean): void
}>()

const projectsStore = useProjectsStore()
const deleteConfirm = ref<string | null>(null)

onMounted(() => {
  projectsStore.fetchProjects()
})

function formatDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function handleLoad(project: SavedProject) {
  projectsStore.loadProject(project)
  emit('load-project', project.status === 'draft')
}

async function handleDelete(id: string) {
  try {
    await projectsStore.deleteProject(id)
  } catch {
    // error is set in store
  }
  deleteConfirm.value = null
}

const stepLabels: Record<number, string> = {
  1: 'Load Analysis',
  2: 'Panel Sizing',
  3: 'Inverter',
  4: 'String Config',
  5: 'Battery',
  6: 'Wire Sizing',
  7: 'Breakers',
}
</script>

<template>
  <v-card variant="outlined" class="mb-4">
    <v-card-title class="text-h6 bg-secondary text-white pa-3 d-flex align-center">
      <v-icon icon="mdi-folder-open" class="mr-2" />
      Saved Projects
      <v-spacer />
      <v-btn
        icon="mdi-refresh"
        variant="text"
        density="compact"
        @click="projectsStore.fetchProjects()"
      />
    </v-card-title>

    <v-card-text class="pa-4">
      <v-progress-linear v-if="projectsStore.loading" indeterminate color="secondary" class="mb-4" />

      <v-alert v-if="projectsStore.error" type="error" variant="tonal" density="compact" class="mb-4" closable @click:close="projectsStore.error = ''">
        {{ projectsStore.error }}
      </v-alert>

      <div v-if="!projectsStore.loading && !projectsStore.error && projectsStore.projects.length === 0" class="text-center text-medium-emphasis pa-6">
        <v-icon icon="mdi-folder-off-outline" size="48" class="mb-2" />
        <p>No saved projects yet.</p>
      </div>

      <v-list v-else lines="three">
        <v-list-item
          v-for="project in projectsStore.projects"
          :key="project.id"
          class="px-0"
        >
          <template #prepend>
            <v-icon :icon="project.status === 'draft' ? 'mdi-file-edit-outline' : 'mdi-solar-panel'" :color="project.status === 'draft' ? 'info' : 'primary'" />
          </template>

          <v-list-item-title class="font-weight-bold">
            {{ project.name }}
            <v-chip
              :color="project.status === 'draft' ? 'info' : 'success'"
              size="x-small"
              variant="tonal"
              class="ml-2"
            >
              {{ project.status === 'draft' ? 'Draft' : 'Complete' }}
            </v-chip>
          </v-list-item-title>
          <v-list-item-subtitle v-if="project.description">{{ project.description }}</v-list-item-subtitle>
          <v-list-item-subtitle class="text-caption">
            <v-icon icon="mdi-clock-outline" size="12" class="mr-1" />
            {{ formatDate(project.createdAt) }}
            <template v-if="project.status === 'draft'">
              &mdash; Step {{ project.currentStep }}: {{ stepLabels[project.currentStep] || '' }}
            </template>
          </v-list-item-subtitle>

          <template #append>
            <v-btn
              icon="mdi-open-in-app"
              variant="text"
              color="primary"
              size="small"
              title="Load project"
              @click="handleLoad(project)"
            />
            <v-btn
              v-if="deleteConfirm !== project.id"
              icon="mdi-delete-outline"
              variant="text"
              color="error"
              size="small"
              title="Delete project"
              @click="deleteConfirm = project.id"
            />
            <v-btn
              v-else
              icon="mdi-check"
              variant="text"
              color="error"
              size="small"
              title="Confirm delete"
              @click="handleDelete(project.id)"
            />
          </template>
        </v-list-item>
      </v-list>
    </v-card-text>
  </v-card>
</template>
