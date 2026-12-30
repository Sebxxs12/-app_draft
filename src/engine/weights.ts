/** Pesos del puntaje (suman 100). Ajustables sin tocar la logica. */
export const WEIGHTS = { need: 35, counter: 30, mastery: 25, lane: 10, stats: 0 }

/** Cuando hay estadisticas confiables se reparte parte del peso hacia ellas. */
export const WEIGHTS_WITH_STATS = { need: 30, counter: 25, mastery: 20, lane: 10, stats: 15 }

/** Partidas minimas para usar una estadistica; con menos se ignora. */
export const MIN_SAMPLE = 100

export type Weights = typeof WEIGHTS
