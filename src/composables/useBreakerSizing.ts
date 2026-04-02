import { computed, type Ref } from 'vue'
import type { BreakerSection, WireSection } from '@/types'
import { getStandardBreakerSize } from '@/data/breaker-sizes'

function createBreaker(label: string, current: number, type: 'DC' | 'AC', voltageRating: string): BreakerSection {
  const safetyFactor = 1.25
  const requiredAmps = current * safetyFactor
  const breakerAmps = getStandardBreakerSize(requiredAmps)
  return { label, current, safetyFactor, requiredAmps, breakerAmps, type, voltageRating }
}

export function useBreakerSizing(
  pvWire: Ref<WireSection>,
  batteryWire: Ref<WireSection>,
  acWire: Ref<WireSection>
) {
  const pvBreaker = computed<BreakerSection>(() =>
    createBreaker('PV DC Breaker', pvWire.value.current, 'DC', '500-1000V DC')
  )

  const batteryBreaker = computed<BreakerSection>(() =>
    createBreaker('Battery DC MCCB', batteryWire.value.current, 'DC', '48-60V DC')
  )

  const acBreaker = computed<BreakerSection>(() =>
    createBreaker('AC Breaker', acWire.value.current, 'AC', '220-240V AC')
  )

  return { pvBreaker, batteryBreaker, acBreaker }
}
