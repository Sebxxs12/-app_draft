# Plan de desarrollo: asistente de draft para LoL

29 dic 2026 Â· @Sebastian

## Objetivo y alcance

Una web app para iPhone que analiza el draft de LoL (PC) y, antes de empezar la partida, propone campeÃ³n, runas, build y un plan de juego. Es para uso personal y se construye primero con entrada manual.

| Entra en la primera versiÃ³n | Queda para despuÃ©s | No se harÃ¡ |
| --- | --- | --- |
| Marcar aliados, enemigos y bans | Lectura automÃ¡tica del draft desde el PC | Ã“rdenes en vivo segÃºn el estado de la partida |
| 3 campeones sugeridos, con razones | EstadÃ­sticas propias por parche | Contar cooldowns o hechizos enemigos |
| Runas, hechizos y build con alternativas | MÃ¡s campeones en tu lista | Revelar nombres ocultos en champ select |
| Plan de partida por fases | Publicarla para otros jugadores | Leer la memoria del juego o automatizar acciones |

La tercera columna responde a las reglas de Riot: la app [no puede dictar decisiones del jugador](https://developer.riotgames.com/docs/lol) y todo producto para jugadores [debe registrarse](https://support-developer.riotgames.com/hc/en-us/articles/22698698001939-League-of-Legends) en su portal de desarrolladores.

Supuestos por confirmar: juegas en PC (no Wild Rift), tu rol y tu lista de campeones se eligen en los ajustes de la app, y el presupuesto es cero.

## Arquitectura, tecnologÃ­a y datos

Todo el cÃ¡lculo ocurre en el iPhone, sin servidor propio ni costo mensual.

![Diagram: La app del iPhone funciona sola; el PC solo envÃ­a el draft (arquitectura de la app)](images/chart-ad3941b55cb738c4.png)

+ Datos del parche Â· Data Dragon (Riot) Â· + tus etiquetas y reglas
+ Web app en el iPhone
  + Pantalla de draft (manual o automÃ¡tica)
  + Motor de recomendaciÃ³n
  + CampeÃ³n, runas, build y plan de partida
+ Puente en el PC (fase 4) (dashed) Â· Lee el draft del cliente Â· y sirve la app por wifi
+ Datos del parche â†’ Web app en el iPhone: archivos JSON
+ Puente en el PC (fase 4) â‡¢ Web app en el iPhone: wifi local
+ Pantalla de draft (manual o automÃ¡tica) â†’ Motor de recomendaciÃ³n
+ Motor de recomendaciÃ³n â†’ CampeÃ³n, runas, build y plan de partida

| Pieza | TecnologÃ­a | Motivo |
| --- | --- | --- |
| App | React, TypeScript y Vite, instalable como PWA | No requiere Mac ni App Store |
| Pruebas | Vitest | El agente verifica su propio trabajo |
| PublicaciÃ³n | GitHub Pages o Cloudflare Pages | Gratis para un proyecto personal |
| Actualizar datos | Script en Node | Descarga campeones, objetos y runas de cada parche |
| Puente (fase 4) | Python con un servidor web local | Lee `/lol-champ-select/v1/session` del cliente |

Tres detalles que el agente debe respetar:

- Una pÃ¡gina publicada con HTTPS no puede conectarse sin cifrado a tu PC. Por eso, en la fase 4 el puente sirve la app directamente en tu red local.
- La interfaz del cliente de LoL [no tiene soporte oficial](https://developer.riotgames.com/docs/lol) y puede cambiar. Debe quedar aislada en un solo mÃ³dulo, con el modo manual como respaldo.
- La clave de la API de Riot nunca va dentro de la app. La clave personal admite [20 solicitudes por segundo y 100 cada 2 minutos](https://developer.riotgames.com/docs/portal), asÃ­ que las estadÃ­sticas se calculan poco a poco en el PC.

## Motor de recomendaciÃ³n

La primera versiÃ³n usa reglas transparentes: cada sugerencia muestra por quÃ© aparece. Data Dragon aporta nombres, imÃ¡genes, objetos y runas. Los atributos tÃ¡cticos de cada campeÃ³n los mantienes tÃº en un archivo propio.

**Atributos por campeÃ³n:** roles, daÃ±o (fÃ­sico, mÃ¡gico o mixto), rango, resistencia, iniciaciÃ³n, control, curaciÃ³n, movilidad y momento fuerte (temprano, medio o tardÃ­o).

**Puntaje de cada candidato de tu lista, sobre 100 (pesos iniciales, a ajustar):**

| Criterio | Peso | Pregunta que responde |
| --- | --- | --- |
| Lo que le falta a tu equipo | 35 | Â¿Aporta iniciaciÃ³n, resistencia o el tipo de daÃ±o que falta? |
| Respuesta al rival | 30 | Â¿Sirve contra sus tanques, asesinos, curaciÃ³n o alcance? |
| Tu dominio | 25 | Â¿CuÃ¡nto lo juegas y te sientes cÃ³modo? |
| Enfrentamiento de lÃ­nea | 10 | Â¿QuÃ© tan favorable es contra el rival probable? |

**Runas y build:** cada campeÃ³n tiene una base y variantes con condiciÃ³n. Ejemplos: si el rival tiene mucha curaciÃ³n, incluir heridas graves; si tiene dos o mÃ¡s tanques, priorizar penetraciÃ³n; si casi todo su daÃ±o es de un tipo, sugerir la defensa correspondiente. Siempre se muestran al menos dos opciones.

**Plan de partida:** se genera antes de empezar, con cuatro bloques: lÃ­nea, juego medio, peleas de equipo y principal amenaza rival. No cambia segÃºn lo que ocurra en la partida.

Las reglas no miden quÃ© gana mÃ¡s en cada parche. Para eso, mÃ¡s adelante, se pueden sumar estadÃ­sticas de la API de Riot, mostrando siempre el nÃºmero de partidas detrÃ¡s de cada dato.

## Fases y tareas para el agente

Son seis fases y cada una termina en algo que puedes probar. Dale al agente una fase a la vez y no pases a la siguiente hasta cumplir el criterio.

### Fase 0: PreparaciÃ³n

- [x] Crear el repositorio y el proyecto base
- [x] Guardar este plan como `PLAN.md` y las reglas como `AGENTS.md`
- [ ] Publicar una pÃ¡gina de prueba y abrirla en el iPhone

**Listo cuando:** ves la pÃ¡gina desde la pantalla de inicio del iPhone.

```text
Lee PLAN.md y AGENTS.md. Ejecuta solo la Fase 0: crea un proyecto React + TypeScript + Vite como PWA, con Vitest, y prepara su publicaciÃ³n gratuita. ExplÃ­came paso a paso lo que yo deba hacer a mano.
```

### Fase 1: Datos y pantalla de draft

- [x] Script que descarga campeones, objetos y runas en espaÃ±ol desde Data Dragon
- [x] Pantalla con 5 aliados, 5 enemigos, bans, tu rol y bÃºsqueda rÃ¡pida
- [x] Ajustes con tu lista de campeones y tu dominio de cada uno

**Listo cuando:** registras un draft completo con una mano en menos de 30 segundos.

```text
Ejecuta la Fase 1 de PLAN.md. DiseÃ±a primero para iPhone vertical, con botones grandes. Guarda mis ajustes en el navegador. Agrega pruebas para el script de datos.
```

### Fase 2: Motor de recomendaciÃ³n

- [ ] Archivo de atributos, empezando por tus campeones y ampliando a todos
- [ ] Puntaje, top 3 y explicaciÃ³n de cada sugerencia
- [ ] Pruebas con al menos 10 drafts de ejemplo que tÃº revisas

**Listo cuando:** en 8 de esos 10 drafts las sugerencias te parecen razonables.

```text
Ejecuta la Fase 2 de PLAN.md. Implementa el motor como funciones puras, separado de la interfaz, con los pesos en un archivo de configuraciÃ³n. No inventes atributos de campeones: marca como "por revisar" los que no puedas verificar y entrÃ©game la lista.
```

### Fase 3: Runas, build y plan de partida

- [ ] Base y variantes por campeÃ³n para tu lista
- [ ] Reglas situacionales segÃºn la composiciÃ³n rival
- [ ] Plan por fases en una pantalla legible de un vistazo

**Listo cuando:** cambiar la composiciÃ³n rival cambia la recomendaciÃ³n y explica por quÃ©.

```text
Ejecuta la Fase 3 de PLAN.md. Usa solo objetos y runas que existan en los datos del parche actual y agrega una prueba que lo compruebe. Muestra siempre alternativas, nunca una orden Ãºnica.
```

### Fase 4: Puente con el PC

- [ ] Registrar el producto en el portal de Riot, indicando que usa la interfaz del cliente
- [ ] Programa en Python que lee el draft y lo envÃ­a a la app por wifi
- [ ] Ocultar nombres de jugadores y conservar el modo manual

**Listo cuando:** en una partida de prÃ¡ctica con draft, los campeones aparecen solos en el iPhone.

```text
Ejecuta la Fase 4 de PLAN.md. El puente solo lee datos de champ select: no escribe en el cliente, no lee memoria y no guarda nombres. Sirve la app en la red local con un cÃ³digo de acceso. Incluye un simulador para probar sin abrir el juego.
```

### Fase 5: EstadÃ­sticas y mantenimiento

- [ ] Recolector de partidas con la API de Riot, respetando los lÃ­mites
- [ ] Peso estadÃ­stico en el puntaje, con tamaÃ±o de muestra visible
- [ ] Rutina de actualizaciÃ³n en cada parche

**Listo cuando:** actualizas la app a un parche nuevo con un solo comando y una revisiÃ³n.

```text
Ejecuta la Fase 5 de PLAN.md. La clave de Riot va en una variable de entorno, nunca en el repositorio. Guarda el progreso para poder reanudar la recolecciÃ³n y no muestres estadÃ­sticas con muestras muy pequeÃ±as.
```

## CÃ³mo trabajar con el agente

Necesitas un agente que pueda crear archivos y ejecutar comandos, como Claude Code. Copia este texto en `AGENTS.md` (Claude Code lee `CLAUDE.md`):

```text
Proyecto: asistente de draft para LoL, web app para iPhone. Plan en PLAN.md.
- HÃ¡blame en espaÃ±ol y explica sin jerga lo que yo deba hacer.
- Trabaja solo en la fase que te pida. Antes de programar, resume tu enfoque.
- Al terminar, ejecuta las pruebas y la compilaciÃ³n y dime el resultado.
- No inventes datos del juego ni endpoints: verifÃ­calos en la documentaciÃ³n o en Data Dragon.
- Reglas de Riot: sin Ã³rdenes en vivo, sin contar cooldowns enemigos, sin revelar nombres, sin leer memoria ni automatizar acciones.
- Nunca guardes claves en el repositorio.
- Haz un commit por tarea terminada y actualiza las casillas de PLAN.md.
```

**Tu parte en cada fase:** probar en el iPhone, describir lo que falla (con captura de pantalla) y aprobar antes de continuar. El criterio de juego lo pones tÃº, sobre todo en atributos y builds.

## Riesgos

| Riesgo | QuÃ© hacer |
| --- | --- |
| Un parche cambia objetos o runas | Actualizar datos y ejecutar la prueba de existencia |
| Cambia la interfaz del cliente | Usar el modo manual mientras se corrige el puente |
| Recomendaciones flojas | Ajustar pesos con tus drafts de ejemplo |
| Riot cambia sus polÃ­ticas | Revisarlas antes de la fase 4 y antes de compartir la app |
| El agente da algo por hecho | Exigir pruebas y verificaciÃ³n en el iPhone |

**Primer paso:** confirma tu rol y de 5 a 10 campeones, y entrega la Fase 0 al agente.

