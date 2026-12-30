import type { Role } from '../types.ts'
import type { Attributes } from './attributes.ts'

export type PlanBlock = { title: string; text: string }
export type GamePlan = { lane: PlanBlock; mid: PlanBlock; teamfight: PlanBlock; threat: PlanBlock }

type Named = { name: string; attrs: Attributes }

export type PlanInput = {
  role: Role
  me: Named
  allies: Named[]
  enemies: Named[]
  rival?: Named // rival probable de linea
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

/**
 * Plan de partida PREVIO al inicio. Se genera una sola vez a partir del draft y no
 * reacciona al estado de la partida. Son sugerencias, nunca ordenes.
 */
export function buildPlan(i: PlanInput): GamePlan {
  const { me, allies, enemies, rival, role } = i
  const a = me.attrs

  // --- Linea / inicio ---
  const lane: string[] = []
  if (role === 'jungle') {
    lane.push(
      a.power === 'early'
        ? 'Tu mejor momento es el inicio: considera buscar ventaja temprana y presionar los primeros objetivos.'
        : a.power === 'late'
          ? 'Tu fuerza llega más tarde: considera farmear con seguridad y evitar peleas innecesarias al principio.'
          : 'Tienes un ritmo equilibrado: considera adaptarte a las líneas que tengan ventaja.',
    )
    const early = allies.filter((x) => x.attrs.power === 'early').length
    if (early >= 2) lane.push('Varios aliados son fuertes al inicio: puedes considerar ayudarlos para aprovechar eso.')
  } else if (rival) {
    lane.push(
      a.ranged && !rival.attrs.ranged
        ? `Tienes más alcance que ${rival.name}: considera hostigar sin dejar que se acerque.`
        : !a.ranged && rival.attrs.ranged
          ? `${rival.name} tiene más alcance: considera jugar cerca de tus minions y buscar acercarte en momentos seguros.`
          : `Enfrentas a ${rival.name} con un alcance similar: considera jugar por posición y por oleadas.`,
    )
    if (rival.attrs.power === 'early' && a.power !== 'early') lane.push(`${rival.name} es fuerte al inicio: considera jugar seguro hasta nivelar.`)
    else if (a.power === 'early' && rival.attrs.power !== 'early') lane.push('Tú eres más fuerte al inicio: considera aprovecharlo para ganar ventaja.')
  } else {
    lane.push('Aún no se conoce a tu rival de línea: elige una postura prudente hasta verlo.')
  }

  // --- Juego medio ---
  const mid: string[] = []
  const teamInit = sum(allies.map((x) => x.attrs.initiation)) + a.initiation
  const teamControl = sum(allies.map((x) => x.attrs.control)) + a.control
  if (teamInit <= 3) mid.push('Tu equipo tiene poca iniciación: considera esperar errores rivales antes de pelear y mantenerte agrupado.')
  else mid.push('Tu equipo tiene buena iniciación: considera forzar peleas en los objetivos.')
  if (teamControl <= 3) mid.push('Hay poco control de masas: busca peleas con visión y posición favorable.')
  const lateAllies = allies.filter((x) => x.attrs.power === 'late').length
  const earlyEnemies = enemies.filter((x) => x.attrs.power === 'early').length
  if (lateAllies >= 2 && earlyEnemies >= 2) mid.push('Su equipo es más fuerte al inicio y el tuyo al final: considera extender la partida sin regalar objetivos.')

  // --- Peleas de equipo ---
  const fight: string[] = []
  if (a.assassin) fight.push('Considera flanquear y buscar al objetivo más frágil cuando las habilidades de control rival ya se hayan usado.')
  else if (a.tank >= 2) fight.push('Eres de los más resistentes: considera abrir la pelea o proteger a los que hacen daño.')
  else if (a.ranged) fight.push('Considera dañar desde atrás y cuidar tu posición frente a los que se te acerquen.')
  else fight.push('Considera entrar cuando el frente esté ocupado y apuntar al daño de sus carries.')
  const carries = allies.filter((x) => x.attrs.tank === 0 && x.attrs.damage !== undefined && x.attrs.ranged)
  if (carries.length && a.control >= 2) fight.push(`Tu control puede proteger a ${carries[0].name}: considera guardarlo para quien intente alcanzarlo.`)

  // --- Principal amenaza rival ---
  let threat = 'Aún no hay rivales elegidos: cuando estén, aquí verás su principal amenaza.'
  if (enemies.length) {
    const score = (x: Named) => (x.attrs.assassin ? 3 : 0) + x.attrs.mobility + x.attrs.control + x.attrs.shred
    const top = [...enemies].sort((p, q) => score(q) - score(p))[0]
    const why = top.attrs.assassin
      ? 'puede alcanzar a tus carries con rapidez'
      : top.attrs.control >= 3
        ? 'tiene mucho control de masas'
        : top.attrs.shred >= 3
          ? 'castiga bien a los objetivos resistentes'
          : 'es su pieza más peligrosa según los atributos'
    const tip = top.attrs.assassin
      ? 'Considera mantenerte cerca de tus aliados y priorizar visión.'
      : top.attrs.control >= 3
        ? 'Considera guardar una opción para liberarte de su control en las peleas decisivas.'
        : 'Considera mantener distancia de seguridad o apoyarte en tu equipo.'
    threat = `${top.name}: ${why}. ${tip}`
  }

  return {
    lane: { title: 'Línea / inicio', text: lane.join(' ') },
    mid: { title: 'Juego medio', text: mid.join(' ') },
    teamfight: { title: 'Peleas de equipo', text: fight.join(' ') },
    threat: { title: 'Principal amenaza rival', text: threat },
  }
}
