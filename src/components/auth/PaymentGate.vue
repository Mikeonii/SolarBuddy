<script setup lang="ts">
import { ref } from 'vue'
import { getFunctions, httpsCallable } from 'firebase/functions'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
const functions = getFunctions()

const PAYMENT_AMOUNT = 850

const creatingSession = ref(false)
const verifying = ref(false)
const errorMsg = ref('')
const confirming = ref(false)
const showConfirmDialog = ref(false)

async function startPayment() {
  creatingSession.value = true
  errorMsg.value = ''
  try {
    const createCheckout = httpsCallable<Record<string, never>, { checkoutUrl: string; checkoutSessionId: string }>(
      functions,
      'createCheckoutSession'
    )
    const result = await createCheckout({})
    const { checkoutUrl } = result.data

    // Redirect to PayMongo hosted checkout
    window.location.href = checkoutUrl
  } catch (e: any) {
    console.error('Failed to create checkout session:', e)
    errorMsg.value = e.message || 'Failed to start payment. Please try again.'
    creatingSession.value = false
  }
}

async function handleAlreadyPaid() {
  confirming.value = true
  errorMsg.value = ''
  try {
    await authStore.confirmPayment()
  } catch (e: any) {
    errorMsg.value = e.message || 'Failed to confirm payment. Please try again.'
  } finally {
    confirming.value = false
    showConfirmDialog.value = false
  }
}

/**
 * Called from App.vue when user returns from PayMongo with ?payment=success.
 * Polls Firestore to check if webhook has updated the user's paymentStatus.
 */
async function pollForPaymentConfirmation() {
  verifying.value = true
  errorMsg.value = ''

  const maxAttempts = 10
  const interval = 3000 // 3 seconds

  for (let i = 0; i < maxAttempts; i++) {
    await authStore.refreshProfile()

    if (authStore.profile?.paymentStatus === 'paid') {
      verifying.value = false
      return
    }

    if (i < maxAttempts - 1) {
      await new Promise(resolve => setTimeout(resolve, interval))
    }
  }

  // After polling, still not confirmed
  verifying.value = false
  errorMsg.value = 'Payment verification is taking longer than expected. If you completed the payment, it will be confirmed shortly. You can also tap "I\'ve Already Paid" below.'
}

defineExpose({ pollForPaymentConfirmation })
</script>

<template>
  <v-container class="fill-height d-flex align-center justify-center">
    <v-card max-width="520" width="100%" class="mx-2" elevation="12" rounded="xl">
      <!-- Header -->
      <div
        class="pa-6 text-center"
        style="background: linear-gradient(135deg, #00897B 0%, #1B5E20 100%); border-radius: 24px 24px 0 0;"
      >
        <v-icon icon="mdi-shield-check" size="48" color="white" class="mb-2" />
        <h2 class="text-h5 font-weight-bold text-white">Activate Your Account</h2>
        <p class="text-body-2 mt-1" style="color: rgba(255,255,255,0.85);">
          Secure payment via PayMongo
        </p>
      </div>

      <v-card-text class="pa-6">
        <!-- Verifying payment overlay state -->
        <template v-if="verifying">
          <div class="text-center py-8">
            <v-progress-circular indeterminate color="primary" size="56" width="5" class="mb-4" />
            <h3 class="text-h6 font-weight-medium mb-2">Verifying Your Payment</h3>
            <p class="text-body-2 text-medium-emphasis">
              Please wait while we confirm your payment. This usually takes a few seconds.
            </p>
          </div>
        </template>

        <template v-else>
          <!-- User info -->
          <v-alert type="info" variant="tonal" density="compact" class="mb-5 text-left">
            <div class="text-body-2">
              <strong>Signed in as:</strong> {{ authStore.profile?.email }}
            </div>
            <div v-if="authStore.profile?.displayName" class="text-body-2">
              <strong>Name:</strong> {{ authStore.profile?.displayName }}
            </div>
          </v-alert>

          <!-- Payment details card -->
          <v-card variant="outlined" color="primary" class="mb-5" rounded="lg">
            <v-card-text class="pa-4">
              <div class="d-flex align-center justify-space-between mb-3">
                <span class="text-body-1 font-weight-medium">One-time Access Fee</span>
                <span class="text-h5 font-weight-bold text-primary">PHP {{ PAYMENT_AMOUNT.toFixed(2) }}</span>
              </div>
              <v-divider class="mb-3" />
              <div class="d-flex align-center mb-1">
                <v-icon icon="mdi-check-circle" size="small" color="success" class="mr-2" />
                <span class="text-body-2">Full access to SolarBuddy calculator</span>
              </div>
              <div class="d-flex align-center mb-1">
                <v-icon icon="mdi-check-circle" size="small" color="success" class="mr-2" />
                <span class="text-body-2">Save and export projects</span>
              </div>
              <div class="d-flex align-center">
                <v-icon icon="mdi-check-circle" size="small" color="success" class="mr-2" />
                <span class="text-body-2">Pay via GCash, Card, GrabPay, or Maya</span>
              </div>
            </v-card-text>
          </v-card>

          <!-- How it works -->
          <div class="mb-5">
            <h3 class="text-subtitle-2 font-weight-bold mb-2 d-flex align-center">
              <v-icon icon="mdi-information-outline" size="small" class="mr-1" color="primary" />
              How it Works
            </h3>
            <v-list density="compact" class="bg-transparent pa-0">
              <v-list-item class="px-0" min-height="32">
                <template #prepend>
                  <v-avatar size="24" color="primary" class="mr-2">
                    <span class="text-caption font-weight-bold text-white">1</span>
                  </v-avatar>
                </template>
                <v-list-item-title class="text-body-2 text-wrap">
                  Tap "Pay with PayMongo" — you'll be redirected to a secure checkout page
                </v-list-item-title>
              </v-list-item>
              <v-list-item class="px-0" min-height="32">
                <template #prepend>
                  <v-avatar size="24" color="primary" class="mr-2">
                    <span class="text-caption font-weight-bold text-white">2</span>
                  </v-avatar>
                </template>
                <v-list-item-title class="text-body-2 text-wrap">
                  Choose your payment method (GCash, Card, GrabPay, or Maya) and complete payment
                </v-list-item-title>
              </v-list-item>
              <v-list-item class="px-0" min-height="32">
                <template #prepend>
                  <v-avatar size="24" color="primary" class="mr-2">
                    <span class="text-caption font-weight-bold text-white">3</span>
                  </v-avatar>
                </template>
                <v-list-item-title class="text-body-2 text-wrap">
                  You'll be redirected back and your account is instantly activated
                </v-list-item-title>
              </v-list-item>
            </v-list>
          </div>

          <!-- Error alert -->
          <v-alert
            v-if="errorMsg"
            type="error"
            variant="tonal"
            density="compact"
            class="mb-4"
            closable
            @click:close="errorMsg = ''"
          >
            {{ errorMsg }}
          </v-alert>

          <!-- Action buttons -->
          <div class="d-flex flex-column ga-3">
            <v-btn
              color="#007BFF"
              size="large"
              block
              rounded="lg"
              prepend-icon="mdi-credit-card-outline"
              :loading="creatingSession"
              :disabled="creatingSession"
              @click="startPayment"
              class="text-none font-weight-bold"
              style="letter-spacing: 0.02em;"
            >
              Pay with PayMongo (PHP {{ PAYMENT_AMOUNT.toFixed(2) }})
            </v-btn>

            <v-btn
              color="success"
              size="large"
              block
              rounded="lg"
              variant="tonal"
              prepend-icon="mdi-check-circle-outline"
              :disabled="confirming"
              @click="showConfirmDialog = true"
              class="text-none font-weight-bold"
            >
              I've Already Paid
            </v-btn>
          </div>

          <!-- Powered by notice -->
          <div class="text-center mt-4">
            <span class="text-caption text-medium-emphasis">
              Secured by PayMongo -- payments are encrypted and PCI-DSS compliant
            </span>
          </div>

          <!-- Sign out link -->
          <div class="text-center mt-4">
            <v-btn
              variant="text"
              color="error"
              size="small"
              prepend-icon="mdi-logout"
              @click="authStore.logout()"
              class="text-none"
            >
              Sign Out
            </v-btn>
          </div>
        </template>
      </v-card-text>
    </v-card>

    <!-- Confirmation dialog for "I've Already Paid" -->
    <v-dialog v-model="showConfirmDialog" max-width="400" persistent>
      <v-card rounded="xl" class="pa-2">
        <v-card-title class="text-h6 font-weight-bold pt-4 px-6">
          Confirm Payment
        </v-card-title>
        <v-card-text class="px-6">
          <p class="text-body-1 mb-3">
            Please confirm that you have already completed your
            <strong>PHP {{ PAYMENT_AMOUNT.toFixed(2) }}</strong> payment through PayMongo.
          </p>
          <v-alert type="warning" variant="tonal" density="compact">
            <span class="text-body-2">
              Your access may be revoked if payment is not verified. Please make sure you have completed the payment before confirming.
            </span>
          </v-alert>
        </v-card-text>
        <v-card-actions class="px-6 pb-4">
          <v-spacer />
          <v-btn
            variant="text"
            @click="showConfirmDialog = false"
            :disabled="confirming"
          >
            Cancel
          </v-btn>
          <v-btn
            color="success"
            variant="elevated"
            prepend-icon="mdi-check"
            :loading="confirming"
            @click="handleAlreadyPaid"
          >
            Yes, I've Paid
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>
