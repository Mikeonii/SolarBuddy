<template>
  <div>
    <v-stepper
      v-model="store.currentStep"
      :items="steps"
      :alt-labels="!mobile"
      flat
      hide-actions
      editable
      non-linear
    >
      <template #[`item.1`]>
        <Step1 />
      </template>
      <template #[`item.2`]>
        <Step2 />
      </template>
      <template #[`item.3`]>
        <Step3 />
      </template>
      <template #[`item.4`]>
        <Step4 />
      </template>
      <template #[`item.5`]>
        <Step5 />
      </template>
      <template #[`item.6`]>
        <Step6 />
      </template>
      <template #[`item.7`]>
        <Step7 />
      </template>
      <template #[`item.8`]>
        <Step8 />
      </template>
    </v-stepper>

    <v-card-actions class="pa-4 flex-wrap ga-2">
      <v-btn
        v-if="store.currentStep > 1"
        variant="outlined"
        color="secondary"
        prepend-icon="mdi-arrow-left"
        @click="store.currentStep--"
      >
        Back
      </v-btn>
      <v-btn
        variant="tonal"
        color="info"
        prepend-icon="mdi-content-save-edit-outline"
        @click="openDraftDialog"
      >
        Save Draft
      </v-btn>
      <v-spacer />
      <v-btn
        v-if="store.currentStep < 8"
        variant="elevated"
        color="primary"
        append-icon="mdi-arrow-right"
        @click="handleNext"
      >
        Next
      </v-btn>
      <v-btn
        v-else
        variant="elevated"
        color="secondary"
        append-icon="mdi-file-chart"
        @click="$emit('showResults')"
      >
        View Results
      </v-btn>
    </v-card-actions>

    <!-- Validation Dialog -->
    <v-dialog v-model="showValidationDialog" max-width="520" persistent>
      <v-card>
        <v-card-title class="d-flex align-center">
          <v-icon
            :icon="hasErrors ? 'mdi-alert-circle' : 'mdi-alert'"
            :color="hasErrors ? 'error' : 'warning'"
            class="mr-2"
          />
          {{ hasErrors ? 'Cannot Proceed' : 'Precautions' }}
        </v-card-title>
        <v-card-text>
          <template v-if="currentErrors.length">
            <div class="text-subtitle-2 text-error mb-1">Errors — must be fixed:</div>
            <v-alert
              v-for="(err, i) in currentErrors"
              :key="'e' + i"
              type="error"
              variant="tonal"
              density="compact"
              class="mb-2"
            >
              {{ err }}
            </v-alert>
          </template>
          <template v-if="currentWarnings.length">
            <div class="text-subtitle-2 text-warning mt-2 mb-1">Warnings — not advisable:</div>
            <v-alert
              v-for="(w, i) in currentWarnings"
              :key="'w' + i"
              type="warning"
              variant="tonal"
              density="compact"
              class="mb-2"
            >
              {{ w }}
            </v-alert>
          </template>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="showValidationDialog = false">
            Go Back & Fix
          </v-btn>
          <v-btn
            v-if="!hasErrors"
            color="warning"
            variant="elevated"
            @click="proceedAnyway"
          >
            Proceed Anyway
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Save Draft Dialog -->
    <v-dialog v-model="showDraftDialog" max-width="500" persistent>
      <v-card rounded="xl">
        <v-card-title class="pa-4">
          <v-icon icon="mdi-content-save-edit-outline" class="mr-2" />
          Save as Draft
        </v-card-title>

        <v-card-text class="px-4 pb-0">
          <v-alert type="info" variant="tonal" density="compact" class="mb-4">
            Your progress will be saved at <strong>Step {{ store.currentStep }}</strong>. You can resume where you left off later.
          </v-alert>

          <v-alert v-if="draftError" type="error" variant="tonal" density="compact" class="mb-4">
            {{ draftError }}
          </v-alert>

          <v-text-field
            v-model="draftName"
            label="Project Name"
            placeholder="e.g. Bahay ni Kuya - 3kW System"
            variant="outlined"
            density="comfortable"
            autocomplete="off"
            class="mb-2"
            autofocus
          />

          <v-textarea
            v-model="draftDescription"
            label="Description (optional)"
            placeholder="e.g. Off-grid setup for a 2-bedroom house"
            variant="outlined"
            density="comfortable"
            autocomplete="off"
            rows="2"
          />
        </v-card-text>

        <v-card-actions class="pa-4 pt-0">
          <v-spacer />
          <v-btn variant="text" @click="showDraftDialog = false">Cancel</v-btn>
          <v-btn
            color="info"
            variant="elevated"
            :loading="projectsStore.saving"
            @click="handleSaveDraft"
          >
            Save Draft
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="draftSnackbar" :timeout="3000" color="success">
      Draft saved successfully!
    </v-snackbar>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useDisplay } from 'vuetify'
import { useCalculatorStore } from '@/stores/calculator'
import { useProjectsStore } from '@/stores/projects'
import Step1 from '@/components/steps/Step1.vue'
import Step2 from '@/components/steps/Step2.vue'
import Step3 from '@/components/steps/Step3.vue'
import Step4 from '@/components/steps/Step4.vue'
import Step5 from '@/components/steps/Step5.vue'
import Step6 from '@/components/steps/Step6.vue'
import Step7 from '@/components/steps/Step7.vue'
import Step8 from '@/components/steps/Step8.vue'

defineEmits(['showResults'])
const store = useCalculatorStore()
const projectsStore = useProjectsStore()
const { mobile } = useDisplay()

const showValidationDialog = ref(false)
const currentErrors = ref<string[]>([])
const currentWarnings = ref<string[]>([])

// Draft save state
const showDraftDialog = ref(false)
const draftName = ref('')
const draftDescription = ref('')
const draftError = ref('')
const draftSnackbar = ref(false)

function openDraftDialog() {
  // Pre-fill with loaded project name if available
  if (projectsStore.currentProjectName) {
    draftName.value = projectsStore.currentProjectName
    draftDescription.value = projectsStore.currentProjectDescription
  }
  showDraftDialog.value = true
}

async function handleSaveDraft() {
  if (!draftName.value.trim()) {
    draftError.value = 'Project name is required.'
    return
  }
  draftError.value = ''
  try {
    await projectsStore.saveProject(draftName.value.trim(), draftDescription.value.trim(), 'draft')
    showDraftDialog.value = false
    draftName.value = ''
    draftDescription.value = ''
    draftSnackbar.value = true
  } catch (e: any) {
    draftError.value = e.message || 'Failed to save draft'
  }
}

const hasErrors = computed(() => currentErrors.value.length > 0)

function handleNext() {
  const validation = store.stepValidation[store.currentStep]
  if (!validation) {
    store.currentStep++
    return
  }

  const { errors, warnings } = validation

  if (errors.length === 0 && warnings.length === 0) {
    store.currentStep++
    return
  }

  currentErrors.value = errors
  currentWarnings.value = warnings
  showValidationDialog.value = true
}

function proceedAnyway() {
  showValidationDialog.value = false
  store.currentStep++
}

const steps = computed(() => mobile.value
  ? [
      { title: 'Load', value: 1, editable: true },
      { title: 'Panel', value: 2, editable: true },
      { title: 'Inverter', value: 3, editable: true },
      { title: 'String', value: 4, editable: true },
      { title: 'Battery', value: 5, editable: true },
      { title: 'Wire', value: 6, editable: true },
      { title: 'Breaker', value: 7, editable: true },
      { title: 'Layout', value: 8, editable: true },
    ]
  : [
      { title: 'Load Analysis', value: 1, editable: true },
      { title: 'Panel Sizing', value: 2, editable: true },
      { title: 'Inverter', value: 3, editable: true },
      { title: 'String Config', value: 4, editable: true },
      { title: 'Battery', value: 5, editable: true },
      { title: 'Wire Sizing', value: 6, editable: true },
      { title: 'Breakers', value: 7, editable: true },
      { title: 'Layout Designer', value: 8, editable: true },
    ]
)
</script>
