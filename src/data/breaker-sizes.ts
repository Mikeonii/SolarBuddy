// Standard breaker sizes in amps
export const standardBreakerSizes = [6, 10, 15, 16, 20, 25, 30, 32, 40, 50, 60, 63, 80, 100, 125, 150, 175, 200, 225, 250, 300, 350, 400]

export function getStandardBreakerSize(amps: number): number {
  return standardBreakerSizes.find(s => s >= amps) || standardBreakerSizes[standardBreakerSizes.length - 1]
}
