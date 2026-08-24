export type EnergyQualityInput = {
  voltageV: number
  currentA: number
  powerFactor: number
  frequencyHz: number
  thdPercent?: number
  phaseVoltagesV?: number[]
}

export type EnergyQualityResult = {
  apparentPowerVA: number
  activePowerW: number
  reactivePowerVar: number
  voltageUnbalancePercent?: number
  warnings: string[]
}

export function calculateEnergyQuality(input: EnergyQualityInput): EnergyQualityResult {
  if (input.voltageV <= 0 || input.currentA < 0) throw new Error('La tension doit être positive et le courant ne peut pas être négatif.')
  if (input.powerFactor < 0 || input.powerFactor > 1) throw new Error('Le cos φ doit être compris entre 0 et 1.')
  const apparentPowerVA = input.voltageV * input.currentA
  const activePowerW = apparentPowerVA * input.powerFactor
  const reactivePowerVar = apparentPowerVA * Math.sqrt(Math.max(0, 1 - input.powerFactor ** 2))
  const average = input.phaseVoltagesV?.length ? input.phaseVoltagesV.reduce((sum, value) => sum + value, 0) / input.phaseVoltagesV.length : undefined
  const voltageUnbalancePercent = average && input.phaseVoltagesV ? (Math.max(...input.phaseVoltagesV.map((value) => Math.abs(value - average))) / average) * 100 : undefined
  const warnings: string[] = []
  if (input.frequencyHz < 49 || input.frequencyHz > 51) warnings.push('Fréquence hors de la plage indicative 49–51 Hz.')
  if ((input.thdPercent ?? 0) > 8) warnings.push('THD élevée : analyser les charges non linéaires et l’échauffement.')
  if ((voltageUnbalancePercent ?? 0) > 2) warnings.push('Déséquilibre de tension supérieur à 2 % : rechercher une mauvaise répartition des charges.')
  return { apparentPowerVA, activePowerW, reactivePowerVar, voltageUnbalancePercent, warnings }
}
