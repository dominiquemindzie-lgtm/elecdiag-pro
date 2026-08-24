export type PhaseSystem = 'single' | 'three'
export type InputMode = 'power' | 'current'
export type Conductor = 'copper' | 'aluminium'
export type InstallationMethod = 'tube' | 'trunking' | 'cableTray' | 'freeAir'

export type CableSizingInput = {
  phaseSystem: PhaseSystem
  inputMode: InputMode
  powerKw?: number
  currentA?: number
  voltageV: number
  lengthM: number
  powerFactor: number
  efficiency: number
  conductor: Conductor
  temperatureC: number
  installation: InstallationMethod
}

export type CableSizingResult = {
  designCurrentA: number
  sectionMm2: number
  correctedAmpacityA: number
  voltageDropV: number
  voltageDropPercent: number
  recommendedProtectionA: number
  correctionFactor: number
  assumptions: string[]
}

const SECTIONS = [1.5, 2.5, 4, 6, 10, 16, 25, 35, 50, 70, 95, 120, 150, 185, 240]
const BASE_AMPACITY: Record<InstallationMethod, number[]> = {
  tube: [14, 20, 26, 34, 46, 61, 80, 99, 119, 151, 182, 210, 240, 273, 321],
  trunking: [17, 24, 32, 41, 57, 76, 101, 125, 150, 190, 230, 265, 300, 340, 400],
  cableTray: [19, 27, 36, 46, 63, 84, 112, 138, 168, 213, 258, 298, 337, 382, 450],
  freeAir: [21, 30, 40, 52, 70, 94, 125, 155, 188, 238, 288, 333, 375, 425, 500],
}
const BREAKERS = [2, 4, 6, 10, 13, 16, 20, 25, 32, 40, 50, 63, 80, 100, 125, 160, 200, 250, 315, 400, 500]

function temperatureFactor(temperatureC: number) {
  if (temperatureC <= 25) return 1
  if (temperatureC <= 30) return 0.94
  if (temperatureC <= 35) return 0.87
  if (temperatureC <= 40) return 0.79
  if (temperatureC <= 45) return 0.71
  if (temperatureC <= 50) return 0.61
  return 0.5
}

function validateInput(input: CableSizingInput) {
  if (input.voltageV <= 0 || input.lengthM < 0) throw new Error('La tension doit être positive et la longueur ne peut pas être négative.')
  if (input.powerFactor <= 0 || input.powerFactor > 1) throw new Error('Le cos φ doit être compris entre 0 et 1.')
  if (input.efficiency <= 0 || input.efficiency > 1) throw new Error('Le rendement doit être compris entre 0 et 1.')
  if (input.inputMode === 'power' && (input.powerKw ?? 0) <= 0) throw new Error('La puissance doit être supérieure à zéro.')
  if (input.inputMode === 'current' && (input.currentA ?? 0) <= 0) throw new Error('Le courant doit être supérieur à zéro.')
}

export function calculateCableSizing(input: CableSizingInput): CableSizingResult {
  validateInput(input)
  const sqrt3 = Math.sqrt(3)
  const designCurrentA = input.inputMode === 'current'
    ? input.currentA!
    : (input.powerKw! * 1000) / (input.phaseSystem === 'three' ? sqrt3 * input.voltageV * input.powerFactor * input.efficiency : input.voltageV * input.powerFactor * input.efficiency)
  const correctionFactor = temperatureFactor(input.temperatureC)
  const conductorFactor = input.conductor === 'aluminium' ? 0.82 : 1
  const corrected = BASE_AMPACITY[input.installation].map((ampacity) => ampacity * correctionFactor * conductorFactor)
  const requiredCurrent = designCurrentA * 1.25
  const index = corrected.findIndex((ampacity) => ampacity >= requiredCurrent)
  const selectedIndex = index >= 0 ? index : corrected.length - 1
  const sectionMm2 = SECTIONS[selectedIndex]
  const resistivity = input.conductor === 'aluminium' ? 0.0282 : 0.0175
  const lengthMultiplier = input.phaseSystem === 'three' ? Math.sqrt(3) : 2
  const voltageDropV = (lengthMultiplier * input.lengthM * designCurrentA * resistivity) / sectionMm2
  const voltageDropPercent = (voltageDropV / input.voltageV) * 100
  const recommendedProtectionA = BREAKERS.find((breaker) => breaker >= designCurrentA && breaker <= corrected[selectedIndex]) ?? BREAKERS[BREAKERS.length - 1]
  return {
    designCurrentA,
    sectionMm2,
    correctedAmpacityA: corrected[selectedIndex],
    voltageDropV,
    voltageDropPercent,
    recommendedProtectionA,
    correctionFactor,
    assumptions: [
      'Dimensionnement thermique préliminaire avec Ib × 1,25.',
      'Ampacités indicatives à confirmer avec le tableau normatif et le nombre de conducteurs chargés.',
      'La chute de tension néglige la réactance et doit être vérifiée pour les grandes sections ou les câbles en parallèle.',
      'La protection doit respecter la coordination Ib ≤ In ≤ Iz et les exigences de court-circuit de l’installation.',
    ],
  }
}
