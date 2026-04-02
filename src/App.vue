<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import { useAuthStore } from '@/stores/auth'
import LoginPage from '@/components/auth/LoginPage.vue'
import PendingApproval from '@/components/auth/PendingApproval.vue'
import PaymentGate from '@/components/auth/PaymentGate.vue'
import AppBar from '@/components/layout/AppBar.vue'
import StepperNav from '@/components/layout/StepperNav.vue'
import ResultsSummary from '@/components/results/ResultsSummary.vue'
import ConnectionDiagram from '@/components/results/ConnectionDiagram.vue'
import ExportPdfButton from '@/components/results/ExportPdfButton.vue'
import SaveProjectDialog from '@/components/results/SaveProjectDialog.vue'
import SavedProjects from '@/components/projects/SavedProjects.vue'
import UserManagement from '@/components/admin/UserManagement.vue'

const authStore = useAuthStore()
const showResults = ref(false)
const showSavedProjects = ref(false)
const showUserManagement = ref(false)
const paymentGateRef = ref<InstanceType<typeof PaymentGate> | null>(null)

function handleLoadProject(isDraft: boolean) {
  showSavedProjects.value = false
  showResults.value = !isDraft
}

// Handle payment redirect from PayMongo
function checkPaymentRedirect() {
  const params = new URLSearchParams(window.location.search)
  const paymentStatus = params.get('payment')

  if (paymentStatus) {
    // Clean up the URL immediately
    const cleanUrl = window.location.origin + window.location.pathname
    window.history.replaceState({}, document.title, cleanUrl)

    if (paymentStatus === 'success') {
      // Wait for auth to load, then trigger payment verification polling
      const stopWatch = watch(
        () => authStore.loading,
        async (isLoading) => {
          if (!isLoading && authStore.needsPayment) {
            await nextTick()
            // Give PaymentGate time to mount
            await nextTick()
            if (paymentGateRef.value) {
              paymentGateRef.value.pollForPaymentConfirmation()
            }
            stopWatch()
          } else if (!isLoading && !authStore.needsPayment) {
            // Already paid, nothing to do
            stopWatch()
          }
        },
        { immediate: true }
      )
    }
  }
}

checkPaymentRedirect()
</script>

<template>
  <v-app>
    <!-- Loading state while checking auth -->
    <template v-if="authStore.loading">
      <v-container class="fill-height d-flex align-center justify-center">
        <v-progress-circular indeterminate color="primary" size="64" />
      </v-container>
    </template>

    <!-- Not authenticated: show login -->
    <template v-else-if="!authStore.isAuthenticated">
      <LoginPage />
    </template>

    <!-- Authenticated but needs GCash payment -->
    <template v-else-if="authStore.needsPayment">
      <PaymentGate ref="paymentGateRef" />
    </template>

    <!-- Authenticated but pending admin approval (paid but not yet approved, or legacy users) -->
    <template v-else-if="authStore.isPending">
      <PendingApproval />
    </template>

    <!-- Authenticated and approved: show app -->
    <template v-else>
      <AppBar
        @toggle-projects="showSavedProjects = !showSavedProjects"
        @toggle-admin="showUserManagement = !showUserManagement"
      />
      <v-main>
        <v-container fluid class="pa-2 pa-sm-4" style="max-width: 1200px;">
          <!-- Admin: User Management panel -->
          <UserManagement
            v-if="showUserManagement && authStore.isAdmin"
            @close="showUserManagement = false"
          />

          <!-- Saved projects panel -->
          <SavedProjects
            v-if="showSavedProjects"
            @load-project="handleLoadProject"
          />

          <template v-if="!showResults">
            <StepperNav @show-results="showResults = true" />
          </template>
          <template v-else>
            <v-btn
              variant="text"
              color="primary"
              prepend-icon="mdi-arrow-left"
              class="mb-4"
              @click="showResults = false"
            >
              Back to Calculator
            </v-btn>

            <ResultsSummary />
            <ConnectionDiagram />

            <div class="d-flex flex-column flex-sm-row justify-center align-center ga-3 my-6">
              <SaveProjectDialog />
              <ExportPdfButton />
            </div>
          </template>
        </v-container>
      </v-main>
    </template>
  </v-app>
</template>
