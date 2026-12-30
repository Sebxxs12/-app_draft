# Fase 4: Puente con el PC (lectura automática del draft)

Este puente permite que el iPhone reciba automáticamente los campeones elegidos y baneados desde tu PC por tu red Wi-Fi local.

## Reglas de Riot y registro

Antes de usar el puente con el cliente real de LoL:
1. Entra al [Riot Developer Portal](https://developer.riotgames.com/) e inicia sesión con tu cuenta de Riot.
2. Registra un producto de tipo **Personal** describiendo que es una herramienta personal de análisis previo a la partida que lee únicamente `/lol-champ-select/v1/session` (solo lectura).
3. Este puente **no** escribe en el cliente, **no** lee memoria, **no** automatiza acciones y **descarta todos los nombres e IDs de jugadores**.

## Probar primero con el simulador (sin abrir LoL)

1. Compila la app:
   ```bash
   npm run build
   ```
2. Inicia el puente en modo simulador:
   ```bash
   python bridge/server.py --simulate
   ```
3. La consola te mostrará una dirección como:
   `http://192.168.x.x:8765/?code=123456`
4. Abre esa dirección en Safari del iPhone (conectado al mismo Wi-Fi). Verás cómo los campeones y bans se actualizan solos cada 8 segundos.

## Uso con el cliente real de LoL

1. Abre League of Legends y entra a una partida de práctica con draft.
2. En el PC, ejecuta:
   ```bash
   python bridge/server.py
   ```
3. Abre la URL con el código en el iPhone. Si en algún momento Riot cambia la interfaz del cliente, puedes desactivar la sincronización y seguir usando el modo manual sin problemas.
