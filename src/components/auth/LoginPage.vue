<script setup lang="ts">
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const isRegister = ref(false)
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const submitting = ref(false)

async function handleSubmit() {
  authStore.error = ''

  if (isRegister.value && password.value !== confirmPassword.value) {
    authStore.error = 'Passwords do not match.'
    return
  }

  submitting.value = true
  try {
    if (isRegister.value) {
      await authStore.register(email.value, password.value)
    } else {
      await authStore.login(email.value, password.value)
    }
  } finally {
    submitting.value = false
  }
}

async function handleGoogle() {
  submitting.value = true
  try {
    await authStore.loginWithGoogle()
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <v-container class="fill-height d-flex align-center justify-center">
    <v-card max-width="440" width="100%" class="pa-4 pa-sm-6 mx-2" elevation="8" rounded="xl">
      <div class="text-center mb-6">
        <img src="/logo.png" alt="ASTRA Solar Buddy" height="80" />
        <h1 class="text-h5 font-weight-bold mt-2">ASTRA Solar Buddy</h1>
        <p class="text-body-2 text-medium-emphasis mt-1">
          {{ isRegister ? 'Create your account' : 'Sign in to continue' }}
        </p>
      </div>

      <v-alert v-if="authStore.error" type="error" variant="tonal" density="compact" class="mb-4" closable @click:close="authStore.error = ''">
        {{ authStore.error }}
      </v-alert>

      <v-form @submit.prevent="handleSubmit">
        <v-text-field
          v-model="email"
          label="Email"
          type="email"
          prepend-inner-icon="mdi-email-outline"
          variant="outlined"
          density="comfortable"
          autocomplete="off"
          class="mb-2"
          required
        />

        <v-text-field
          v-model="password"
          label="Password"
          :type="showPassword ? 'text' : 'password'"
          prepend-inner-icon="mdi-lock-outline"
          :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
          @click:append-inner="showPassword = !showPassword"
          variant="outlined"
          density="comfortable"
          autocomplete="off"
          class="mb-2"
          required
        />

        <v-text-field
          v-if="isRegister"
          v-model="confirmPassword"
          label="Confirm Password"
          :type="showPassword ? 'text' : 'password'"
          prepend-inner-icon="mdi-lock-check-outline"
          variant="outlined"
          density="comfortable"
          autocomplete="off"
          class="mb-2"
          required
        />

        <v-btn
          type="submit"
          color="primary"
          size="large"
          block
          :loading="submitting"
          class="mb-3"
        >
          {{ isRegister ? 'Create Account' : 'Sign In' }}
        </v-btn>
      </v-form>

      <div class="d-flex align-center my-3">
        <v-divider />
        <span class="mx-3 text-body-2 text-medium-emphasis">or</span>
        <v-divider />
      </div>

      <v-btn
        variant="outlined"
        size="large"
        block
        prepend-icon="mdi-google"
        :loading="submitting"
        @click="handleGoogle"
      >
        Continue with Google
      </v-btn>

      <div class="text-center mt-4">
        <span class="text-body-2 text-medium-emphasis">
          {{ isRegister ? 'Already have an account?' : "Don't have an account?" }}
        </span>
        <v-btn
          variant="text"
          color="primary"
          density="compact"
          @click="isRegister = !isRegister; authStore.error = ''"
        >
          {{ isRegister ? 'Sign In' : 'Sign Up' }}
        </v-btn>
      </div>

      <p class="text-caption text-medium-emphasis text-center mt-4">
        Created by Jan Michael Besinga
      </p>
    </v-card>
  </v-container>
</template>
