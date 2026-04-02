import type { InverterSpec } from '@/types'

export const inverters: InverterSpec[] = [
  // DEYE
  { brand: 'DEYE', model: 'SUN-3K-SG04LP1', ratedPower: 3000, maxPvInput: 4500, systemVoltage: 48, mpptCount: 1, maxVperMppt: 500, maxIperMppt: 12, maxPvPerMppt: 4500, acOutput: 3000 },
  { brand: 'DEYE', model: 'SUN-5K-SG03LP1', ratedPower: 5000, maxPvInput: 6500, systemVoltage: 48, mpptCount: 2, maxVperMppt: 500, maxIperMppt: 12.5, maxPvPerMppt: 3500, acOutput: 5000 },
  { brand: 'DEYE', model: 'SUN-6K-SG03LP1', ratedPower: 6000, maxPvInput: 7800, systemVoltage: 48, mpptCount: 2, maxVperMppt: 500, maxIperMppt: 15, maxPvPerMppt: 4000, acOutput: 6000 },
  { brand: 'DEYE', model: 'SUN-8K-SG04LP3', ratedPower: 8000, maxPvInput: 10400, systemVoltage: 48, mpptCount: 2, maxVperMppt: 550, maxIperMppt: 15, maxPvPerMppt: 5200, acOutput: 8000 },
  { brand: 'DEYE', model: 'SUN-10K-SG04LP3', ratedPower: 10000, maxPvInput: 13000, systemVoltage: 48, mpptCount: 2, maxVperMppt: 550, maxIperMppt: 15, maxPvPerMppt: 6500, acOutput: 10000 },
  { brand: 'DEYE', model: 'SUN-12K-SG04LP3', ratedPower: 12000, maxPvInput: 16000, systemVoltage: 48, mpptCount: 2, maxVperMppt: 550, maxIperMppt: 18, maxPvPerMppt: 8000, acOutput: 12000 },

  // SRNE
  { brand: 'SRNE', model: 'HF2430S60-100', ratedPower: 2400, maxPvInput: 3000, systemVoltage: 24, mpptCount: 1, maxVperMppt: 450, maxIperMppt: 18, maxPvPerMppt: 3000, acOutput: 2400 },
  { brand: 'SRNE', model: 'HF2430U60', ratedPower: 2400, maxPvInput: 3000, systemVoltage: 24, mpptCount: 1, maxVperMppt: 145, maxIperMppt: 60, maxPvPerMppt: 3000, acOutput: 2400 },
  { brand: 'SRNE', model: 'HF4850S60-100', ratedPower: 4800, maxPvInput: 6000, systemVoltage: 48, mpptCount: 1, maxVperMppt: 450, maxIperMppt: 18, maxPvPerMppt: 6000, acOutput: 4800 },
  { brand: 'SRNE', model: 'HF4850U60', ratedPower: 4800, maxPvInput: 6000, systemVoltage: 48, mpptCount: 1, maxVperMppt: 145, maxIperMppt: 60, maxPvPerMppt: 6000, acOutput: 4800 },
  { brand: 'SRNE', model: 'HF4850U100', ratedPower: 4800, maxPvInput: 6000, systemVoltage: 48, mpptCount: 1, maxVperMppt: 145, maxIperMppt: 100, maxPvPerMppt: 6000, acOutput: 4800 },
]
