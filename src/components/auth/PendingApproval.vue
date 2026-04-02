<script setup lang="ts">
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
</script>

<template>
  <v-container class="fill-height d-flex align-center justify-center">
    <v-card max-width="480" width="100%" class="pa-6 mx-2 text-center" elevation="8" rounded="xl">
      <v-icon icon="mdi-clock-outline" size="64" color="warning" class="mb-4" />

      <h2 class="text-h5 font-weight-bold mb-2">Account Pending Approval</h2>

      <p class="text-body-1 text-medium-emphasis mb-4">
        Your account has been created successfully. An administrator needs to approve your access before you can use the app.
      </p>

      <v-alert type="info" variant="tonal" density="compact" class="mb-4 text-left">
        <div class="text-body-2">
          <strong>Signed in as:</strong> {{ authStore.profile?.email }}
        </div>
        <div v-if="authStore.profile?.displayName" class="text-body-2">
          <strong>Name:</strong> {{ authStore.profile?.displayName }}
        </div>
      </v-alert>

      <p class="text-body-2 text-medium-emphasis mb-4">
        Please contact the administrator to get your account approved. Once approved, refresh this page or sign in again.
      </p>

      <div class="d-flex ga-2 justify-center">
        <v-btn
          variant="outlined"
          color="primary"
          prepend-icon="mdi-refresh"
          @click="$router ? $router.go(0) : location.reload()"
        >
          Refresh
        </v-btn>
        <v-btn
          variant="tonal"
          color="error"
          prepend-icon="mdi-logout"
          @click="authStore.logout()"
        >
          Sign Out
        </v-btn>
      </div>

      <p class="text-caption text-medium-emphasis mt-6">
        Created by Jan Michael Besinga
      </p>
    </v-card>
  </v-container>
</template>
