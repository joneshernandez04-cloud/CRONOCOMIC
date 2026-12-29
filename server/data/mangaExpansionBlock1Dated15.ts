import type { MangaExpansionCardRecord } from './mangaCardsExpansion28.ts';

/**
 * CRONOCOMIC MANGA — NUEVA EXPANSIÓN · BLOQUE 1.0 (15 REGISTROS FECHADOS EN STAGING AISLADO)
 *
 * REGLAS DE AISLAMIENTO, CRONOLOGÍA Y SEGURIDAD:
 * - Contiene ÚNICAMENTE los 15 acontecimientos con año defendible (5 Mushoku Tensei, 5 Bleach,
 *   5 Black Clover). Los 3 acontecimientos de Solo Leveling permanecen en un manifiesto
 *   separado de investigación pendiente (`server/data/mangaExpansionBlock1Pending3.ts`).
 * - NO activa ni modifica el catálogo activo de 72 cartas (`server/data/mangaCards.ts`,
 *   `server/data/catalogRegistry.ts`) ni el catálogo candidato integrado de 100 cartas
 *   (`server/data/mangaCardsExpansion28.ts`, `server/data/mangaCardsCandidate100.ts`).
 * - Regla cronológica definitiva: `year` es la única fuente de verdad numérica directa.
 *   Sin `gameYear`, sin anclas de normalización, sin conversión de calendarios ni fechas de estreno.
 * - Distinción estricta de certeza:
 *   · Mushoku Tensei (Armored Dragon Era): fechas oficiales explícitas de la novela ligera
 *     Vol. 26 (`dateApproximate: false`, `dateCertainty: 'exacta'`). Empate válido en 417.
 *   · Bleach (gregoriano reconstruido): reconstrucciones cronológicas secundarias
 *     (`dateApproximate: true`, `dateCertainty: 'aproximada'`).
 *   · Black Clover (cronología interna reconstruida, NO oficial y NO gregoriana):
 *     reconstrucción comunitaria basada en edades y saltos temporales (`dateApproximate: true`,
 *     `dateCertainty: 'aproximada'`).
 * - Ilustraciones WebP q85 consolidadas en `/assets/manga-block1-15/` (Lote 3; inactivo en juego).
 */

export type Block1DatingBasis =
  | 'official_explicit'
  | 'internal_derived'
  | 'secondary_reconstruction';

export interface Block1DatingAuditEntry {
  cardId: string;
  illustrationId: string;
  franchise: 'Mushoku Tensei' | 'Bleach' | 'Black Clover';
  datingBasis: Block1DatingBasis;
  datingBasisLabel: string;
  eventSourceLabel: string;
  eventSourceUrl: string;
  datingSourceLabel: string;
  datingSourceUrl: string;
  ambiguitiesAndContradictions: string;
}

export const MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS: readonly MangaExpansionCardRecord[] = [
  // ─── A. MUSHOKU TENSEI (5 cartas · Armored Dragon Era · oficial explícita) ──
  {
    id: 'mushoku_rudeus_born',
    edition: 'manga',
    calendarSystem: 'mushoku_armored_dragon_era',
    franchise: 'Mushoku Tensei',
    workOrContinuity: 'Mushoku Tensei: Jobless Reincarnation (novela ligera original de Rifujin na Magonote)',
    title: 'Nacimiento de Rudeus Greyrat',
    description:
      'En la apacible aldea de Buena, dentro de la región de Fittoa, nace Rudeus Greyrat conservando los recuerdos de su vida anterior y abriendo una nueva existencia en un mundo de espada y hechicería.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_mushoku_rudeus_born',
    artworkPath: '/assets/manga-block1-15/manga_mushoku_rudeus_born.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 407,
    nativeDateLabel: 'Armored Dragon Era 407',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Mushoku Tensei: Jobless Reincarnation, Vol. 26 — Perfil biográfico oficial de Rudeus Greyrat (pp. 136 y 147)',
    source:
      'Rifujin na Magonote — Mushoku Tensei: Jobless Reincarnation, Vol. 26 (cronología biográfica oficial)',
    sourceUrl:
      'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    secondarySourceUrl:
      'https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/',
    referenceYearRationale:
      'El perfil biográfico oficial incluido en el volumen 26 de la novela ligera registra explícitamente el nacimiento de Rudeus Greyrat en el año 407 de la Armored Dragon Era en la aldea de Buena, región de Fittoa.',
    continuityNotes:
      'Continuidad primaria: novela ligera original de Mushoku Tensei. Se conserva el calendario Armored Dragon Era sin conversión gregoriana.',
  },
  {
    id: 'mushoku_displacement_incident',
    edition: 'manga',
    calendarSystem: 'mushoku_armored_dragon_era',
    franchise: 'Mushoku Tensei',
    workOrContinuity: 'Mushoku Tensei: Jobless Reincarnation (novela ligera original de Rifujin na Magonote)',
    title: 'Incidente de Teletransportación de Fittoa',
    description:
      'Una anomalía mágica colosal desgarra la región de Fittoa y desplaza a Rudeus Greyrat y Eris Boreas hasta el lejano Continente Demoníaco, iniciando su ardua travesía de regreso.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_mushoku_displacement_incident',
    artworkPath: '/assets/manga-block1-15/manga_mushoku_displacement_incident.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 417,
    nativeDateLabel: 'Armored Dragon Era 417',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Mushoku Tensei: Jobless Reincarnation, Vol. 26 — Perfil biográfico oficial de Rudeus Greyrat (pp. 136 y 147)',
    source:
      'Rifujin na Magonote — Mushoku Tensei: Jobless Reincarnation, Vol. 26 (cronología biográfica oficial)',
    sourceUrl:
      'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    secondarySourceUrl:
      'https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/',
    referenceYearRationale:
      'La cronología biográfica oficial del volumen 26 fija explícitamente el Incidente de Teletransportación (Desastre de Mana de Fittoa) en el año 417 de la Armored Dragon Era, cuando Rudeus cumple diez años.',
    continuityNotes:
      'Comparte el año 417 con la fundación de la compañía mercenaria Ruquag según la cronología oficial; el motor de CRONOCOMIC admite empates numéricos exactos como válidos.',
  },
  {
    id: 'mushoku_ruquag_mercenary_band',
    edition: 'manga',
    calendarSystem: 'mushoku_armored_dragon_era',
    franchise: 'Mushoku Tensei',
    workOrContinuity: 'Mushoku Tensei: Jobless Reincarnation (novela ligera original de Rifujin na Magonote)',
    title: 'Fundación de la compañía mercenaria Ruquag',
    description:
      'En la Ciudad Mágica de Sharia se funda la compañía mercenaria Ruquag, estableciendo una red organizada de exploradores y combatientes al servicio de los planes de Rudeus.',
    category: 'manga_historia',
    illustrationId: 'manga_mushoku_ruquag_mercenary_band',
    artworkPath: '/assets/manga-block1-15/manga_mushoku_ruquag_mercenary_band.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 417,
    nativeDateLabel: 'Armored Dragon Era 417',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Mushoku Tensei: Jobless Reincarnation, Vol. 26 — Perfil biográfico oficial de Rudeus Greyrat (pp. 136 y 147)',
    source:
      'Rifujin na Magonote — Mushoku Tensei: Jobless Reincarnation, Vol. 26 (cronología biográfica oficial)',
    sourceUrl:
      'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    secondarySourceUrl:
      'https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/',
    referenceYearRationale:
      'El volumen 26 sitúa la entrada cronológica de la fundación de la compañía mercenaria Ruquag en la Ciudad Mágica de Sharia en el año 417 de la Armored Dragon Era. Se conserva exactamente el año oficial documentado.',
    continuityNotes:
      'Empate cronológico válido con `mushoku_displacement_incident` en Armored Dragon Era 417. Nota editorial: existe literatura secundaria que comenta la expansión tardía de Ruquag en Sharia, pero este registro sigue estrictamente la cronología biográfica oficial del Vol. 26 (pp. 136 y 147).',
  },
  {
    id: 'mushoku_magic_university_graduation',
    edition: 'manga',
    calendarSystem: 'mushoku_armored_dragon_era',
    franchise: 'Mushoku Tensei',
    workOrContinuity: 'Mushoku Tensei: Jobless Reincarnation (novela ligera original de Rifujin na Magonote)',
    title: 'Rudeus se gradúa en la Universidad Mágica de Ranoa',
    description:
      'Tras consolidar sus investigaciones arcanas y formar su hogar en Sharia, Rudeus Greyrat concluye sus estudios superiores y se gradúa en la Universidad Mágica de Ranoa.',
    category: 'manga_historia',
    illustrationId: 'manga_mushoku_magic_university_graduation',
    artworkPath: '/assets/manga-block1-15/manga_mushoku_magic_university_graduation.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 419,
    nativeDateLabel: 'Armored Dragon Era 419',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Mushoku Tensei: Jobless Reincarnation, Vol. 26 — Perfil biográfico oficial de Rudeus Greyrat (pp. 136 y 147)',
    source:
      'Rifujin na Magonote — Mushoku Tensei: Jobless Reincarnation, Vol. 26 (cronología biográfica oficial)',
    sourceUrl:
      'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    secondarySourceUrl:
      'https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/',
    referenceYearRationale:
      'La cronología biográfica oficial del volumen 26 consigna explícitamente la graduación de Rudeus Greyrat en la Universidad Mágica de Ranoa en el año 419 de la Armored Dragon Era.',
    continuityNotes:
      'Continuidad de la novela ligera original. Registro exacto en Armored Dragon Era.',
  },
  {
    id: 'mushoku_biheiril_seventh_power',
    edition: 'manga',
    calendarSystem: 'mushoku_armored_dragon_era',
    franchise: 'Mushoku Tensei',
    workOrContinuity: 'Mushoku Tensei: Jobless Reincarnation (novela ligera original de Rifujin na Magonote)',
    title: 'Rudeus asciende a las Siete Grandes Potencias',
    description:
      'En el Reino de Biheiril, Rudeus combate junto a Orsted, vence al Dios del Norte Kalman III y su emblema pasa a ocupar el séptimo puesto de las Siete Grandes Potencias.',
    category: 'manga_accion',
    illustrationId: 'manga_mushoku_biheiril_seventh_power',
    artworkPath: '/assets/manga-block1-15/manga_mushoku_biheiril_seventh_power.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 430,
    nativeDateLabel: 'Armored Dragon Era 430',
    dateApproximate: false,
    dateCertainty: 'exacta',
    primaryReference:
      'Mushoku Tensei: Jobless Reincarnation, Vol. 26 — Perfil biográfico oficial de Rudeus Greyrat (pp. 136 y 147)',
    source:
      'Rifujin na Magonote — Mushoku Tensei: Jobless Reincarnation, Vol. 26 (cronología biográfica oficial)',
    sourceUrl:
      'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    secondarySourceUrl:
      'https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/',
    referenceYearRationale:
      'El perfil biográfico oficial del volumen 26 fecha la batalla definitiva en el Reino de Biheiril, la derrota del Dios del Norte Kalman III junto a Orsted y el ascenso de Rudeus al séptimo rango de las Siete Grandes Potencias en el año 430 de la Armored Dragon Era.',
    continuityNotes:
      'Culminación bélica de la trama principal de la novela ligera en Armored Dragon Era 430.',
  },

  // ─── B. BLEACH (5 cartas · gregoriano reconstruido · aproximada) ────────────
  {
    id: 'bleach_ichigo_shinigami_powers',
    edition: 'manga',
    calendarSystem: 'gregorian_reconstructed',
    franchise: 'Bleach',
    workOrContinuity: 'Bleach (manga original de Tite Kubo y adaptación principal)',
    title: 'Ichigo recibe los poderes de Shinigami',
    description:
      'Durante el ataque de un Hollow en Karakura, Ichigo Kurosaki recibe el poder espiritual de Rukia Kuchiki y se convierte por primera vez en Shinigami sustituto.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_bleach_ichigo_shinigami_powers',
    artworkPath: '/assets/manga-block1-15/manga_bleach_ichigo_shinigami_powers.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2001,
    nativeDateLabel: 'c. 2001 (gregoriano reconstruido)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    primaryReference:
      'Bleach, capítulo 1 («Death & Strawberry») — Cronología secundaria reconstruida (Fiction Horizon / Specter Scans)',
    source:
      'Tite Kubo — Bleach (manga original) · Datación secundaria reconstruida (Fiction Horizon / Specter Scans)',
    sourceUrl: 'https://fictionhorizon.com/bleach-timeline-of-events-explained/',
    secondarySourceUrl: 'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    referenceYearRationale:
      'El manga original de Tite Kubo no imprime explícitamente un año gregoriano en el capítulo 1; 2001 corresponde a una reconstrucción cronológica secundaria basada en referencias internas (calendario escolar, mes de mayo y desfases temporales internos) y NO debe interpretarse como fecha oficial impresa ni como mero año de estreno editorial.',
    continuityNotes:
      'Datación marcada obligatoriamente como aproximada (`dateApproximate: true`, `dateCertainty: "aproximada"`). Comparte año reconstruido 2001 con el rescate de Rukia y la derrota de Aizen.',
  },
  {
    id: 'bleach_rescue_rukia',
    edition: 'manga',
    calendarSystem: 'gregorian_reconstructed',
    franchise: 'Bleach',
    workOrContinuity: 'Bleach (manga original de Tite Kubo y adaptación principal)',
    title: 'Incursión en la Sociedad de Almas por Rukia',
    description:
      'Ichigo Kurosaki y sus aliados irrumpen en el Seireitei, enfrentan a las divisiones del Gotei y luchan contra reloj para rescatar a Rukia Kuchiki de la colina del Sōkyoku.',
    category: 'manga_accion',
    illustrationId: 'manga_bleach_rescue_rukia',
    artworkPath: '/assets/manga-block1-15/manga_bleach_rescue_rukia.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2001,
    nativeDateLabel: 'c. 2001 (gregoriano reconstruido)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    primaryReference:
      'Bleach, arco de la Sociedad de Almas — Cronología secundaria reconstruida (Fiction Horizon / Specter Scans)',
    source:
      'Tite Kubo — Bleach (manga original) · Datación secundaria reconstruida (Fiction Horizon / Specter Scans)',
    sourceUrl: 'https://fictionhorizon.com/bleach-timeline-of-events-explained/',
    secondarySourceUrl: 'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    referenceYearRationale:
      'Las cronologías secundarias de Bleach sitúan la incursión en la Sociedad de Almas en el verano del mismo año escolar reconstruido (2001), pocos meses después de que Ichigo reciba los poderes de Rukia. No figura un año gregoriano explícito impreso por Tite Kubo.',
    continuityNotes:
      'Reconstrucción cronológica secundaria (`dateApproximate: true`). Empate anual válido en 2001 con el inicio de Ichigo como Shinigami sustituto y la derrota de Aizen.',
  },
  {
    id: 'bleach_aizen_defeat',
    edition: 'manga',
    calendarSystem: 'gregorian_reconstructed',
    franchise: 'Bleach',
    workOrContinuity: 'Bleach (manga original de Tite Kubo y adaptación principal)',
    title: 'Derrota de Sōsuke Aizen en Karakura',
    description:
      'En el clímax de la batalla por Karakura, Ichigo Kurosaki desata el Getsuga Tenshō Final, quebranta la evolución de Sōsuke Aizen y permite que Kisuke Urahara active el sello definitivo.',
    category: 'manga_accion',
    illustrationId: 'manga_bleach_aizen_defeat',
    artworkPath: '/assets/manga-block1-15/manga_bleach_aizen_defeat.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2001,
    nativeDateLabel: 'c. 2001 (gregoriano reconstruido)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    primaryReference:
      'Bleach, arco Arrancar / Batalla de la Falsa Karakura — Cronología secundaria reconstruida (Fiction Horizon / Specter Scans)',
    source:
      'Tite Kubo — Bleach (manga original) · Datación secundaria reconstruida (Fiction Horizon / Specter Scans)',
    sourceUrl: 'https://fictionhorizon.com/bleach-timeline-of-events-explained/',
    secondarySourceUrl: 'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    referenceYearRationale:
      'Las cronologías secundarias ubican la resolución de la batalla de Karakura y la derrota de Sōsuke Aizen en el otoño del año reconstruido 2001, antes del salto temporal de diecisiete meses hacia el arco Fullbring. No es un año gregoriano impreso explícitamente en el manga.',
    continuityNotes:
      'Reconstrucción cronológica secundaria (`dateApproximate: true`). Marca el cierre del primer año escolar de Ichigo en la línea temporal reconstruida.',
  },
  {
    id: 'bleach_fullbring_restored',
    edition: 'manga',
    calendarSystem: 'gregorian_reconstructed',
    franchise: 'Bleach',
    workOrContinuity: 'Bleach (manga original de Tite Kubo y adaptación principal)',
    title: 'Ichigo recupera sus poderes de Shinigami',
    description:
      'Tras el conflicto con Xcution y la traición de Kūgo Ginjō, Rukia y los capitanes devuelven a Ichigo Kurosaki su condición de Shinigami mediante una espada cargada de reiatsu.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_bleach_fullbring_restored',
    artworkPath: '/assets/manga-block1-15/manga_bleach_fullbring_restored.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2003,
    nativeDateLabel: 'c. 2003 (gregoriano reconstruido)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    primaryReference:
      'Bleach, arco del Agente Perdido (Fullbring) — Salto temporal interno de diecisiete meses tras Aizen (Fiction Horizon / Specter Scans)',
    source:
      'Tite Kubo — Bleach (manga original) · Datación secundaria reconstruida (Fiction Horizon / Specter Scans)',
    sourceUrl: 'https://fictionhorizon.com/bleach-timeline-of-events-explained/',
    secondarySourceUrl: 'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    referenceYearRationale:
      'Al aplicarse el salto temporal canónico de diecisiete meses después de la derrota de Aizen (reconstruida en otoño de 2001), las cronologías secundarias sitúan el conflicto con Xcution y la restitución de los poderes de Ichigo en primavera de 2003. El año absoluto es reconstruido y aproximado.',
    continuityNotes:
      'El intervalo relativo de 17 meses es interno de la obra, pero el anclaje en 2003 depende de la reconstrucción secundaria de 2001 (`dateApproximate: true`).',
  },
  {
    id: 'bleach_wandenreich_invasion',
    edition: 'manga',
    calendarSystem: 'gregorian_reconstructed',
    franchise: 'Bleach',
    workOrContinuity: 'Bleach (manga original de Tite Kubo y adaptación principal — Thousand-Year Blood War)',
    title: 'Primera invasión del Wandenreich',
    description:
      'El imperio oculto del Wandenreich irrumpe desde las sombras sobre el Seireitei, desata su primera ofensiva contra la Sociedad de Almas y quiebra las defensas del Gotei.',
    category: 'manga_guerra',
    illustrationId: 'manga_bleach_wandenreich_invasion',
    artworkPath: '/assets/manga-block1-15/manga_bleach_wandenreich_invasion.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 2003,
    nativeDateLabel: 'c. 2003 (gregoriano reconstruido)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    primaryReference:
      'Bleach: Thousand-Year Blood War (sinopsis oficial de la historia) · Datación secundaria reconstruida (Fiction Horizon / Specter Scans)',
    source:
      'Sitio oficial de Bleach: Thousand-Year Blood War / Bleach: Brave Souls · Datación reconstruida (Fiction Horizon / Specter Scans)',
    sourceUrl: 'https://bleach-anime.com/en/story/story.html',
    secondarySourceUrl: 'https://www.bleach-bravesouls.com/en/campaign/thousand_year_blood_war/',
    referenceYearRationale:
      'La primera invasión del Wandenreich sobre la Sociedad de Almas tiene respaldo oficial en los portales de Bleach: Thousand-Year Blood War y ocurre poco después de la recuperación de poderes de Ichigo en el arco Fullbring; las cronologías secundarias la fechan en junio de 2003 (gregoriano reconstruido, no impreso explícitamente en el manga).',
    continuityNotes:
      'Acontecimiento confirmado en fuentes oficiales (`bleach-anime.com` y `bleach-bravesouls.com`); el año 2003 procede de reconstrucción secundaria (`dateApproximate: true`, empate válido en 2003 con `bleach_fullbring_restored`).',
  },

  // ─── C. BLACK CLOVER (5 cartas · cronología interna reconstruida, NO oficial, NO gregoriana)
  {
    id: 'black_clover_five_leaf_grimoire',
    edition: 'manga',
    calendarSystem: 'black_clover_reconstructed',
    franchise: 'Black Clover',
    workOrContinuity: 'Black Clover (manga original de Yūki Tabata y adaptación principal)',
    title: 'Asta recibe el grimorio de cinco hojas',
    description:
      'Tras quedarse sin grimorio en la ceremonia de la torre, Asta acude a defender a Yuno y despierta un antiguo libro ennegrecido de cinco hojas que canaliza la antimagia.',
    category: 'manga_sobrenatural',
    illustrationId: 'manga_black_clover_five_leaf_grimoire',
    artworkPath: '/assets/manga-block1-15/manga_black_clover_five_leaf_grimoire.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1632,
    nativeDateLabel: 'c. 1632 (cronología interna reconstruida, no oficial)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    primaryReference:
      'Black Clover, capítulo 1 — Reconstrucción cronológica interna comunitaria (r/BlackClover)',
    source:
      'Yūki Tabata — Black Clover (manga original) · Reconstrucción cronológica interna comunitaria (r/BlackClover)',
    sourceUrl: 'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    secondarySourceUrl: 'https://www.youtube.com/watch?v=5BCoBo2tXJo',
    referenceYearRationale:
      'Yūki Tabata no ha establecido una numeración oficial canónica de años en el manga; el año 1632 proviene de una reconstrucción cronológica interna de la comunidad basada en edades de personajes, el calendario anual de ceremonias de grimorio y saltos temporales internos. NO es un año oficial ni corresponde al calendario gregoriano.',
    continuityNotes:
      'Cronología interna reconstruida no oficial (`calendarSystem: "black_clover_reconstructed"`, `dateApproximate: true`, `dateCertainty: "aproximada"`). Prohibido etiquetarla como calendario gregoriano sin fuente canónica.',
  },
  {
    id: 'black_clover_joins_black_bulls',
    edition: 'manga',
    calendarSystem: 'black_clover_reconstructed',
    franchise: 'Black Clover',
    workOrContinuity: 'Black Clover (manga original de Yūki Tabata y adaptación principal)',
    title: 'Asta ingresa en los Toros Negros',
    description:
      'Después de superar el examen de admisión de los Caballeros Mágicos desafiando todos los pronósticos, Asta acepta la propuesta de Yami Sukehiro y se incorpora a los Toros Negros.',
    category: 'manga_accion',
    illustrationId: 'manga_black_clover_joins_black_bulls',
    artworkPath: '/assets/manga-block1-15/manga_black_clover_joins_black_bulls.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1632,
    nativeDateLabel: 'c. 1632 (cronología interna reconstruida, no oficial)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    primaryReference:
      'Black Clover, examen de ingreso de los Caballeros Mágicos (Crunchyroll) · Reconstrucción cronológica comunitaria (r/BlackClover)',
    source:
      'Yūki Tabata — Black Clover / Crunchyroll · Reconstrucción cronológica interna comunitaria (r/BlackClover)',
    sourceUrl: 'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    secondarySourceUrl: 'https://www.youtube.com/watch?v=5BCoBo2tXJo',
    referenceYearRationale:
      'Según la reconstrucción cronológica interna comunitaria de Black Clover, el examen de selección de Caballeros Mágicos y la incorporación de Asta a los Toros Negros ocurren meses después de la ceremonia de grimorio dentro del mismo año reconstruido 1632. No es una fecha canónica oficial ni gregoriana.',
    continuityNotes:
      'Comparte el año reconstruido 1632 con la obtención del grimorio de cinco hojas y la derrota de Mars en la mazmorra. Reconstrucción comunitaria aproximada.',
  },
  {
    id: 'black_clover_dungeon_mars_defeat',
    edition: 'manga',
    calendarSystem: 'black_clover_reconstructed',
    franchise: 'Black Clover',
    workOrContinuity: 'Black Clover (manga original de Yūki Tabata y adaptación principal)',
    title: 'Derrota de Mars en la mazmorra',
    description:
      'Durante la exploración de una mazmorra fronteriza llena de trampas arcanas, Asta y Yuno unen fuerzas para vencer al guerrero de cristal Mars del Reino Diamante.',
    category: 'manga_accion',
    illustrationId: 'manga_black_clover_dungeon_mars_defeat',
    artworkPath: '/assets/manga-block1-15/manga_black_clover_dungeon_mars_defeat.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1632,
    nativeDateLabel: 'c. 1632 (cronología interna reconstruida, no oficial)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    primaryReference:
      'Black Clover, arco de la Exploración de la Mazmorra — Reconstrucción cronológica comunitaria (r/BlackClover)',
    source:
      'Yūki Tabata — Black Clover (manga original) · Reconstrucción cronológica interna comunitaria (r/BlackClover)',
    sourceUrl: 'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    secondarySourceUrl: 'https://www.youtube.com/watch?v=5BCoBo2tXJo',
    referenceYearRationale:
      'La exploración de la mazmorra y la victoria conjunta de Asta y Yuno sobre Mars se ubican en la reconstrucción cronológica comunitaria poco después del ingreso de Asta en los Toros Negros, aún en el año reconstruido 1632. No constituye una datación canónica de Yūki Tabata ni un año gregoriano.',
    continuityNotes:
      'Empate anual reconstruido válido en 1632 con los dos hitos iniciales de Asta; calendario interno reconstruido no oficial.',
  },
  {
    id: 'black_clover_royal_knights_selection',
    edition: 'manga',
    calendarSystem: 'black_clover_reconstructed',
    franchise: 'Black Clover',
    workOrContinuity: 'Black Clover (manga original de Yūki Tabata y adaptación principal)',
    title: 'Torneo de selección de los Caballeros Reales',
    description:
      'Los escuadrones del Reino del Trébol compiten en un exigente torneo eliminatorio por equipos para elegir a los Caballeros Reales que asaltarán la fortaleza enemiga.',
    category: 'manga_accion',
    illustrationId: 'manga_black_clover_royal_knights_selection',
    artworkPath: '/assets/manga-block1-15/manga_black_clover_royal_knights_selection.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1633,
    nativeDateLabel: 'c. 1633 (cronología interna reconstruida, no oficial)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    primaryReference:
      'Black Clover, arco de los Caballeros Reales — Reconstrucción cronológica comunitaria (r/BlackClover)',
    source:
      'Yūki Tabata — Black Clover (manga original) · Reconstrucción cronológica interna comunitaria (r/BlackClover)',
    sourceUrl: 'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    secondarySourceUrl: 'https://www.youtube.com/watch?v=7ZQW7st6PjM',
    referenceYearRationale:
      'La reconstrucción cronológica interna comunitaria sitúa el Festival de las Estrellas y el posterior torneo de selección de los Caballeros Reales en el siguiente ciclo anual respecto al capítulo 1, asignándole el año reconstruido 1633. No es una fecha oficial impresa por Yūki Tabata ni pertenece al calendario gregoriano.',
    continuityNotes:
      'Salto de ciclo anual en la reconstrucción comunitaria respecto a 1632 (`dateApproximate: true`, `calendarSystem: "black_clover_reconstructed"`).',
  },
  {
    id: 'black_clover_elf_reincarnation_crisis',
    edition: 'manga',
    calendarSystem: 'black_clover_reconstructed',
    franchise: 'Black Clover',
    workOrContinuity: 'Black Clover (manga original de Yūki Tabata y adaptación principal)',
    title: 'Resolución de la crisis de los elfos',
    description:
      'Cuando la reencarnación masiva de los elfos sacude al Reino del Trébol, Asta y sus compañeros descubren la conspiración demoníaca subyacente y liberan las almas poseídas.',
    category: 'manga_guerra',
    illustrationId: 'manga_black_clover_elf_reincarnation_crisis',
    artworkPath: '/assets/manga-block1-15/manga_black_clover_elf_reincarnation_crisis.webp',
    artworkStatus: 'candidate_art_integrated',
    year: 1633,
    nativeDateLabel: 'c. 1633 (cronología interna reconstruida, no oficial)',
    dateApproximate: true,
    dateCertainty: 'aproximada',
    primaryReference:
      'Black Clover, arco de la Reencarnación de los Elfos — Reconstrucción cronológica comunitaria (r/BlackClover)',
    source:
      'Yūki Tabata — Black Clover / Crunchyroll · Reconstrucción cronológica interna comunitaria (r/BlackClover)',
    sourceUrl: 'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    secondarySourceUrl: 'https://www.youtube.com/watch?v=7ZQW7st6PjM',
    referenceYearRationale:
      'El asalto inmediato de los Caballeros Reales desemboca sin gran salto temporal en la crisis de reencarnación de los elfos y su resolución, por lo que la reconstrucción cronológica comunitaria la mantiene en el año reconstruido 1633. No es un año canónico oficial ni gregoriano.',
    continuityNotes:
      'Comparte el año reconstruido 1633 con el torneo de los Caballeros Reales; precede al salto temporal hacia el arco del Reino de la Pica.',
  },
] as const;

export const MANGA_EXPANSION_BLOCK1_15_DATING_AUDIT: readonly Block1DatingAuditEntry[] = [
  {
    cardId: 'mushoku_rudeus_born',
    illustrationId: 'manga_mushoku_rudeus_born',
    franchise: 'Mushoku Tensei',
    datingBasis: 'official_explicit',
    datingBasisLabel: 'Fecha oficial explícita (novela ligera Vol. 26)',
    eventSourceLabel: 'Mushoku Tensei: Jobless Reincarnation, Vol. 26 (p. 136)',
    eventSourceUrl: 'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    datingSourceLabel: 'Perfil biográfico oficial de Rudeus Greyrat, Vol. 26 (pp. 136 y 147)',
    datingSourceUrl: 'https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/',
    ambiguitiesAndContradictions:
      'Sin ambigüedad en la novela ligera original; las adaptaciones manga o anime omiten fechas explícitas en pantalla, por lo que prima la novela ligera.',
  },
  {
    cardId: 'mushoku_displacement_incident',
    illustrationId: 'manga_mushoku_displacement_incident',
    franchise: 'Mushoku Tensei',
    datingBasis: 'official_explicit',
    datingBasisLabel: 'Fecha oficial explícita (novela ligera Vol. 26)',
    eventSourceLabel: 'Mushoku Tensei: Jobless Reincarnation, Vol. 26 (p. 136)',
    eventSourceUrl: 'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    datingSourceLabel: 'Perfil biográfico oficial de Rudeus Greyrat, Vol. 26 (pp. 136 y 147)',
    datingSourceUrl: 'https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/',
    ambiguitiesAndContradictions:
      'Comparte el año Armored Dragon Era 417 con la entrada biográfica de Ruquag; en el motor de CRONOCOMIC este empate es completamente válido y no supone error.',
  },
  {
    cardId: 'mushoku_ruquag_mercenary_band',
    illustrationId: 'manga_mushoku_ruquag_mercenary_band',
    franchise: 'Mushoku Tensei',
    datingBasis: 'official_explicit',
    datingBasisLabel: 'Fecha oficial explícita (novela ligera Vol. 26)',
    eventSourceLabel: 'Mushoku Tensei: Jobless Reincarnation, Vol. 26 (p. 136)',
    eventSourceUrl: 'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    datingSourceLabel: 'Perfil biográfico oficial de Rudeus Greyrat, Vol. 26 (pp. 136 y 147)',
    datingSourceUrl: 'https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/',
    ambiguitiesAndContradictions:
      'Aunque algunos resúmenes secundarios confunden el año de creación formal con la consolidación posterior de la compañía en Sharia, el perfil biográfico oficial del Vol. 26 consigna 417 y se respeta esa fecha exacta (empate válido con el Incidente de Teletransportación).',
  },
  {
    cardId: 'mushoku_magic_university_graduation',
    illustrationId: 'manga_mushoku_magic_university_graduation',
    franchise: 'Mushoku Tensei',
    datingBasis: 'official_explicit',
    datingBasisLabel: 'Fecha oficial explícita (novela ligera Vol. 26)',
    eventSourceLabel: 'Mushoku Tensei: Jobless Reincarnation, Vol. 26 (p. 136)',
    eventSourceUrl: 'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    datingSourceLabel: 'Perfil biográfico oficial de Rudeus Greyrat, Vol. 26 (pp. 136 y 147)',
    datingSourceUrl: 'https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/',
    ambiguitiesAndContradictions:
      'Sin contradicción dentro de la cronología oficial del Vol. 26; debe mantenerse siempre en Armored Dragon Era 419 sin convertir a calendario gregoriano.',
  },
  {
    cardId: 'mushoku_biheiril_seventh_power',
    illustrationId: 'manga_mushoku_biheiril_seventh_power',
    franchise: 'Mushoku Tensei',
    datingBasis: 'official_explicit',
    datingBasisLabel: 'Fecha oficial explícita (novela ligera Vol. 26)',
    eventSourceLabel: 'Mushoku Tensei: Jobless Reincarnation, Vol. 26 (p. 147)',
    eventSourceUrl: 'https://fliphtml5.com/utpiy/yjix/Mushoku_Tensei%2C_Vol_26/147/',
    datingSourceLabel: 'Perfil biográfico oficial de Rudeus Greyrat, Vol. 26 (pp. 136 y 147)',
    datingSourceUrl: 'https://fliphtml5.com/XxyeetYT/unzv/Mushoku_Tensei_Jobless_Reincarnation_Volume_26/136/',
    ambiguitiesAndContradictions:
      'Sin ambigüedad en la edición oficial de la novela ligera (Armored Dragon Era 430); corresponde al desenlace de la campaña de Biheiril en los volúmenes finales.',
  },
  {
    cardId: 'bleach_ichigo_shinigami_powers',
    illustrationId: 'manga_bleach_ichigo_shinigami_powers',
    franchise: 'Bleach',
    datingBasis: 'secondary_reconstruction',
    datingBasisLabel: 'Reconstrucción secundaria (no explícita en el manga)',
    eventSourceLabel: 'Bleach — Manga original de Tite Kubo (cap. 1) / Fiction Horizon',
    eventSourceUrl: 'https://fictionhorizon.com/bleach-timeline-of-events-explained/',
    datingSourceLabel: 'Specter Scans — Bleach Timeline of Events',
    datingSourceUrl: 'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    ambiguitiesAndContradictions:
      'Tite Kubo no imprime el año 2001 en el manga. El anclaje en 2001 procede de reconstrucción secundaria (coincidencia con el inicio contemporáneo de la serie y fechas escolares internas). Existe el riesgo habitual de confundirlo con el año de estreno editorial, por lo que queda documentado como aproximado.',
  },
  {
    cardId: 'bleach_rescue_rukia',
    illustrationId: 'manga_bleach_rescue_rukia',
    franchise: 'Bleach',
    datingBasis: 'secondary_reconstruction',
    datingBasisLabel: 'Reconstrucción secundaria (no explícita en el manga)',
    eventSourceLabel: 'Bleach — Arco de la Sociedad de Almas / Fiction Horizon',
    eventSourceUrl: 'https://fictionhorizon.com/bleach-timeline-of-events-explained/',
    datingSourceLabel: 'Specter Scans — Bleach Timeline of Events',
    datingSourceUrl: 'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    ambiguitiesAndContradictions:
      'Año absoluto no impreso en el manga; la secuencia relativa de meses dentro del primer verano de la historia sí es sólida, pero el año gregoriano 2001 depende de la reconstrucción secundaria.',
  },
  {
    cardId: 'bleach_aizen_defeat',
    illustrationId: 'manga_bleach_aizen_defeat',
    franchise: 'Bleach',
    datingBasis: 'secondary_reconstruction',
    datingBasisLabel: 'Reconstrucción secundaria (no explícita en el manga)',
    eventSourceLabel: 'Bleach — Batalla de Karakura / Fiction Horizon',
    eventSourceUrl: 'https://fictionhorizon.com/bleach-timeline-of-events-explained/',
    datingSourceLabel: 'Specter Scans — Bleach Timeline of Events',
    datingSourceUrl: 'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    ambiguitiesAndContradictions:
      'Algunas guías no oficiales difieren ligeramente en el mes exacto de la batalla, pero coinciden en situarla dentro del mismo año reconstruido 2001, antes del salto temporal de diecisiete meses.',
  },
  {
    cardId: 'bleach_fullbring_restored',
    illustrationId: 'manga_bleach_fullbring_restored',
    franchise: 'Bleach',
    datingBasis: 'secondary_reconstruction',
    datingBasisLabel: 'Reconstrucción secundaria derivada de salto temporal interno',
    eventSourceLabel: 'Bleach — Arco Fullbring / Fiction Horizon',
    eventSourceUrl: 'https://fictionhorizon.com/bleach-timeline-of-events-explained/',
    datingSourceLabel: 'Specter Scans — Bleach Timeline of Events',
    datingSourceUrl: 'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    ambiguitiesAndContradictions:
      'El desfase de diecisiete meses tras Aizen sí consta en la obra, pero la cifra absoluta 2003 hereda el carácter aproximado del anclaje secundario de 2001.',
  },
  {
    cardId: 'bleach_wandenreich_invasion',
    illustrationId: 'manga_bleach_wandenreich_invasion',
    franchise: 'Bleach',
    datingBasis: 'secondary_reconstruction',
    datingBasisLabel: 'Reconstrucción secundaria (acontecimiento en fuente oficial)',
    eventSourceLabel: 'Sitio oficial de Bleach: Thousand-Year Blood War (Story)',
    eventSourceUrl: 'https://bleach-anime.com/en/story/story.html',
    datingSourceLabel: 'Bleach: Brave Souls (TYBW) + Specter Scans Timeline',
    datingSourceUrl: 'https://specterscans.me/series/bleach/wiki/timeline-of-events',
    ambiguitiesAndContradictions:
      'Las fuentes oficiales detallan el acontecimiento y su posición inmediatamente posterior al arco Fullbring, pero no publican un año gregoriano explícito; 2003 proviene de reconstrucción secundaria.',
  },
  {
    cardId: 'black_clover_five_leaf_grimoire',
    illustrationId: 'manga_black_clover_five_leaf_grimoire',
    franchise: 'Black Clover',
    datingBasis: 'secondary_reconstruction',
    datingBasisLabel: 'Reconstrucción comunitaria interna (no oficial, no gregoriana)',
    eventSourceLabel: 'Black Clover — Manga original / Crunchyroll (ceremonia y reclutamiento)',
    eventSourceUrl: 'https://www.youtube.com/watch?v=5BCoBo2tXJo',
    datingSourceLabel: 'r/BlackClover — A timeline from chapter 1',
    datingSourceUrl: 'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    ambiguitiesAndContradictions:
      'Yūki Tabata no ofrece una era numérica oficial; 1632 es una convención interna reconstruida por la comunidad a partir de edades y saltos temporales. Existe riesgo de confusión si alguien lo asume como año gregoriano, por lo que queda etiquetado expresamente como calendario interno reconstruido no oficial.',
  },
  {
    cardId: 'black_clover_joins_black_bulls',
    illustrationId: 'manga_black_clover_joins_black_bulls',
    franchise: 'Black Clover',
    datingBasis: 'secondary_reconstruction',
    datingBasisLabel: 'Reconstrucción comunitaria interna (no oficial, no gregoriana)',
    eventSourceLabel: 'Crunchyroll — Asta es reclutado en los Toros Negros',
    eventSourceUrl: 'https://www.youtube.com/watch?v=5BCoBo2tXJo',
    datingSourceLabel: 'r/BlackClover — A timeline from chapter 1',
    datingSourceUrl: 'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    ambiguitiesAndContradictions:
      'El intervalo de seis meses entre la ceremonia del grimorio y el examen de los Caballeros Mágicos sí aparece en la obra, pero la etiqueta numérica 1632 es reconstrucción comunitaria no oficial.',
  },
  {
    cardId: 'black_clover_dungeon_mars_defeat',
    illustrationId: 'manga_black_clover_dungeon_mars_defeat',
    franchise: 'Black Clover',
    datingBasis: 'secondary_reconstruction',
    datingBasisLabel: 'Reconstrucción comunitaria interna (no oficial, no gregoriana)',
    eventSourceLabel: 'Black Clover — Exploración de la Mazmorra / Crunchyroll',
    eventSourceUrl: 'https://www.youtube.com/watch?v=5BCoBo2tXJo',
    datingSourceLabel: 'r/BlackClover — A timeline from chapter 1',
    datingSourceUrl: 'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    ambiguitiesAndContradictions:
      'Cronología relativa clara (primera gran misión tras ingresar en los Toros Negros), pero el año 1632 depende por entero de la reconstrucción comunitaria no oficial.',
  },
  {
    cardId: 'black_clover_royal_knights_selection',
    illustrationId: 'manga_black_clover_royal_knights_selection',
    franchise: 'Black Clover',
    datingBasis: 'secondary_reconstruction',
    datingBasisLabel: 'Reconstrucción comunitaria interna (no oficial, no gregoriana)',
    eventSourceLabel: 'Black Clover — Torneo de Caballeros Reales / Crunchyroll',
    eventSourceUrl: 'https://www.youtube.com/watch?v=7ZQW7st6PjM',
    datingSourceLabel: 'r/BlackClover — A timeline from chapter 1',
    datingSourceUrl: 'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    ambiguitiesAndContradictions:
      'El paso al año reconstruido 1633 refleja el transcurso de un ciclo anual interno desde el inicio del manga; no cuenta con numeración canónica confirmada por Yūki Tabata.',
  },
  {
    cardId: 'black_clover_elf_reincarnation_crisis',
    illustrationId: 'manga_black_clover_elf_reincarnation_crisis',
    franchise: 'Black Clover',
    datingBasis: 'secondary_reconstruction',
    datingBasisLabel: 'Reconstrucción comunitaria interna (no oficial, no gregoriana)',
    eventSourceLabel: 'Black Clover — Crisis de los elfos / Crunchyroll',
    eventSourceUrl: 'https://www.youtube.com/watch?v=7ZQW7st6PjM',
    datingSourceLabel: 'r/BlackClover — A timeline from chapter 1',
    datingSourceUrl: 'https://www.reddit.com/r/BlackClover/comments/efpszp/a_timeline_from_chapter_1/',
    ambiguitiesAndContradictions:
      'Sucede inmediatamente tras la selección de los Caballeros Reales; el año 1633 es una reconstrucción comunitaria aproximada y nunca debe confundirse con una fecha gregoriana.',
  },
] as const;

export const MANGA_EXPANSION_BLOCK1_DATED_15_PACK = {
  id: 'manga_expansion_block1_dated_15_staged',
  name: 'CRONOCOMIC MANGA — Nueva Expansión · Bloque 1.0 (15 cartas fechadas en staging)',
  version: '1.0-research-staged-partial-15-of-18',
  edition: 'manga' as const,
  status: 'candidate_art_integrated_inactive' as const,
  activeInGame: false as const,
  integratedInCandidate100: false as const,
  artworkReady: true as const,
  datedCount: MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS.length,
  pendingSoloLevelingCount: 3 as const,
  totalBlockManifestCount: 18 as const,
  cards: MANGA_EXPANSION_BLOCK1_DATED_15_RECORDS,
  datingAudit: MANGA_EXPANSION_BLOCK1_15_DATING_AUDIT,
} as const;
