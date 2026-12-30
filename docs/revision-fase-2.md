# Revisión de la Fase 2 (generado con `npm run review-report`)

## 1. Atributos por revisar

Escala 0-3. Todos los valores son una primera estimación: corrígelos en `src/engine/attributes.ts` y cambia `reviewed` a `true` cuando los apruebes.

| Campeón | Roles | Daño | Alcance | Resist. | Inic. | Control | Cura | Movil. | Fuerte | Vs tanques | Asesino | Revisado |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Gwen | jungle/mid/top | magic | cuerpo a cuerpo | 1 | 1 | 1 | 2 | 1 | late | 3 | no | ⏳ por revisar |
| Kayn | jungle | physical | cuerpo a cuerpo | 1 | 2 | 1 | 1 | 3 | mid | 2 | sí | ⏳ por revisar |
| Briar | jungle | physical | cuerpo a cuerpo | 1 | 3 | 2 | 3 | 2 | mid | 1 | no | ⏳ por revisar |
| Shyvana | jungle | mixed | cuerpo a cuerpo | 2 | 1 | 1 | 1 | 2 | mid | 1 | no | ⏳ por revisar |
| Lux | support/mid | magic | largo | 0 | 0 | 3 | 0 | 0 | mid | 1 | no | ⏳ por revisar |
| Morgana | support/mid | magic | largo | 0 | 1 | 3 | 0 | 0 | mid | 1 | no | ⏳ por revisar |
| XinZhao | jungle/mid | physical | cuerpo a cuerpo | 2 | 2 | 2 | 1 | 2 | early | 1 | no | ⏳ por revisar |
| Chogath | top/jungle/mid | magic | cuerpo a cuerpo | 3 | 1 | 3 | 1 | 0 | late | 3 | no | ⏳ por revisar |
| MasterYi | jungle | physical | cuerpo a cuerpo | 0 | 0 | 0 | 2 | 3 | late | 3 | sí | ⏳ por revisar |
| Mordekaiser | top/jungle | magic | cuerpo a cuerpo | 2 | 2 | 2 | 1 | 0 | mid | 2 | no | ⏳ por revisar |
| Darius | top | physical | cuerpo a cuerpo | 2 | 2 | 1 | 1 | 1 | early | 2 | no | ⏳ por revisar |
| Garen | top | physical | cuerpo a cuerpo | 2 | 1 | 1 | 2 | 1 | early | 2 | no | ⏳ por revisar |
| Malphite | top/support | magic | cuerpo a cuerpo | 3 | 3 | 3 | 0 | 1 | mid | 1 | no | ⏳ por revisar |
| Zed | mid | physical | cuerpo a cuerpo | 0 | 1 | 0 | 0 | 3 | mid | 1 | sí | ⏳ por revisar |
| Yasuo | mid | physical | cuerpo a cuerpo | 0 | 1 | 1 | 1 | 3 | late | 2 | no | ⏳ por revisar |
| Ahri | mid | magic | largo | 0 | 1 | 1 | 0 | 3 | mid | 1 | no | ⏳ por revisar |
| Syndra | mid | magic | largo | 0 | 0 | 2 | 0 | 1 | mid | 1 | no | ⏳ por revisar |
| Jinx | adc | physical | largo | 0 | 0 | 1 | 0 | 1 | late | 3 | no | ⏳ por revisar |
| Vayne | adc | physical | largo | 0 | 0 | 1 | 0 | 3 | late | 3 | no | ⏳ por revisar |
| Ashe | adc | physical | largo | 0 | 1 | 3 | 0 | 1 | mid | 1 | no | ⏳ por revisar |
| Leona | support | magic | cuerpo a cuerpo | 3 | 3 | 3 | 0 | 1 | early | 1 | no | ⏳ por revisar |
| Thresh | support | magic | largo | 1 | 2 | 3 | 0 | 1 | mid | 0 | no | ⏳ por revisar |
| Soraka | support | magic | largo | 0 | 0 | 1 | 3 | 1 | late | 0 | no | ⏳ por revisar |

Los campeones que no están en esta tabla usan una estimación automática (`derived`) a partir de las etiquetas de Data Dragon; también están **por revisar**.

## 2. Los 10 drafts de ejemplo

Criterio de la Fase 2: en 8 de 10 las sugerencias deben parecerte razonables.

### 1. Aliados casi solo físicos: falta daño mágico

- Tu rol: **jungle**
- Aliados: top: Darius, mid: Zed, adc: Jinx, support: Leona
- Enemigos: —
- Bans: —

1. **Gwen** (80/100): tu equipo casi no tiene daño mágico y aporta ese tipo de daño; lo dominas bien (5/5)
2. **Chogath** (70/100): tu equipo casi no tiene daño mágico y aporta ese tipo de daño
3. **Mordekaiser** (65/100): tu equipo casi no tiene daño mágico y aporta ese tipo de daño

¿Razonable? ☐ sí ☐ no. Comentario: 

### 2. Aliados casi solo mágicos: falta daño físico

- Tu rol: **jungle**
- Aliados: top: Malphite, mid: Syndra, adc: Ahri, support: Soraka
- Enemigos: —
- Bans: —

1. **Kayn** (75/100): tu equipo casi no tiene daño físico y aporta ese tipo de daño; lo dominas bien (4/5)
2. **Briar** (75/100): tu equipo casi no tiene daño físico y aporta ese tipo de daño; lo dominas bien (4/5)
3. **XinZhao** (70/100): tu equipo casi no tiene daño físico y aporta ese tipo de daño

¿Razonable? ☐ sí ☐ no. Comentario: 

### 3. Aliados sin frontal

- Tu rol: **jungle**
- Aliados: top: Yasuo, mid: Zed, adc: Jinx, support: Soraka
- Enemigos: —
- Bans: —

1. **Chogath** (66.6/100): a tu equipo le falta resistencia e iniciación y aporta ambas; a tu equipo le falta control de masas y aporta bastante; tu equipo casi no tiene daño mágico y aporta ese tipo de daño
2. **Gwen** (64.2/100): tu equipo casi no tiene daño mágico y aporta ese tipo de daño; lo dominas bien (5/5)
3. **Briar** (59.1/100): a tu equipo le falta resistencia e iniciación y aporta ambas; a tu equipo le falta control de masas y aporta bastante; lo dominas bien (4/5)

¿Razonable? ☐ sí ☐ no. Comentario: 

### 4. Rival con varios tanques

- Tu rol: **jungle**
- Aliados: —
- Enemigos: top: Malphite, jungle: Darius, mid: Garen, adc: Ashe, support: Leona
- Bans: —

1. **Gwen** (66.8/100): el rival tiene varios tanques y hace buen daño contra ellos; lo dominas bien (5/5)
2. **Kayn** (60.2/100): el rival tiene varios tanques y hace buen daño contra ellos; lo dominas bien (4/5)
3. **Chogath** (55.2/100): el rival tiene varios tanques y hace buen daño contra ellos

¿Razonable? ☐ sí ☐ no. Comentario: 

### 5. Rival con asesinos

- Tu rol: **jungle**
- Aliados: top: Darius, adc: Jinx
- Enemigos: top: Yasuo, mid: Zed, adc: Vayne
- Bans: —

1. **Chogath** (71.6/100): a tu equipo le falta control de masas y aporta bastante; tu equipo casi no tiene daño mágico y aporta ese tipo de daño; el rival tiene asesinos y aguanta o frena bien sus entradas
2. **Gwen** (70/100): tu equipo casi no tiene daño mágico y aporta ese tipo de daño; lo dominas bien (5/5)
3. **Mordekaiser** (62.7/100): a tu equipo le falta control de masas y aporta bastante; tu equipo casi no tiene daño mágico y aporta ese tipo de daño; el rival tiene asesinos y aguanta o frena bien sus entradas

¿Razonable? ☐ sí ☐ no. Comentario: 

### 6. Un campeón baneado no se recomienda

- Tu rol: **jungle**
- Aliados: —
- Enemigos: —
- Bans: Gwen, Briar

1. **Kayn** (57.5/100): lo dominas bien (4/5)
2. **Shyvana** (57.5/100): lo dominas bien (4/5)
3. **XinZhao** (52.5/100): opción sólida para tu lista (XinZhao), sin necesidades fuertes del draft

¿Razonable? ☐ sí ☐ no. Comentario: 

### 7. Draft vacío: manda el dominio

- Tu rol: **jungle**
- Aliados: —
- Enemigos: —
- Bans: —

1. **Gwen** (62.5/100): lo dominas bien (5/5)
2. **Kayn** (57.5/100): lo dominas bien (4/5)
3. **Briar** (57.5/100): lo dominas bien (4/5)

¿Razonable? ☐ sí ☐ no. Comentario: 

### 8. Top: aliados sin frontal

- Tu rol: **top**
- Aliados: jungle: MasterYi, mid: Syndra, adc: Jinx, support: Soraka
- Enemigos: top: Darius
- Bans: —

1. **Gwen** (67/100): el rival tiene varios tanques y hace buen daño contra ellos; lo dominas bien (5/5)
2. **Mordekaiser** (59.3/100): a tu equipo le falta resistencia e iniciación y aporta ambas; el rival tiene varios tanques y hace buen daño contra ellos
3. **Chogath** (71/100) *(fuera de tu rol habitual)*: a tu equipo le falta resistencia e iniciación y aporta ambas; el rival tiene varios tanques y hace buen daño contra ellos

¿Razonable? ☐ sí ☐ no. Comentario: 

### 9. Soporte: falta control con mucho poke rival

- Tu rol: **support**
- Aliados: top: Garen, jungle: MasterYi, mid: Zed, adc: Vayne
- Enemigos: mid: Syndra, adc: Ashe, support: Thresh
- Bans: —

1. **Lux** (60/100): a tu equipo le falta control de masas y aporta bastante; tu equipo casi no tiene daño mágico y aporta ese tipo de daño; lo dominas bien (4/5)
2. **Morgana** (55/100): a tu equipo le falta control de masas y aporta bastante; tu equipo casi no tiene daño mágico y aporta ese tipo de daño
3. **Gwen** (64.7/100) *(fuera de tu rol habitual)*: tu equipo casi no tiene daño mágico y aporta ese tipo de daño; lo dominas bien (5/5)

¿Razonable? ☐ sí ☐ no. Comentario: 

### 10. El rival ya eligió a Gwen: no se sugiere

- Tu rol: **top**
- Aliados: —
- Enemigos: jungle: Gwen
- Bans: —

1. **Mordekaiser** (44.5/100): opción sólida para tu lista (Mordekaiser), sin necesidades fuertes del draft
2. **Kayn** (54.5/100) *(fuera de tu rol habitual)*: lo dominas bien (4/5)
3. **Briar** (54.5/100) *(fuera de tu rol habitual)*: lo dominas bien (4/5)

¿Razonable? ☐ sí ☐ no. Comentario: 
