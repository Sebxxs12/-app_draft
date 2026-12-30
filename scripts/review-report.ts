// Genera docs/revision-fase-2.md: atributos "por revisar" y resultado de los 10 drafts de ejemplo.
// Uso: npm run review-report
import { mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { LANE_ORDER } from '../src/draft/draft.ts'
import { MANUAL_ATTRIBUTES } from '../src/engine/attributes.ts'
import { recommend } from '../src/engine/recommend.ts'
import { SCENARIOS } from '../src/engine/scenarios.ts'
import { DEFAULT_SETTINGS } from '../src/settings/settings.ts'

const out = fileURLToPath(new URL('../docs/revision-fase-2.md', import.meta.url))
const lines: string[] = []
lines.push('# Revisión de la Fase 2 (generado con `npm run review-report`)', '')
lines.push('## 1. Atributos por revisar', '')
lines.push('Escala 0-3. Todos los valores son una primera estimación: corrígelos en `src/engine/attributes.ts` y cambia `reviewed` a `true` cuando los apruebes.', '')
lines.push('| Campeón | Roles | Daño | Alcance | Resist. | Inic. | Control | Cura | Movil. | Fuerte | Vs tanques | Asesino | Revisado |')
lines.push('|---|---|---|---|---|---|---|---|---|---|---|---|---|')
for (const [id, a] of Object.entries(MANUAL_ATTRIBUTES)) {
  lines.push(
    `| ${id} | ${a.roles.join('/')} | ${a.damage} | ${a.ranged ? 'largo' : 'cuerpo a cuerpo'} | ${a.tank} | ${a.initiation} | ${a.control} | ${a.healing} | ${a.mobility} | ${a.power} | ${a.shred} | ${a.assassin ? 'sí' : 'no'} | ${a.reviewed ? '✅' : '⏳ por revisar'} |`,
  )
}
lines.push('', 'Los campeones que no están en esta tabla usan una estimación automática (`derived`) a partir de las etiquetas de Data Dragon; también están **por revisar**.', '')
lines.push('## 2. Los 10 drafts de ejemplo', '', 'Criterio de la Fase 2: en 8 de 10 las sugerencias deben parecerte razonables.', '')
for (const s of SCENARIOS) {
  const fmt = (xs: (string | null)[]) => LANE_ORDER.map((r, i) => (xs[i] ? `${r}: ${xs[i]}` : null)).filter(Boolean).join(', ') || '—'
  lines.push(`### ${s.name}`, '', `- Tu rol: **${s.role}**`, `- Aliados: ${fmt(s.draft.ally)}`, `- Enemigos: ${fmt(s.draft.enemy)}`, `- Bans: ${s.draft.bans.filter(Boolean).join(', ') || '—'}`, '')
  const r = recommend({ role: s.role, draft: s.draft, settings: DEFAULT_SETTINGS, attrOf: (id) => MANUAL_ATTRIBUTES[id] })
  r.forEach((x, i) => lines.push(`${i + 1}. **${x.championId}** (${x.total}/100)${x.outOfRole ? ' *(fuera de tu rol habitual)*' : ''}: ${x.reasons.join('; ')}`))
  lines.push('', '¿Razonable? ☐ sí ☐ no. Comentario: ', '')
}
await mkdir(fileURLToPath(new URL('../docs', import.meta.url)), { recursive: true })
await writeFile(out, lines.join('\n'), 'utf8')
console.log('Escrito', out)
