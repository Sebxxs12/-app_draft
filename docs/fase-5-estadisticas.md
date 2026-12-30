# Fase 5: Estadísticas con la API de Riot y rutina de parche

## 1. Recolectar estadísticas propias por parche

La clave de Riot **nunca** se guarda en el repositorio; se pasa por variable de entorno.

En Windows PowerShell:
```powershell
$env:RIOT_API_KEY="RGAPI-tu-clave-aqui"
npm run collect-stats -- --region=la1 --routing=americas --max-matches=200
```

- Respeta los límites de la clave personal (20 req/s y 100 req/2 min) y atiende respuestas `429 Retry-After`.
- Guarda el progreso en `.cache/stats-progress.json` (ignorado por Git) para poder detener y reanudar sin repetir partidas.
- Solo publica campeones/roles con al menos **100 partidas** (`MIN_SAMPLE` en `src/engine/weights.ts`), mostrando siempre el número de partidas junto al porcentaje de victorias.

## 2. Actualizar la app cuando sale un parche nuevo

Ejecuta un solo comando:
```bash
npm run update-patch
```
Esto descarga los datos nuevos de Data Dragon, verifica que todos los objetos, runas y hechizos de tus builds sigan existiendo, regenera `docs/revision-fase-2.md` y compila la app. Si todo pasa, publica con `npx vercel deploy --prod`.
