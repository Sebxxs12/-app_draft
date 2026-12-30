// Rutina de actualización para un parche nuevo en un solo comando:
// 1) Descarga campeones, objetos, runas y hechizos del último parche de Data Dragon.
// 2) Ejecuta las pruebas (incluyendo existencia de objetos/runas/hechizos en el parche).
// 3) Regenera docs/revision-fase-2.md.
// 4) Compila la app.
import { spawnSync } from 'node:child_process'

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const steps: [string, string[]][] = [
  ['Descargando datos del nuevo parche', ['run', 'update-data']],
  ['Verificando pruebas y existencia de objetos/runas', ['test']],
  ['Regenerando informe de revisión', ['run', 'review-report']],
  ['Compilando la app', ['run', 'build']],
]

for (const [label, args] of steps) {
  console.log(`\n==> ${label}...`)
  const res = spawnSync(npm, args, { stdio: 'inherit', shell: process.platform === 'win32' })
  if (res.status !== 0) {
    console.error(`\nFalló: ${label}. Revisa el error antes de publicar.`)
    process.exit(res.status ?? 1)
  }
}

console.log('\nParche actualizado y verificado. Puedes publicar con: npx vercel deploy --prod')
