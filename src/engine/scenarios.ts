import { emptyDraft, LANE_ORDER, type Draft } from '../draft/draft.ts'
import type { Role } from '../types.ts'

type Lane = Partial<Record<Role, string>>
export const mk = (ally: Lane, enemy: Lane, bans: string[] = []): Draft => {
  const d = emptyDraft()
  LANE_ORDER.forEach((r, i) => {
    d.ally[i] = ally[r] ?? null
    d.enemy[i] = enemy[r] ?? null
  })
  bans.forEach((b, i) => (d.bans[i] = b))
  return d
}
/** 10 drafts de ejemplo para que el jugador revise si las sugerencias le parecen razonables. */
export const SCENARIOS: { name: string; role: Role; draft: Draft; expectAnyOf: string[]; notFirst?: string[] }[] = [
  {
    name: '1. Aliados casi solo físicos: falta daño mágico',
    role: 'jungle',
    draft: mk({ top: 'Darius', mid: 'Zed', adc: 'Jinx', support: 'Leona' }, {}),
    expectAnyOf: ['Gwen', 'Chogath', 'Mordekaiser'],
    notFirst: ['MasterYi', 'Kayn'],
  },
  {
    name: '2. Aliados casi solo mágicos: falta daño físico',
    role: 'jungle',
    draft: mk({ top: 'Malphite', mid: 'Syndra', adc: 'Ahri', support: 'Soraka' }, {}),
    expectAnyOf: ['Kayn', 'Briar', 'XinZhao', 'MasterYi'],
    notFirst: ['Chogath', 'Gwen'],
  },
  {
    name: '3. Aliados sin frontal',
    role: 'jungle',
    draft: mk({ mid: 'Zed', adc: 'Jinx', support: 'Soraka', top: 'Yasuo' }, {}),
    expectAnyOf: ['Chogath', 'XinZhao', 'Shyvana'],
  },
  {
    name: '4. Rival con varios tanques',
    role: 'jungle',
    draft: mk({}, { top: 'Malphite', support: 'Leona', mid: 'Garen', adc: 'Ashe', jungle: 'Darius' }),
    expectAnyOf: ['Gwen', 'Chogath', 'MasterYi'],
  },
  {
    name: '5. Rival con asesinos',
    role: 'jungle',
    draft: mk({ top: 'Darius', adc: 'Jinx' }, { mid: 'Zed', top: 'Yasuo', adc: 'Vayne' }),
    expectAnyOf: ['Chogath', 'XinZhao', 'Shyvana', 'Briar'],
  },
  {
    name: '6. Un campeón baneado no se recomienda',
    role: 'jungle',
    draft: mk({}, {}, ['Gwen', 'Briar']),
    expectAnyOf: ['Kayn', 'Shyvana', 'Chogath', 'XinZhao'],
  },
  {
    name: '7. Draft vacío: manda el dominio',
    role: 'jungle',
    draft: mk({}, {}),
    expectAnyOf: ['Gwen'],
  },
  {
    name: '8. Top: aliados sin frontal',
    role: 'top',
    draft: mk({ jungle: 'MasterYi', mid: 'Syndra', adc: 'Jinx', support: 'Soraka' }, { top: 'Darius' }),
    expectAnyOf: ['Chogath', 'Mordekaiser'],
  },
  {
    name: '9. Soporte: falta control con mucho poke rival',
    role: 'support',
    draft: mk({ top: 'Garen', jungle: 'MasterYi', mid: 'Zed', adc: 'Vayne' }, { adc: 'Ashe', mid: 'Syndra', support: 'Thresh' }),
    expectAnyOf: ['Morgana', 'Lux'],
  },
  {
    name: '10. El rival ya eligió a Gwen: no se sugiere',
    role: 'top',
    draft: mk({}, { jungle: 'Gwen' }),
    expectAnyOf: ['Mordekaiser'],
  },
]

