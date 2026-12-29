# CRONOCOMIC MANGA — Manifiesto Documental de Investigación (Nueva Expansión · Bloque 1.0)

**Alcance:** 18 propuestas editoriales distribuidas en 4 nuevas franquicias (**Mushoku Tensei**: 5 · **Bleach**: 5 · **Black Clover**: 5 · **Solo Leveling**: 3).  
**Estado operativo:** Staging documental aislado — **15 cartas fechadas** en `server/data/mangaExpansionBlock1Dated15.ts` + **3 propuestas pendientes de datación** en `server/data/mangaExpansionBlock1Pending3.ts`.  
**Estado de producción:** El mazo activo de 72 cartas (`server/data/mangaCards.ts` / `server/data/catalogRegistry.ts`) y el catálogo candidato integrado de 100 cartas (`server/data/mangaCardsCandidate100.ts`) permanecen **intactos e inalterados**. No se han generado ilustraciones todavía (`artworkPath: null`).

---

## 1. Marco cronológico obligatorio (Corrección Cronológica 1.0)

1. **`year` es la única fuente de verdad numérica** para ordenar las cartas en el motor de CRONOCOMIC.
2. **Prohibida toda normalización artificial:** no se usa `gameYear`, no existen anclas de conversión ni equivalencias entre calendarios ficticios y años gregorianos.
3. **Prohibido usar fechas de estreno o publicación** como sustituto de fechas internas de la trama.
4. **Empates numéricos válidos:** los acontecimientos que comparten año numérico (por ejemplo, Mushoku Tensei `417`, Bleach `2001` y `2003`, Black Clover `1632` y `1633`) constituyen empates legítimos admitidos por `validateChronologicalPlacement`.
5. **Separación estricta de registros sin año absoluto defendible:** las 3 propuestas de **Solo Leveling** carecen de año absoluto canónico, permanecen con `year: null` fuera del catálogo tipado de juego y **no** vuelven nullable el campo `year: number` de producción.

---

## 2. Resumen ejecutivo de las 18 propuestas

| # | Franquicia | `id` | `illustrationId` | Año (`year`) | Calendario | Certeza / Naturaleza de la datación | Estado en staging |
|---:|---|---|---|---:|---|---|---|
| 1 | Mushoku Tensei | `mushoku_rudeus_born` | `manga_mushoku_rudeus_born` | `407` | `mushoku_armored_dragon_era` | `exacta` · Fecha oficial explícita | Fechada (15) · arte pendiente |
| 2 | Mushoku Tensei | `mushoku_displacement_incident` | `manga_mushoku_displacement_incident` | `417` | `mushoku_armored_dragon_era` | `exacta` · Fecha oficial explícita | Fechada (15) · arte pendiente |
| 3 | Mushoku Tensei | `mushoku_ruquag_mercenary_band` | `manga_mushoku_ruquag_mercenary_band` | `417` | `mushoku_armored_dragon_era` | `exacta` · Fecha oficial explícita | Fechada (15) · arte pendiente |
| 4 | Mushoku Tensei | `mushoku_magic_university_graduation` | `manga_mushoku_magic_university_graduation` | `419` | `mushoku_armored_dragon_era` | `exacta` · Fecha oficial explícita | Fechada (15) · arte pendiente |
| 5 | Mushoku Tensei | `mushoku_biheiril_seventh_power` | `manga_mushoku_biheiril_seventh_power` | `430` | `mushoku_armored_dragon_era` | `exacta` · Fecha oficial explícita | Fechada (15) · arte pendiente |
| 6 | Bleach | `bleach_ichigo_shinigami_powers` | `manga_bleach_ichigo_shinigami_powers` | `2001` | `gregorian_reconstructed` | `aproximada` · Reconstrucción secundaria | Fechada (15) · arte pendiente |
| 7 | Bleach | `bleach_rescue_rukia` | `manga_bleach_rescue_rukia` | `2001` | `gregorian_reconstructed` | `aproximada` · Reconstrucción secundaria | Fechada (15) · arte pendiente |
| 8 | Bleach | `bleach_aizen_defeat` | `manga_bleach_aizen_defeat` | `2001` | `gregorian_reconstructed` | `aproximada` · Reconstrucción secundaria | Fechada (15) · arte pendiente |
| 9 | Bleach | `bleach_fullbring_restored` | `manga_bleach_fullbring_restored` | `2003` | `gregorian_reconstructed` | `aproximada` · Reconstrucción secundaria | Fechada (15) · arte pendiente |
| 10 | Bleach | `bleach_wandenreich_invasion` | `manga_bleach_wandenreich_invasion` | `2003` | `gregorian_reconstructed` | `aproximada` · Reconstrucción secundaria | Fechada (15) · arte pendiente |
| 11 | Black Clover | `black_clover_five_leaf_grimoire` | `manga_black_clover_five_leaf_grimoire` | `1632` | `black_clover_reconstructed` | `aproximada` · Reconstrucción secundaria (no oficial, no gregoriana) | Fechada (15) · arte pendiente |
| 12 | Black Clover | `black_clover_joins_black_bulls` | `manga_black_clover_joins_black_bulls` | `1632` | `black_clover_reconstructed` | `aproximada` · Reconstrucción secundaria (no oficial, no gregoriana) | Fechada (15) · arte pendiente |
| 13 | Black Clover | `black_clover_dungeon_mars_defeat` | `manga_black_clover_dungeon_mars_defeat` | `1632` | `black_clover_reconstructed` | `aproximada` · Reconstrucción secundaria (no oficial, no gregoriana) | Fechada (15) · arte pendiente |
| 14 | Black Clover | `black_clover_royal_knights_selection` | `manga_black_clover_royal_knights_selection` | `1633` | `black_clover_reconstructed` | `aproximada` · Reconstrucción secundaria (no oficial, no gregoriana) | Fechada (15) · arte pendiente |
| 15 | Black Clover | `black_clover_elf_reincarnation_crisis` | `manga_black_clover_elf_reincarnation_crisis` | `1633` | `black_clover_reconstructed` | `aproximada` · Reconstrucción secundaria (no oficial, no gregoriana) | Fechada (15) · arte pendiente |
| 16 | Solo Leveling | `solo_leveling_double_dungeon` | `manga_solo_leveling_double_dungeon` | `PENDIENTE` | `null` | `año_absoluto_no_disponible` | Pendiente (3) · fuera de catálogo de juego |
| 17 | Solo Leveling | `solo_leveling_shadow_monarch_class` | `manga_solo_leveling_shadow_monarch_class` | `PENDIENTE` | `null` | `año_absoluto_no_disponible` | Pendiente (3) · fuera de catálogo de juego |
| 18 | Solo Leveling | `solo_leveling_jeju_ant_king` | `manga_solo_leveling_jeju_ant_king` | `PENDIENTE` | `null` | `año_absoluto_no_disponible` | Pendiente (3) · fuera de catálogo de juego |

---

## 3. Fichas documentales completas (10 puntos obligatorios por acontecimiento)

---

### A. MUSHOKU TENSEI — 5 CARTAS (Armored Dragon Era · Fechas oficiales explícitas)

#### 1. Nacimiento de Rudeus Greyrat
1. **Nombre del acontecimiento:** Nacimiento de Rudeus Greyrat en la aldea de Buena, región de Fittoa.
2. **Identificadores:** `id`: `mushoku_rudeus_born` · `illustrationId`: `manga_mushoku_rudeus_born`
3. **Continuidad exacta:** Novela ligera original de *Mushoku Tensei: Jobless Reincarnation* (Rifujin na Magonote).
4. **Año o estado pendiente:** `407` (Armored Dragon Era 407).
5. **Calendario:** `mushoku_armored_dragon_era` — Armored Dragon Era.
6. **Nivel de certeza:** `exacta` (`dateApproximate: false`) — **Fecha oficial explícita** (impresa en el perfil biográfico oficial del volumen 26 de la novela ligera).
7. **Fuente principal del acontecimiento:** *Mushoku Tensei: Jobless Reincarnation*, Vol. 26, p. 136 — https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/
8. **Fuente de la datación:** Perfil biográfico oficial de Rudeus Greyrat en *Mushoku Tensei*, Vol. 26 (pp. 136 y 147) — https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/ y https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/
9. **Justificación de la fecha:** El volumen 26 recoge la cronología biográfica oficial de Rudeus Greyrat e indica literalmente su nacimiento en la aldea de Buena en el año 407 de la Armored Dragon Era.
10. **Observaciones sobre ambigüedades y contradicciones:** Sin ambigüedad en la novela ligera original. Las adaptaciones anime y manga suelen omitir el calendario impreso, por lo que la novela ligera actúa como continuidad canónica primaria.

#### 2. Incidente de Teletransportación de Fittoa
1. **Nombre del acontecimiento:** Incidente de Teletransportación que desplaza a Rudeus y Eris al Continente Demoníaco.
2. **Identificadores:** `id`: `mushoku_displacement_incident` · `illustrationId`: `manga_mushoku_displacement_incident`
3. **Continuidad exacta:** Novela ligera original de *Mushoku Tensei: Jobless Reincarnation* (Rifujin na Magonote).
4. **Año o estado pendiente:** `417` (Armored Dragon Era 417).
5. **Calendario:** `mushoku_armored_dragon_era` — Armored Dragon Era.
6. **Nivel de certeza:** `exacta` (`dateApproximate: false`) — **Fecha oficial explícita**.
7. **Fuente principal del acontecimiento:** *Mushoku Tensei: Jobless Reincarnation*, Vol. 26, p. 136 — https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/
8. **Fuente de la datación:** Perfil biográfico oficial de Rudeus Greyrat en *Mushoku Tensei*, Vol. 26 (pp. 136 y 147) — https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/
9. **Justificación de la fecha:** El perfil biográfico oficial consigna el Desastre de Mana / Incidente de Teletransportación de Fittoa en el año 417 de la Armored Dragon Era, coincidiendo con el décimo cumpleaños de Rudeus.
10. **Observaciones sobre ambigüedades y contradicciones:** Comparte el año 417 con la entrada oficial de la fundación de la compañía mercenaria Ruquag. Este empate numérico es completamente válido en CRONOCOMIC y no debe alterarse artificialmente.

#### 3. Fundación de la compañía mercenaria Ruquag
1. **Nombre del acontecimiento:** Fundación de la compañía mercenaria Ruquag en la Ciudad Mágica de Sharia.
2. **Identificadores:** `id`: `mushoku_ruquag_mercenary_band` · `illustrationId`: `manga_mushoku_ruquag_mercenary_band`
3. **Continuidad exacta:** Novela ligera original de *Mushoku Tensei: Jobless Reincarnation* (Rifujin na Magonote).
4. **Año o estado pendiente:** `417` (Armored Dragon Era 417).
5. **Calendario:** `mushoku_armored_dragon_era` — Armored Dragon Era.
6. **Nivel de certeza:** `exacta` (`dateApproximate: false`) — **Fecha oficial explícita**.
7. **Fuente principal del acontecimiento:** *Mushoku Tensei: Jobless Reincarnation*, Vol. 26, p. 136 — https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/
8. **Fuente de la datación:** Perfil biográfico oficial de Rudeus Greyrat en *Mushoku Tensei*, Vol. 26 (pp. 136 y 147) — https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/
9. **Justificación de la fecha:** La selección editorial conserva literalmente el año 417 documentado en la cronología biográfica oficial del volumen 26 para la fundación de la compañía mercenaria Ruquag.
10. **Observaciones sobre ambigüedades y contradicciones:** Comparte el año 417 con `mushoku_displacement_incident` (empate válido, no error). Aunque algunos resúmenes externos mezclan la fecha fundacional con su expansión tardía en Sharia durante la etapa adulta de Rudeus, se preserva de forma estricta la entrada oficial del Vol. 26.

#### 4. Rudeus se gradúa en la Universidad Mágica de Ranoa
1. **Nombre del acontecimiento:** Rudeus se gradúa de la Universidad Mágica de Ranoa.
2. **Identificadores:** `id`: `mushoku_magic_university_graduation` · `illustrationId`: `manga_mushoku_magic_university_graduation`
3. **Continuidad exacta:** Novela ligera original de *Mushoku Tensei: Jobless Reincarnation* (Rifujin na Magonote).
4. **Año o estado pendiente:** `419` (Armored Dragon Era 419).
5. **Calendario:** `mushoku_armored_dragon_era` — Armored Dragon Era.
6. **Nivel de certeza:** `exacta` (`dateApproximate: false`) — **Fecha oficial explícita**.
7. **Fuente principal del acontecimiento:** *Mushoku Tensei: Jobless Reincarnation*, Vol. 26, p. 136 — https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/
8. **Fuente de la datación:** Perfil biográfico oficial de Rudeus Greyrat en *Mushoku Tensei*, Vol. 26 (pp. 136 y 147) — https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/
9. **Justificación de la fecha:** El volumen 26 sitúa explícitamente la graduación de Rudeus en la Universidad Mágica de Ranoa en el año 419 de la Armored Dragon Era.
10. **Observaciones sobre ambigüedades y contradicciones:** Sin ambigüedades ni contradicciones en la fuente primaria; se mantiene el valor numérico directo `419` sin conversión de calendario.

#### 5. Rudeus asciende a las Siete Grandes Potencias
1. **Nombre del acontecimiento:** Rudeus combate junto a Orsted en el Reino de Biheiril, derrota al Dios del Norte Kalman III y asciende a las Siete Grandes Potencias.
2. **Identificadores:** `id`: `mushoku_biheiril_seventh_power` · `illustrationId`: `manga_mushoku_biheiril_seventh_power`
3. **Continuidad exacta:** Novela ligera original de *Mushoku Tensei: Jobless Reincarnation* (Rifujin na Magonote).
4. **Año o estado pendiente:** `430` (Armored Dragon Era 430).
5. **Calendario:** `mushoku_armored_dragon_era` — Armored Dragon Era.
6. **Nivel de certeza:** `exacta` (`dateApproximate: false`) — **Fecha oficial explícita**.
7. **Fuente principal del acontecimiento:** *Mushoku Tensei: Jobless Reincarnation*, Vol. 26, p. 147 — https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/
8. **Fuente de la datación:** Perfil biográfico oficial de Rudeus Greyrat en *Mushoku Tensei*, Vol. 26 (pp. 136 y 147) — https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/
9. **Justificación de la fecha:** El perfil biográfico oficial consigna el enfrentamiento en el Reino de Biheiril contra Kalman III y la entrada de Rudeus en el séptimo puesto de las Siete Grandes Potencias en el año 430 de la Armored Dragon Era.
10. **Observaciones sobre ambigüedades y contradicciones:** Sin contradicciones en la edición oficial de la novela ligera. Marca el cierre militar del arco principal antes del epílogo biográfico.

---

### B. BLEACH — 5 CARTAS (Calendario gregoriano reconstruido · Fechas aproximadas)

> **Nota transversal sobre Bleach:** Los años `2001` y `2003` **NO** figuran impresos explícitamente en el manga original de Tite Kubo ni se usan como años de publicación/estreno editorial. Son **reconstrucciones cronológicas secundarias** ampliamente consensuadas a partir de fechas internas del calendario escolar japonés, meses explícitos y el salto temporal interno de diecisiete meses. Por ello, las 5 cartas llevan obligatoriamente `dateApproximate: true`, `dateCertainty: 'aproximada'` y `calendarSystem: 'gregorian_reconstructed'`.

#### 6. Ichigo recibe los poderes de Shinigami
1. **Nombre del acontecimiento:** Ichigo recibe los poderes de Shinigami de Rukia Kuchiki y se convierte en Shinigami sustituto.
2. **Identificadores:** `id`: `bleach_ichigo_shinigami_powers` · `illustrationId`: `manga_bleach_ichigo_shinigami_powers`
3. **Continuidad exacta:** Manga original de *Bleach* (Tite Kubo) y adaptación principal.
4. **Año o estado pendiente:** `2001` (`c. 2001`, gregoriano reconstruido).
5. **Calendario:** `gregorian_reconstructed` — Calendario gregoriano reconstruido (no explícito en el manga).
6. **Nivel de certeza:** `aproximada` (`dateApproximate: true`) — **Reconstrucción secundaria**.
7. **Fuente principal del acontecimiento:** Manga original de *Bleach* (cap. 1) / síntesis cronológica en Fiction Horizon — https://fictionhorizon.com/bleach-timeline-of-events-explained/
8. **Fuente de la datación:** Fiction Horizon (https://fictionhorizon.com/bleach-timeline-of-events-explained/) y Specter Scans Timeline of Events (https://specterscans.me/series/bleach/wiki/timeline-of-events).
9. **Justificación de la fecha:** La línea temporal reconstruida fija el comienzo del arco del Shinigami Sustituto en mayo de 2001 cruzando referencias internas del curso escolar y fechas de aniversario familiar.
10. **Observaciones sobre ambigüedades y contradicciones:** Tite Kubo no imprime el número de año 2001 en el manga; existe riesgo de que un lector lo confunda con el año de estreno del manga en *Weekly Shōnen Jump* (agosto de 2001). Por ello se documenta expresamente como reconstrucción secundaria aproximada.

#### 7. Incursión en la Sociedad de Almas por Rukia
1. **Nombre del acontecimiento:** Ichigo y sus compañeros irrumpen en la Sociedad de Almas para rescatar a Rukia.
2. **Identificadores:** `id`: `bleach_rescue_rukia` · `illustrationId`: `manga_bleach_rescue_rukia`
3. **Continuidad exacta:** Manga original de *Bleach* (Tite Kubo) y adaptación principal.
4. **Año o estado pendiente:** `2001` (`c. 2001`, gregoriano reconstruido).
5. **Calendario:** `gregorian_reconstructed` — Calendario gregoriano reconstruido (no explícito en el manga).
6. **Nivel de certeza:** `aproximada` (`dateApproximate: true`) — **Reconstrucción secundaria**.
7. **Fuente principal del acontecimiento:** Manga original de *Bleach* (arco de la Sociedad de Almas) / Fiction Horizon — https://fictionhorizon.com/bleach-timeline-of-events-explained/
8. **Fuente de la datación:** Fiction Horizon (https://fictionhorizon.com/bleach-timeline-of-events-explained/) y Specter Scans (https://specterscans.me/series/bleach/wiki/timeline-of-events).
9. **Justificación de la fecha:** Ocurre pocos meses después de que Ichigo reciba los poderes de Rukia, durante las vacaciones de verano del mismo año escolar reconstruido (`2001`).
10. **Observaciones sobre ambigüedades y contradicciones:** La sucesión interna de meses es clara en la trama, pero el año gregoriano `2001` depende íntegramente de la reconstrucción secundaria. Comparte año `2001` con los otros dos hitos del primer tramo de la historia (empate válido).

#### 8. Derrota de Sōsuke Aizen en Karakura
1. **Nombre del acontecimiento:** Desenlace de la batalla de Karakura y derrota de Sōsuke Aizen a manos de Ichigo.
2. **Identificadores:** `id`: `bleach_aizen_defeat` · `illustrationId`: `manga_bleach_aizen_defeat`
3. **Continuidad exacta:** Manga original de *Bleach* (Tite Kubo) y adaptación principal.
4. **Año o estado pendiente:** `2001` (`c. 2001`, gregoriano reconstruido).
5. **Calendario:** `gregorian_reconstructed` — Calendario gregoriano reconstruido (no explícito en el manga).
6. **Nivel de certeza:** `aproximada` (`dateApproximate: true`) — **Reconstrucción secundaria**.
7. **Fuente principal del acontecimiento:** Manga original de *Bleach* (arco Arrancar / Batalla de Karakura) / Fiction Horizon — https://fictionhorizon.com/bleach-timeline-of-events-explained/
8. **Fuente de la datación:** Fiction Horizon (https://fictionhorizon.com/bleach-timeline-of-events-explained/) y Specter Scans (https://specterscans.me/series/bleach/wiki/timeline-of-events).
9. **Justificación de la fecha:** Las cronologías secundarias sitúan la ofensiva de Hueco Mundo y la batalla de la Falsa Karakura en el otoño del mismo año reconstruido (`2001`), antes del salto temporal de diecisiete meses.
10. **Observaciones sobre ambigüedades y contradicciones:** Algunas cronologías comunitarias discuten detalles de calendario escolar sobre el mes exacto (octubre/noviembre), pero coinciden en ubicar la derrota de Aizen en el año reconstruido `2001`.

#### 9. Ichigo recupera sus poderes de Shinigami
1. **Nombre del acontecimiento:** Ichigo recupera sus poderes de Shinigami tras el conflicto con Xcution y Kūgo Ginjō.
2. **Identificadores:** `id`: `bleach_fullbring_restored` · `illustrationId`: `manga_bleach_fullbring_restored`
3. **Continuidad exacta:** Manga original de *Bleach* (Tite Kubo) y adaptación principal.
4. **Año o estado pendiente:** `2003` (`c. 2003`, gregoriano reconstruido).
5. **Calendario:** `gregorian_reconstructed` — Calendario gregoriano reconstruido (no explícito en el manga).
6. **Nivel de certeza:** `aproximada` (`dateApproximate: true`) — **Reconstrucción secundaria** (combinada con el salto temporal interno explícito de diecisiete meses).
7. **Fuente principal del acontecimiento:** Manga original de *Bleach* (arco del Agente Perdido / Fullbring) / Fiction Horizon — https://fictionhorizon.com/bleach-timeline-of-events-explained/
8. **Fuente de la datación:** Fiction Horizon (https://fictionhorizon.com/bleach-timeline-of-events-explained/) y Specter Scans (https://specterscans.me/series/bleach/wiki/timeline-of-events).
9. **Justificación de la fecha:** Al sumar el salto temporal canónico de diecisiete meses tras la derrota de Aizen (reconstruida en otoño de 2001), el arco Fullbring y la restitución de los poderes de Ichigo se sitúan en primavera de `2003`.
10. **Observaciones sobre ambigüedades y contradicciones:** Aunque el intervalo relativo de 17 meses es canónico en el manga, el año absoluto `2003` hereda el carácter aproximado del anclaje secundario `2001`.

#### 10. Primera invasión del Wandenreich
1. **Nombre del acontecimiento:** El Wandenreich inicia la primera invasión de la Sociedad de Almas.
2. **Identificadores:** `id`: `bleach_wandenreich_invasion` · `illustrationId`: `manga_bleach_wandenreich_invasion`
3. **Continuidad exacta:** Manga original de *Bleach* (Tite Kubo) y adaptación principal (*Thousand-Year Blood War*).
4. **Año o estado pendiente:** `2003` (`c. 2003`, gregoriano reconstruido).
5. **Calendario:** `gregorian_reconstructed` — Calendario gregoriano reconstruido (no explícito en el manga).
6. **Nivel de certeza:** `aproximada` (`dateApproximate: true`) — **Reconstrucción secundaria** (con acontecimiento confirmado por fuentes oficiales).
7. **Fuente principal del acontecimiento:** Sitio oficial de *Bleach: Thousand-Year Blood War* (https://bleach-anime.com/en/story/story.html) y *Bleach: Brave Souls* campaña TYBW (https://www.bleach-bravesouls.com/en/campaign/thousand_year_blood_war/).
8. **Fuente de la datación:** Fiction Horizon (https://fictionhorizon.com/bleach-timeline-of-events-explained/) y Specter Scans (https://specterscans.me/series/bleach/wiki/timeline-of-events).
9. **Justificación de la fecha:** Ocurre poco después de que Ichigo recupere sus poderes de Shinigami en el arco Fullbring; las cronologías secundarias sitúan la primera invasión del Wandenreich en junio de `2003`.
10. **Observaciones sobre ambigüedades y contradicciones:** Las fuentes oficiales confirman plenamente el acontecimiento y su posición narrativa, pero no imprimen un año gregoriano explícito. Comparte el año reconstruido `2003` con `bleach_fullbring_restored` (empate válido).

---

### C. BLACK CLOVER — 5 CARTAS (Cronología interna reconstruida · NO oficial y NO gregoriana)

> **Nota transversal sobre Black Clover:** Yūki Tabata **no** ha publicado una numeración de era oficial en el manga. Los años `1632` y `1633` corresponden a una **reconstrucción cronológica interna comunitaria** derivada de edades de personajes, el calendario anual de ceremonias de grimorio y saltos temporales internos. **Nunca** debe llamarse «calendario gregoriano» sin una fuente canónica que lo confirme. Todas las cartas llevan obligatoriamente `calendarSystem: 'black_clover_reconstructed'`, `dateApproximate: true` y `dateCertainty: 'aproximada'`.

#### 11. Asta recibe el grimorio de cinco hojas
1. **Nombre del acontecimiento:** Asta recibe su grimorio de cinco hojas y manifiesta el poder de la antimagia.
2. **Identificadores:** `id`: `black_clover_five_leaf_grimoire` · `illustrationId`: `manga_black_clover_five_leaf_grimoire`
3. **Continuidad exacta:** Manga original de *Black Clover* (Yūki Tabata) y adaptación principal.
4. **Año o estado pendiente:** `1632` (`c. 1632`, cronología interna reconstruida no oficial).
5. **Calendario:** `black_clover_reconstructed` — Cronología interna reconstruida de Black Clover (no oficial, no gregoriana).
6. **Nivel de certeza:** `aproximada` (`dateApproximate: true`) — **Reconstrucción secundaria** (comunitaria, no canónica).
7. **Fuente principal del acontecimiento:** Manga original de *Black Clover* (cap. 1) y respaldo de Crunchyroll — https://www.youtube.com/watch?v=5BCoBo2tXJo
8. **Fuente de la datación:** Reconstrucción comunitaria en r/BlackClover (*A timeline from chapter 1*) — https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/
9. **Justificación de la fecha:** La reconstrucción cronológica comunitaria asigna el año interno `1632` al mes de marzo en que Asta y Yuno, con quince años, asisten a la ceremonia de entrega de grimorios.
10. **Observaciones sobre ambigüedades y contradicciones:** No existe confirmación canónica de Yūki Tabata para el número `1632`. Existe riesgo de confusión si un lector lo interpretara como 1632 d. C. del calendario gregoriano; queda descartado expresamente en `calendarSystem` y `referenceYearRationale`.

#### 12. Asta ingresa en los Toros Negros
1. **Nombre del acontecimiento:** Asta supera el examen de selección y se incorpora a los Toros Negros.
2. **Identificadores:** `id`: `black_clover_joins_black_bulls` · `illustrationId`: `manga_black_clover_joins_black_bulls`
3. **Continuidad exacta:** Manga original de *Black Clover* (Yūki Tabata) y adaptación principal.
4. **Año o estado pendiente:** `1632` (`c. 1632`, cronología interna reconstruida no oficial).
5. **Calendario:** `black_clover_reconstructed` — Cronología interna reconstruida de Black Clover (no oficial, no gregoriana).
6. **Nivel de certeza:** `aproximada` (`dateApproximate: true`) — **Reconstrucción secundaria** (comunitaria, no canónica).
7. **Fuente principal del acontecimiento:** Clip oficial de Crunchyroll (reclutamiento de Asta en los Toros Negros) — https://www.youtube.com/watch?v=5BCoBo2tXJo
8. **Fuente de la datación:** r/BlackClover (*A timeline from chapter 1*) — https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/
9. **Justificación de la fecha:** El examen de ingreso de los Caballeros Mágicos tiene lugar seis meses después de la ceremonia del grimorio, manteniéndose dentro del mismo año reconstruido `1632`.
10. **Observaciones sobre ambigüedades y contradicciones:** El intervalo de seis meses consta en la obra, pero la cifra `1632` es puramente reconstrucción comunitaria no oficial. Empate válido en `1632` con la entrega del grimorio y la derrota de Mars.

#### 13. Derrota de Mars en la mazmorra
1. **Nombre del acontecimiento:** Durante la exploración de la mazmorra, Asta y Yuno derrotan al mago Mars del Reino Diamante.
2. **Identificadores:** `id`: `black_clover_dungeon_mars_defeat` · `illustrationId`: `manga_black_clover_dungeon_mars_defeat`
3. **Continuidad exacta:** Manga original de *Black Clover* (Yūki Tabata) y adaptación principal.
4. **Año o estado pendiente:** `1632` (`c. 1632`, cronología interna reconstruida no oficial).
5. **Calendario:** `black_clover_reconstructed` — Cronología interna reconstruida de Black Clover (no oficial, no gregoriana).
6. **Nivel de certeza:** `aproximada` (`dateApproximate: true`) — **Reconstrucción secundaria** (comunitaria, no canónica).
7. **Fuente principal del acontecimiento:** Manga original de *Black Clover* (arco de la Exploración de la Mazmorra) / apoyo Crunchyroll — https://www.youtube.com/watch?v=5BCoBo2tXJo
8. **Fuente de la datación:** r/BlackClover (*A timeline from chapter 1*) — https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/
9. **Justificación de la fecha:** Ocurre como primera gran expedición conjunta tras la entrada de Asta en los Toros Negros, aún en el año reconstruido `1632`.
10. **Observaciones sobre ambigüedades y contradicciones:** Secuencia interna sólida respecto al ingreso de Asta; el número `1632` es aproximado, comunitario y no gregoriano.

#### 14. Torneo de selección de los Caballeros Reales
1. **Nombre del acontecimiento:** Asta participa en el torneo de selección de los Caballeros Reales.
2. **Identificadores:** `id`: `black_clover_royal_knights_selection` · `illustrationId`: `manga_black_clover_royal_knights_selection`
3. **Continuidad exacta:** Manga original de *Black Clover* (Yūki Tabata) y adaptación principal.
4. **Año o estado pendiente:** `1633` (`c. 1633`, cronología interna reconstruida no oficial).
5. **Calendario:** `black_clover_reconstructed` — Cronología interna reconstruida de Black Clover (no oficial, no gregoriana).
6. **Nivel de certeza:** `aproximada` (`dateApproximate: true`) — **Reconstrucción secundaria** (comunitaria, no canónica).
7. **Fuente principal del acontecimiento:** Manga original de *Black Clover* (arco de los Caballeros Reales) / apoyo Crunchyroll — https://www.youtube.com/watch?v=7ZQW7st6PjM
8. **Fuente de la datación:** r/BlackClover (*A timeline from chapter 1*) — https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/
9. **Justificación de la fecha:** Tras el paso del ciclo anual y el Festival de las Estrellas, la reconstrucción comunitaria ubica el torneo de selección de los Caballeros Reales en el año interno reconstruido `1633`.
10. **Observaciones sobre ambigüedades y contradicciones:** No existe numeración oficial del autor; el incremento `1632 -> 1633` refleja la progresión de un ciclo anual interno estimado por la comunidad.

#### 15. Resolución de la crisis de los elfos
1. **Nombre del acontecimiento:** Asta participa en la resolución de la crisis de reencarnación de los elfos.
2. **Identificadores:** `id`: `black_clover_elf_reincarnation_crisis` · `illustrationId`: `manga_black_clover_elf_reincarnation_crisis`
3. **Continuidad exacta:** Manga original de *Black Clover* (Yūki Tabata) y adaptación principal.
4. **Año o estado pendiente:** `1633` (`c. 1633`, cronología interna reconstruida no oficial).
5. **Calendario:** `black_clover_reconstructed` — Cronología interna reconstruida de Black Clover (no oficial, no gregoriana).
6. **Nivel de certeza:** `aproximada` (`dateApproximate: true`) — **Reconstrucción secundaria** (comunitaria, no canónica).
7. **Fuente principal del acontecimiento:** Manga original de *Black Clover* (arco de la Reencarnación de los Elfos) / apoyo Crunchyroll — https://www.youtube.com/watch?v=7ZQW7st6PjM
8. **Fuente de la datación:** r/BlackClover (*A timeline from chapter 1*) — https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/
9. **Justificación de la fecha:** La incursión de los Caballeros Reales desencadena casi de inmediato el arco de la reencarnación de los elfos, manteniéndolo dentro del año reconstruido `1633` antes del salto temporal hacia el Reino de la Pica.
10. **Observaciones sobre ambigüedades y contradicciones:** Comparte el año reconstruido `1633` con el torneo de los Caballeros Reales (empate válido). Sigue siendo una fecha aproximada comunitaria no oficial y no gregoriana.

---

### D. SOLO LEVELING — 3 CARTAS (PENDIENTES DE DATACIÓN · FUERA DEL CATÁLOGO TIPADO DE JUEGO)

> **Estado bloqueante de Solo Leveling:** Ninguno de los tres acontecimientos cuenta con un año absoluto canónico documentado. Por regla estricta de CRONOCOMIC MANGA:
> - **NO** se asignan fechas de publicación/estreno (`2018`, `2020`, `2024`).
> - **NO** se inventa ningún calendario ficticio.
> - **NO** se convierten en `MangaCardRecord` ni se hace nullable `year: number` en producción.
> - Permanecen en el manifiesto aislado `server/data/mangaExpansionBlock1Pending3.ts` con `year: null` y `eligibleForTypedGameCatalog: false`.

#### 16. Supervivencia en la Doble Mazmorra
1. **Nombre del acontecimiento:** Jinwoo sobrevive a la Doble Mazmorra y obtiene acceso al Sistema.
2. **Identificadores:** `id`: `solo_leveling_double_dungeon` · `illustrationId`: `manga_solo_leveling_double_dungeon`
3. **Continuidad exacta:** Novela web original de *Solo Leveling* (Chugong), webtoon y adaptación principal.
4. **Año o estado pendiente:** **PENDIENTE DE DATACIÓN** (`year: null`).
5. **Calendario:** `null` (la obra no establece un año absoluto canónico ni calendario numerado para la trama).
6. **Nivel de certeza:** **Año absoluto no disponible** (`certaintyStatus: 'año_absoluto_no_disponible'`).
7. **Fuente principal del acontecimiento:** Sinopsis promocional oficial de D&C Webtoon — https://www.youtube.com/watch?v=JRXcbcEnqEs
8. **Fuente de la datación:** Ninguna disponible con año absoluto defendible (verificadas también las referencias de Netmarble https://ch.netmarble.com/Eng/Games/Detail?bbs_code=1018&post_seq=5430 y ORICON https://www.oricon-group.com/news/3678/).
9. **Justificación de la fecha:** Sin fecha asignada. Se registra únicamente el acontecimiento y su posición relativa inicial hasta que exista evidencia documental canónica de un año absoluto.
10. **Observaciones sobre ambigüedades y contradicciones:** La narración menciona de forma genérica que los portales surgieron aproximadamente diez años antes del inicio, pero no proporciona una fecha absoluta de calendario.

#### 17. Ascenso como Monarca de las Sombras
1. **Nombre del acontecimiento:** Jinwoo completa la misión de cambio de clase y obtiene los poderes de nigromante y Monarca de las Sombras.
2. **Identificadores:** `id`: `solo_leveling_shadow_monarch_class` · `illustrationId`: `manga_solo_leveling_shadow_monarch_class`
3. **Continuidad exacta:** Novela web original de *Solo Leveling* (Chugong), webtoon y adaptación principal.
4. **Año o estado pendiente:** **PENDIENTE DE DATACIÓN** (`year: null`).
5. **Calendario:** `null`.
6. **Nivel de certeza:** **Año absoluto no disponible** (`certaintyStatus: 'año_absoluto_no_disponible'`).
7. **Fuente principal del acontecimiento:** Sinopsis promocional oficial de D&C Webtoon — https://www.youtube.com/watch?v=JRXcbcEnqEs
8. **Fuente de la datación:** Ninguna disponible con año absoluto defendible (verificadas también Netmarble https://ch.netmarble.com/Eng/Games/Detail?bbs_code=1018&post_seq=5430 y ORICON https://www.oricon-group.com/news/3678/).
9. **Justificación de la fecha:** Sin fecha asignada. Se conoce su orden relativo (posterior a la Doble Mazmorra y anterior a Jeju), pero no existe año absoluto documentado.
10. **Observaciones sobre ambigüedades y contradicciones:** Tanto la novela web como el webtoon y el anime evitan fechar con año absoluto el progreso de niveles y la misión de cambio de clase.

#### 18. Derrota del Rey Hormiga en la isla de Jeju
1. **Nombre del acontecimiento:** Jinwoo interviene en la cuarta incursión de la isla de Jeju y derrota al Rey Hormiga.
2. **Identificadores:** `id`: `solo_leveling_jeju_ant_king` · `illustrationId`: `manga_solo_leveling_jeju_ant_king`
3. **Continuidad exacta:** Novela web original de *Solo Leveling* (Chugong), webtoon y adaptación principal.
4. **Año o estado pendiente:** **PENDIENTE DE DATACIÓN** (`year: null`).
5. **Calendario:** `null`.
6. **Nivel de certeza:** **Año absoluto no disponible** (`certaintyStatus: 'año_absoluto_no_disponible'`).
7. **Fuente principal del acontecimiento:** Comunicado oficial de Netmarble sobre la incursión de la isla de Jeju (https://ch.netmarble.com/Eng/Games/Detail?bbs_code=1018&post_seq=5430) y cobertura de ORICON sobre el arco de Jeju (https://www.oricon-group.com/news/3678/), junto con la sinopsis oficial de D&C Webtoon (https://www.youtube.com/watch?v=JRXcbcEnqEs).
8. **Fuente de la datación:** Ninguna disponible con año absoluto defendible.
9. **Justificación de la fecha:** Sin fecha asignada. Aunque la incursión de Jeju está ampliamente confirmada por fuentes oficiales, ninguna de ellas establece un año absoluto interno para el suceso.
10. **Observaciones sobre ambigüedades y contradicciones:** Existen referencias relativas al tiempo transcurrido desde incursiones anteriores en Jeju, pero ningún año absoluto canónico; permanece bloqueada para catálogo jugable hasta nueva evidencia documental.
