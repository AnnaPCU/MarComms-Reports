# PROJECT_CONTEXT.md — MarComms Reports (Control Union / PCU Group)

> **Memoria de continuidad.** Este archivo es la fuente de verdad del **estado
> actual** del proyecto, para que cualquier sesión (humana o de Claude Code) pueda
> retomar sin perder contexto. Si algo acá contradice a `CLAUDE.md`, manda este
> archivo: es el que se actualiza en cada sesión.
>
> Documentación complementaria:
> - `CLAUDE.md` — reglas permanentes: marca, stack, convenciones.
> - `docs/DECISIONES.md` — el **porqué** de los criterios (lo que no se deduce
>   leyendo el código: honestidad de datos, monedas, campañas parciales, idioma…).
> - `docs/historial-pedidos.md` — registro textual de lo que pidió el equipo,
>   sesión por sesión. Las conversaciones no viajan entre cuentas: esto sí.

_Última actualización: vista **Planes** (informe mensual N.º 1 del plan de
Control Union USA · mercado orgánico) · Webinar EmpCo 2026 (Peterson Solutions Iberoamérica,
cuenta nueva `psi` en Webinars y Email) · Webinar Plastic Packaging (Sep 2026)
completo (LinkedIn desde capturas, costo, link fijo al pipeline) + su campaña de
email, ingresados por `metricas/` con tooling nuevo (`scripts/webinars/`) ·
traducción EN revisada en todos los pilares ·
Social Agosto 2026 · vista por CLIENTE (unidad de negocio + país/región, para clientes
con más de un pilar) · Paid Agosto 2026 (CU Estados Unidos, EUR→ARS, campañas
parciales) · marca MarComms como principal · toggle ES/EN en los 5 pilares ·
Email y Webinars con datos reales (webinar EUDR)._

---

## 1. Objetivo

Dashboard web multi-pilar de **analytics de marketing** para Control Union /
Peterson Solutions (grupo "PCU"). Muestra reportes por **pilar** (Social, Paid,
Website, Email, Webinars), por **cuenta/región** y por **período** (mes o
trimestre), con KPIs, gráficos, embudos, insights y recomendaciones.

## 2. Usuarios previstos

Equipo interno de MarComms. **Login compartido** (una sola contraseña, un solo
rol). No hay gestión de usuarios ni permisos.

## 3. Flujo principal (cómo se usa)

1. Login con la contraseña del equipo (`VITE_SHARED_PASSWORD`).
2. Header: logo dinámico según la marca de la cuenta + selector de **cuenta** y
   **período** + badge de estado + **Descargar** (HTML) + Salir.
3. Nav de 5 pilares + **Clientes**. Cada pilar muestra su reporte para (cuenta,
   período). **Clientes** cruza los pilares: se elige un cliente (unidad de
   negocio + país/región) y arranca en una vista General con lo más importante
   de cada pilar; la botonera permite entrar a cada pilar con la misma vista
   que tendría entrando por el pilar. Solo aparecen los clientes con **más de
   un pilar con datos** (ver §7).
4. Si no hay datos para esa combinación → **"Sin información suficiente"** (nunca
   se inventan números).
5. **Descargar**: baja la vista actual como HTML interactivo offline.

**Cómo entran los datos (importante):** los datos viven en el **seed en código**
(`src/data/*Seed.js`). Los carga el equipo de desarrollo (yo, Claude) a partir de
los Excel/CSV que provee el usuario → commit → deploy. **No hay import por la web
ni base de datos.** Cualquiera que abra la URL ve los mismos datos (van en el
bundle publicado).

**Dos canales de entrega de archivos (desde Ago 2026):**

1. **Paid Media y Website** → Tomás adjunta los archivos directamente en su
   conversación de Claude (como siempre).
2. **Social Media, Email Marketing y Webinars** → los responsables de cada
   pilar dejan los exports crudos en la carpeta **`metricas/`** del repo
   (una subcarpeta por pilar, una carpeta `AAAA-MM` por mes). Ver
   `metricas/README.md` para reglas y nomenclatura. Al procesar un mes,
   Claude corre el tooling del pilar, verifica, deploya y mueve la carpeta
   a `metricas/<pilar>/_procesados/`. Las carpetas de mes que NO están en
   `_procesados/` son las pendientes.

## 4. Arquitectura y stack

- **React 18 + Vite 5**, **Tailwind 3**, **Recharts**, **lucide-react**. Sin
  Next.js. Deploy en **Vercel** (auto-deploy desde `main`).
- **Sin backend / sin base de datos.** Fuente de datos = seed en código.
- Capas: `UI (componentes) → hooks → services → seed`. La UI no toca el seed
  directo; habla con los *services* (`socialService`, `paidService`,
  `websiteService`), que son accesores síncronos del seed.
- **Modo embed**: `main.jsx` detecta `window.__REPORT_EMBED__` (HTML descargado) y
  monta `EmbedApp`, que renderiza una sola vista con un snapshot de datos embebido.

## 5. Estructura de archivos (lo importante)

```
src/
  App.jsx                     layout, estado {pilar,cuenta,período}, header, nav, descarga
  main.jsx                    entrada; App normal o EmbedApp (HTML descargado)
  pilares/registry.jsx        conecta cada pilar con su vista, cuentas y períodos (+ clientes)
  constants/
    pilares.js                los 5 pilares (id, fuentes, ícono, ready) + entrada de nav Clientes
    clients.js                mapa cliente (unidad + país) → cuenta de cada pilar (ver §7) + entidades de HubSpot (`crmEntities`)
    crm.js                    cuenta de cada pilar → entidades de HubSpot (card «Deals generados»)
    periods.js                meses y trimestres 2026
    brand.js                  tokens de color CU, paleta charts, logos por cuenta
    glossaries.js             glosarios de los 5 pilares
  data/
    socialSeed.js             estructura + audiencia Social (9 cuentas); los meses vienen de socialMonthly.js
    socialMonthly.js          KPIs y top posts por cuenta y mes (Ene–Sep 2026), generado por scripts/linkedin/
    socialLatam.js / socialNorthAm.js / socialPsIberia.js  segmentación por país de CU Latinoamérica, CU North America y PS Iberia & Americas
    paidSeed.js               datos reales Paid (pt, es, cuc, psar, cuus, cuar, pcues, pcuar; ver §6)
    paidMetaGeo.js            registro de las campañas de Meta Ads (una por archivo en paidMeta/, generadas por scripts/paid/build_meta.py)
    websiteSeed.js            datos reales Website (CU Argentina, Q1 2026)
    crmSeed.js                deals de MarComms en HubSpot (generados/MQL/WON por origen, entidad y mes), generado por scripts/crm/
  services/                   socialService, paidService, websiteService… (seed-only)
                              clientService: qué pilares/períodos tiene cada cliente + paquete de la vista General
                              crmService: totales de HubSpot por cliente, cuenta de pilar y período (sin mezclar monedas)
  hooks/                      useSocialMonthly, usePaidMonthly, useClientOverview (seed-only + embed)
  components/
    shared/                   KpiCard, ChartCard, SectionHeader, Funnel, InsightsPanel,
                              PerformancePanels (Conclusiones + Próximos pasos), NoDataScreen…
    paid/                     PaidApp, PaidFunnel, PaidCharts, CampaignsTable, ComparativeCampaigns
    social/                   SocialApp, AudienceCharts, PostsTable, ComparativeView
    website/                  WebsiteApp (sub-tabs Website/SEO)
    email/                    EmailApp, EmailCharts, HotLeadsTable (Mailchimp)
    webinars/                 WebinarMixReport (reporte mixto por evento) + WebinarsApp
    clients/                  ClientApp (botonera General + pilares, período por pilar) + ClientOverview
    brand/                    Logo/MarCommsLogo/ClientLogo, BrandBars, Tagline
    embed/                    EmbedApp (render del HTML descargable)
  utils/
    paidInsights.js           insights/diagnóstico/próximos pasos + scoreCampaigns (Paid)
    socialInsights.js         insights/diagnóstico/próximos pasos (Social) + ESG
    socialYearInsights.js     agregados e insights del "Resumen del Año" (Social)
    websiteInsights.js        insights/diagnóstico/próximos pasos (Website/SEO)
    emailInsights.js          insights/diagnóstico/próximos pasos (Email) + benchmarks B2B
    clientSummary.js          vista General por cliente: hero/líneas/insights por pilar (reusa los generadores)
    mailchimp/                lógica pura: leads (parseo/detección de columnas),
                              aggregate (métricas/comparativa/hot leads), build (compone campaña)
    esg.js                    clasificador ESG por keywords (+ ESG_NAME_EN)
    paidI18n.js / emailI18n.js / socialI18n.js / websiteI18n.js / webinarsI18n.js / clientI18n.js
                              diccionarios ES/EN de cada pilar y de la vista por cliente (ver §7 idioma)
    reportLang.js             idioma inicial del reporte (lee __REPORT_EMBED__.lang)
    campaignPartial.js        días activos de una campaña que arrancó a mitad de mes
    format.js                 fmt/num/pct/computeDelta (es-AR)
    hasData.js                regla de honestidad de datos
    snapshot.js / exportHtml.js  descarga de la vista como HTML
```

## 6. Formato de los Excel (Paid Media — Google Ads)

El export mensual de Google Ads (Search) que provee el usuario:

Son **3 CSV por mes** (ver `scripts/paid/README.md` para el detalle):
rendimiento de campaña, semanal por grupo de anuncios y términos + palabras clave.

- Traen **2 filas de preámbulo** (título + rango de fechas) antes del encabezado:
  el tooling las saltea, no hay que borrarlas.
- Columnas usadas: `Campaña · Impr. · Clics · CTR · Código de moneda · CPC medio ·
  Coste · Conversiones · Coste/conv. · Tasa de conv.`
- El informe de términos **debe** incluir la columna `Campaña`: hay nombres de
  grupo repetidos entre cuentas (PEFC, GRS, GOTS, Smeta, ISCC…) y sin ella no se
  pueden atribuir.
- El nombre de campaña trae prefijo de cuenta/mercado: `CU España - IFS - SEARCH`,
  `PS Argentina - SuSe - ESG / Reportes - Search`, etc. → se separa por **mercado**
  (prefijo) en las cuentas y se limpia el nombre visible. Prefijo desconocido =
  error del script (no se asigna a ciegas).
- Números en formato es: el `.` es **siempre** separador de miles (`5.561`) y la
  `,` el decimal (`103366,25`). Los totales por cuenta se **calculan** sumando
  campañas y derivando CTR/CPC/tasas, y se validan contra el semanal.
- **Moneda**: hasta julio 2026 el export venía en **EUR**; desde agosto 2026 viene
  en **ARS** (cambio de cuenta de Google Ads). Ver §7.

> Social (LinkedIn) y Website (GA4/Search Console): sus formatos de export reales
> aún no se documentaron; los datos actuales se cargaron a mano en el seed.

### Cuentas Paid actuales (Agosto 2026, ARS)

| Cuenta | slug | logo | Agosto: impr · clics · coste · conv |
|--------|------|------|-------------------------------------|
| PS Argentina | `psar` | Peterson | 11.507 · 503 · 350.121,76 ARS · 0 |
| CU España | `es` | CU | 4.154 · 170 · 374.884,93 ARS · 1 (CAEs) |
| CU Canadá | `cuc` | CU | 911 · 62 · 269.062,08 ARS · 1 (Forestry) |
| CU Portugal | `pt` | CU | 858 · 67 · 140.993,70 ARS · 0 |
| CU Estados Unidos | `cuus` | CU | 179 · 12 · 89.322,29 ARS · 0 |

- `cuus` arranca en agosto 2026 con dos campañas de Organic (USDA NOP y
  PrimusGFS) **creadas el 21/8** → 11 de 31 días (ver campañas parciales en §7).
- La campaña `Car` de CU España **pasó a llamarse `CAEs`** en agosto: es la misma
  (mismos grupos), y los meses previos están renombrados para que el acumulado
  anual no la parta en dos.
- `cuar` (CU Argentina) existe solo para las campañas GEO de Meta Ads.

## 7. Reglas de negocio

- **Honestidad de datos** (`hasData.js`): sin filas reales para (cuenta, período)
  → "Sin información suficiente". Nunca inventar/estimar.
- **Marca**: MarComms (el equipo que produce los reportes) es la marca
  **principal** — logo horizontal arriba a la izquierda del header, logo chico al
  pie enfrentado al tagline, e isotipo como favicon de la app y de todos los
  descargables. El logo del **cliente** (CU / Peterson) va en segundo plano: chico,
  sin etiqueta y con tope de ancho. Assets en `public/marcomms-*`, originales en
  `assets/marca/marcomms/`. Tokens de color CU, tipografía Ubuntu y paleta de
  charts fija siguen igual (`brand.js`); tagline "The Proof to Your Promise" al pie.
- **Idioma del código**: UI y comentarios en español (argentino);
  variables/funciones en inglés.
- **Idioma del reporte (ES/EN)**: los 5 pilares tienen botonera ES/EN, con español
  por defecto. Cada pilar tiene su diccionario `*I18n.js` y sus generadores de
  insights reciben `lang`. Al **descargar**, el diálogo pregunta el idioma
  principal del archivo (viaja en `__REPORT_EMBED__.lang` y lo lee `initialLang()`);
  adentro del HTML el toggle sigue funcionando. Glosarios EN: `*En` en
  `glossaries.js`. Formato numérico: es-AR en español, en-US en inglés.
- **Monedas**: nunca se convierte de una moneda a otra. Cada mes se muestra con la
  moneda con la que se reportó; en el Resumen del Año y la Comparativa los importes
  se muestran como **sumatoria por moneda** (`977,84 EUR + 374.884,93 ARS`) sobre el
  año completo, mientras que los volúmenes se suman normalmente. Los gráficos de
  coste usan un eje por moneda (anual) o solo la moneda vigente (comparativa).
- **Campañas parciales**: una campaña que arrancó a mitad de mes lleva
  `startedOn: 'AAAA-MM-DD'` en el seed (fecha de creación, del historial de cambios
  de Google Ads). `campaignPartial.js` calcula los días activos y la UI avisa con
  chip «Parcial · N días», banner en el detalle e insight propio.
- **Vista por cliente** (`src/constants/clients.js`): un cliente es una unidad de
  negocio (Control Union / Peterson Solutions) + país o región, y mapea
  explícitamente la cuenta de cada pilar (las cuentas nunca se compartieron
  entre pilares: Social `cue`, Paid `es`, Website `cues` son el mismo cliente).
  **Solo tiene vista propia si tiene más de un pilar con datos**; con un solo
  pilar alcanza con la vista del pilar. La vista General muestra el **último
  período con datos de cada pilar** (pueden ser distintos: Social Jul, Paid
  Ago, Website Q2) y lo dice en cada tarjeta. Cuando la cuenta mapeada tiene
  un alcance distinto al del cliente (cuenta regional, campaña conjunta CU+PS,
  solo GEO de Meta), la vista lo aclara con «Alcance: …». Social por país usa
  la segmentación por hashtag de la cuenta regional. Clientes hoy (13):
  CU España, Portugal, Latinoamérica, Argentina, Brasil, Chile, México, Perú,
  North America, Estados Unidos, Canadá; PS Iberia y PS Americas.

## 8. Tipos de reporte (estructura por pilar)

Estructura común (orden): **Insights (Plan de Acción)** → **KPIs** → **Embudo** →
gráficos/tabla propios del pilar → **Lectura de Performance (diagnóstico)** →
**Próximos Pasos** → **Glosario**. Los insights/diagnóstico/próximos pasos se
**generan de las métricas reales** (no hardcodeados).

- **Paid**: embudo Impresión→Clic→Lead + cost cards; gráficos Inversión vs Clics y
  Reparto de Impresiones; tabla de campañas con badges de estado. Selector
  **Vista/Campaña**: global · una campaña (drill-down) · **Comparativa** (ranking
  por score de efectividad + 4 gráficos + radar).
- **Social**: embudo Impresión→Clic→Visitas al perfil; charts de audiencia; tabla
  de posts por pilar ESG; vista **Comparativa multi-cuenta**.
- **Website**: sub-tabs **Website** (embudo Vista→Sesión→Conversión) y **SEO**
  (embudo Impresión→Clic), cada uno con top-lists y chart.
- **Email**: embudo Entregados→Aperturas→Clics; KPIs con benchmarks B2B;
  comparativa de la secuencia; tabla de hot leads con prioridad por clics.
- **Webinars**: reporte **mixto por evento** (no mensual). Botonera de vistas
  General · Webinar · Email Marketing · Social Media, cada una con su glosario.
  Cruza Livestorm/Teams + Mailchimp + LinkedIn + HubSpot: key insights, países,
  embudo, engagement, atribución de registros, deals priorizados por scoring
  0-100, encuestas y oportunidad comercial. El plan de acción solo se ve en la
  descarga interna. La proyección de «pipeline potencial» se descartó (ver
  `docs/DECISIONES.md` §3).
- **Clientes** (vista transversal): ficha del cliente → hero cards (una por
  pilar, su métrica principal del último período) → Plan de Acción por pilar
  (los primeros insights de cada generador, etiquetados por pilar) → tarjetas
  de resumen por pilar con «Ver vista completa →» → Lectura de Performance
  (un diagnóstico por pilar) → Próximos Pasos por pilar (solo interno) →
  glosarios de los pilares involucrados. Los botones de pilar renderizan el
  **mismo componente del pilar** con la cuenta mapeada (y el país, si
  segmenta) y una botonera de período propia (meses/trimestres/eventos con
  datos + Resumen del Año). La descarga HTML baja **solo la vista General**;
  los reportes completos de cada pilar se descargan desde su pilar.

## 9. Estado de cada módulo

| Módulo | Estado |
|--------|--------|
| Social Media | ✅ Completo (Ene–Oct 2026, 9 cuentas) + **trimestres Q1–Q3** (suma de los 3 meses, también por país) + comparativa + reportes por país (CU Latinoamérica, CU North America y PS Iberia & Americas — esta última desde agosto) + Resumen del Año (tooling: `scripts/linkedin/`). Agosto fue el primer mes ingresado por `metricas/social-media/` |
| Paid Media | ✅ Completo (Feb–Nov 2026; 8 cuentas de Google Ads desde septiembre: suman Control Union Argentina, PCU España y PCU Argentina) + drill-down + detalle por grupo + Resumen del Año + comparativa + campañas de Meta Ads como reporte propio (GEO Aapresid). Ingesta por carpeta `metricas/paid-media/` (Google Ads por mes, Meta por campaña; tooling: `scripts/paid/`) · campaña en paralelo Google + Meta: IFPA · Oct 2026 (CU Estados Unidos, `scripts/paid/build_parallel.py`) y TecnoManí · Nov 2026 (PS Argentina) |
| Website (GA + SEO) | ✅ Q1+Q2 2026 (12 cuentas) y **Q3 2026** (10 cuentas, de los reportes trimestrales .md de GA4 + Search Console del 9/10; ahora también con SEO de Peterson). CU Estados Unidos y CU Canadá en Q3 salen del reporte de North America segmentado por país (12 cuentas en total). + Resumen del Año + comparativa. Tooling: `scripts/website/md_to_seed.py` |
| Email Marketing | ✅ Ocho campañas reales: `psar` (Peterson Solutions Argentina) m10 — Newsletter general (2 envíos) · `cups` (Control Union + Peterson Solutions Latinoamérica) m08 — webinar EUDR · `cug` (Control Union Global) m09 — webinar Plastic Packaging · `psi` (Peterson Solutions Iberoamérica) m09 — webinar EmpCo 2026 · `psus` (Peterson Solutions Estados Unidos) m10 — webinar Fueling Conversations (14 envíos: base actual, base nueva y 2 post-webinar) · `cuus` (Control Union Estados Unidos) m10 — tres campañas one shot con botonera de campaña: «PCU x Fairly Made · Networking Event» (Textile Exchange), «SMETA · Campaign 3» e «IFPA» (3 envíos) (tooling: `scripts/mailchimp-to-seed.mjs`) |
| Webinars | ✅ Reporte mixto por evento, cuatro cuentas: **CU Latinoamérica** (Webinar EUDR · Ago 2026; ISO 14064 oculto a pedido del equipo), **CU Global** (Webinar Plastic Packaging · Sep 2026, en inglés; LinkedIn cargado desde capturas el 16/9), **Peterson Solutions Iberoamérica** (Webinar EmpCo 2026 · 10/9/2026, en español, logo Peterson) y **Peterson Solutions Estados Unidos** (Webinar Fueling Conversations · 16/10/2026, en inglés, Excel «por segmentos»: show rate sobre externos y sin score numérico). Tooling: `scripts/webinars/build_event.py` |
| Planes (vista) | ✅ Informe mensual de septiembre 2026 del plan regional de Control Union USA · mercado orgánico («Control Union North America · Organic»): objetivo, resumen del mes, KPIs operativos (3) y de performance (2) en una fila, 8 entregables completados + 4 en curso, 5 iniciativas de generación de demanda. Descarga en HTML interactivo o **PDF** (impresión del navegador, sin encabezados ni pies del navegador). Columna «Link» en entregables completados: landings USDA Organic y PrimusGFS, benchmarking (Excel), decisión de marca CUC (imagen), pipeline en HubSpot (en «Base de datos de la herramienta comercial»), perfil de LinkedIn de Karl, benchmarking digital (PowerPoint) e informe de mercado USDA (PDF). Seed: `src/data/plansSeed.js` |
| Planes · Peterson Solutions Argentina | ✅ Hoja «PS Argentina» del Excel de seguimiento (versión 8/10), **un informe por mes**: agosto 2026 (5 entregables, con la comunicación del webinar EmpCo el 20/8; 2.001 contactos por BBDD; deals y MQLs **pendientes del equipo**) y septiembre 2026 (5 completados + grupo «Tareas de octubre» con el estado del Excel: 2 completadas, 1 en curso, 1 pendiente; 3 reuniones; 76 contactos por BBDD; 70 deals y 1 MQL) |
| Planes · Control Union Argentina | ✅ Hoja «CU Argentina», informe de septiembre 2026 (8 completados y 2 en curso del mes + grupo «Tareas de octubre»: 3 en curso, 2 pendientes; 2 reuniones; 786 contactos por BBDD de la base GHG; 340 deals y 2 MQLs). Sin objetivo del plan, a pedido del equipo |
| Descarga HTML | ✅ Funciona (snapshot embebido, multi-período en un archivo, elección de idioma) |
| Idioma ES/EN | ✅ En los 5 pilares + elección al descargar |
| Marca MarComms | ✅ Logo principal en header y pie + favicon propio |
| Login compartido | ✅ Funciona (localStorage) |
| Vista por cliente | ✅ 13 clientes con más de un pilar (mapa en `constants/clients.js`), vista General + entrada a cada pilar, descarga de la General |
| CRM (HubSpot) | ⏸️ **Oculto en la UI** desde el 9/10/2026 (`CRM_UI_ENABLED = false` en `constants/crm.js`): datos al 6/10/2026, service, tooling y tests intactos para reactivarlo. Criterios en `docs/DECISIONES.md` §14; tooling `scripts/crm/` |

## 10. Decisiones tomadas

1. **Supabase descartado.** La app corre 100% con seed en código. Motivo: el
   requisito es "que los datos persistan para cualquiera que entre desde un
   navegador", y el seed en el bundle ya lo cumple sin base de datos. Se eliminó
   todo el andamiaje: cliente Supabase, servicios con branch `if (supabase)`,
   realtime, import por UI y la función serverless de autoimport. La carpeta
   `supabase/` y los `SETUP_SUPABASE.md` / `SETUP_AUTOIMPORT.md` se eliminaron del
   repo en septiembre 2026 para que no confundan; si alguna vez hace falta el
   modelo de datos, está en el historial de git.
2. **Import por la web retirado.** Los datos se cargan por código (commit → deploy).
3. **Recharts** para todos los gráficos (no Chart.js), por convención del stack.
4. **Clientes por pilar** (no compartidos entre pilares).

## 11. Pendientes

- Formatos de export reales de GA4 / Search Console (documentar columnas cuando
  lleguen los próximos exports).
- **Vista por cliente**: revisar con el equipo dos mapeos que son criterio y no
  dato (ver `docs/DECISIONES.md` §11): la campaña de Email «CU + PS
  Latinoamérica» y los webinars (cuenta global `cu`, audiencia LATAM) cuelgan
  de **CU Latinoamérica**; la cuenta LinkedIn «PS Iberia & Americas» alimenta
  a **PS Iberia** y a **PS Americas** con la aclaración de alcance.
- Resueltos: el ticket promedio EUDR ya no hace falta (la proyección de
  pipeline se descartó); el 31/8 en cero de las campañas de CU Estados Unidos
  se corroboró y en septiembre fluyen normal.
- **Webinar EmpCo 2026**: faltan las capturas de los otros dos posteos de
  LinkedIn del evento que aparecen en el export de agosto de PS Iberia &
  Americas (video de 1.236 impresiones y orgánico de 1.172 al 31/8).
- Opcional: extender drill-down/comparativa a Social por cuenta si se pide.
- **CRM (HubSpot)**, a validar con el equipo (supuestos de `docs/DECISIONES.md`
  §14): Database, Commercial Tool y eventos presenciales van con STEAL y BDR
  en «otros orígenes»; Colombia no entra en CU Latinoamérica; PS Estados
  Unidos entra en PS Americas pero no en PS Iberoamérica; CU Global no tiene
  entidad (los deals de sus webinars quedan en Control Union Alemania);
  «Control Union Canadá (Solutions)» (servicios de Peterson) no se asigna a
  ningún cliente. El seed se actualiza a mano (consultas →
  `scripts/crm/build_crm_seed.py`).

## 12. Problemas conocidos

- 2 vulnerabilidades `npm audit` restantes: **esbuild/vite, solo dev server**, sin
  impacto en producción. Arreglarlas requiere vite@8 (breaking) — no hecho a propósito.
- El bundle supera los 500 kB (aviso de Vite al buildear). Es esperable: el seed
  de datos viaja adentro. No es un error.

## 13. Instrucciones de ejecución

```bash
npm install
npm run dev        # http://localhost:5173  (contraseña: VITE_SHARED_PASSWORD)
npm run lint       # eslint sobre src/ (real, no un stub)
npx vitest run     # 39 tests de funciones puras (6 archivos en src/utils/__tests__/)
npm run build      # genera dist/  (lo que deploya Vercel)
npm run preview    # sirve el build en :4173
```
Env vars (`.env.local`): solo `VITE_SHARED_PASSWORD` (opcional; default
`marcomms2026`). No hacen falta credenciales de backend.

**Deploy**: push a `main` → Vercel buildea y publica en
`https://mar-comms-reports.vercel.app/` automáticamente.

## 14. Instrucciones para futuras sesiones de Claude Code

- **No reintroducir Supabase ni import por UI** salvo pedido explícito. Los datos
  van en `src/data/*Seed.js`.
- **Ingesta por carpeta (`metricas/`)**: si piden «procesá las métricas nuevas
  de <pilar>», buscar en `metricas/<pilar>/` las carpetas de mes que no
  estén en `_procesados/` (la convención es `AAAA-MM`, pero el equipo puede
  subirlas con otro nombre, p. ej. «Metricas 2026-08 Social Media»: se
  procesan igual y se archivan como `_procesados/AAAA-MM`), correr el tooling
  correspondiente, verificar, deployar y mover la carpeta en el mismo commit.
  - **Social**: `python3 scripts/linkedin/build_monthly.py mXX="<carpeta>"` y
    `build_country_seg.py acc=cul mXX=…` + `acc=cuna mXX=…` + `acc=pia mXX=…`. Los scripts
    **fusionan** el mes nuevo con lo ya cargado en `src/data/` (los crudos de
    meses anteriores no viven en el repo). Después sumar el mes a `ML`/`MO`
    en `socialSeed.js` (el período con el que abre la vista sale solo: es
    el más reciente con datos).
    Requiere `pip install openpyxl xlrd`. Si un drop trae un nombre de
    subcarpeta nuevo, ajustar `FOLDER_MATCHERS` en `extract_raw.py`.
  - **Email**: por cada envío, el export de destinatarios de Mailchimp
    (`members_*.csv`, una fila por destinatario = enviados). Armar el
    `config.json` (cuenta, mes, orden de envíos) y correr
    `node scripts/mailchimp-to-seed.mjs config.json --no-all-leads`; pegar el
    snippet en `emailSeed.js`.
  - **Webinars**: `python3 scripts/webinars/build_event.py "<leads.xlsx>"
    <carpeta con los members_*.csv>` → JSON con todos los números; redactar
    sobre ellos los textos del evento y cargarlo en `webinarsSeed.js` en la
    cuenta que corresponda (`cu` LATAM/español · `cug` Global/inglés · `psi`
    PS Iberoamérica/español · `psus` PS Estados Unidos/inglés). Acepta dos
    formatos de Excel: el de lead scoring (Dashboard · Priority Leads · Lead
    Scoring…) y el «por segmentos» (Resumen · HubSpot · Base externa ·
    Excluidos…), que detecta solo. La atribución del email usa solo los
    envíos previos al evento. Si el drop no trae LinkedIn, `social.posts` va
    vacío y el reporte lo dice.
- **Paid Media por carpeta** (`metricas/paid-media/`, ver su README):
  - **Google Ads** (mes completo, todas las campañas): `python3 -B
    scripts/paid/build_month.py "metricas/paid-media/google-ads/AAAA-MM"` →
    valida semanal = informe de campañas (si no, corta), escribe
    `paidDetail.js` (fusiona) e imprime el bloque `mXX` de cada cuenta para
    `paidSeed.js`. Pegarlo, redactar `analysis` con esos números, sumar
    `startedOn` a las campañas que arrancaron a mitad de mes (la vista abre
    sola en el mes nuevo).
  - **Meta Ads** (una campaña puntual de una o pocas semanas): `python3 -B
    scripts/paid/build_meta.py "metricas/paid-media/meta-ads/AAAA-MM-<campaña>"`
    → valida diario = total, escribe `src/data/paidMeta/<id>.js` y lo
    registra en `paidMetaGeo.js`; aparece como período propio de la cuenta.
  - Los dos aceptan `--dry-run`. Archivar la carpeta en `_procesados/` en el
    mismo commit. Si llegan como adjunto, alojarlos primero en la carpeta.
- **Todo texto nuevo visible va en ES y EN.** Si se agrega una sección a un pilar,
  sumar las claves al `*I18n.js` correspondiente y pasar `lang` a los generadores.
- **Nunca convertir monedas** ni sumar importes de monedas distintas (ver §7).
  Excepción: descarga de Paid en ARS/USD/EUR (DECISIONES §19). Al procesar un
  mes de Google Ads, cargar su tipo de cambio en `src/data/fxRates.js`.
- Respetar honestidad de datos, jerarquía de marca (MarComms principal, cliente en
  segundo plano) y español argentino.
- Reutilizar los componentes `shared/` (Funnel, KpiCard, InsightsPanel,
  PerformancePanels) para mantener la estética uniforme entre pilares.
- Verificar antes de pushear: `npm run lint`, `npx vitest run`, `npm run build` y
  una pasada por el navegador (Playwright headless) del pilar tocado, en ES y EN.
- Flujo de deploy: commit → merge fast-forward a `main` → **push solo de
  `main`**. Vercel publica solo. **No pushear la rama de trabajo** (pedido del
  10/9/2026: en GitHub debe existir únicamente `main`).
- **Al cerrar una sesión de trabajo**: actualizar §15 de este archivo, sumar al
  final de `docs/historial-pedidos.md` lo que pidió el equipo, y anotar en
  `docs/DECISIONES.md` cualquier criterio nuevo que valga para el futuro. Es lo
  único que sobrevive entre sesiones y entre cuentas.

## 15. Registro de cambios relevantes

- **Paid · noviembre 2026 + TecnoManí en paralelo** (04/12/2026, tarea
  automática): entrega de SEO-SEM del 03/12. Google Ads de noviembre (44
  campañas, 8 cuentas, ARS; semanal = informe de campañas exacto) cargado en
  `paidSeed.js` (`m11`) y `paidDetail.js`, con análisis redactado. Parciales
  (`startedOn`, del LEEME): PS Argentina «Evento TecnoManí» desde el 20/11 y
  CU Estados Unidos «Organic - Competidores USDA NOP» desde el 10/11. La
  campaña de Meta de PS Argentina («PS - ARG - Tecnomani - Campaña GEO»,
  WhatsApp, 24–27/11, USD) es del mismo evento que la de Google: se armó
  como campaña en paralelo `par-tecnomani-202611` («TecnoManí · Nov 2026»,
  §22) en `metricas/paid-media/_procesados/TECNOMANI-2026-11/`, con los 3
  informes de Google filtrados a esa campaña desde el export mensual (sin
  actividad en la semana del 30/11: el mes cubre todo su vuelo). Tipo de
  cambio: m11 = BNA 1.630 (30/11) × BCE 1,0894; TecnoManí = BNA 1.625
  (27/11) × BCE 1,0957. Tests de «último mes» pasados de m10 a m11.

- **Paid · euro de octubre 2026** (25/11/2026, tarea automática): se
  completó el euro/dólar oficial del BCE del 30/10 que había quedado
  `eurPending` al cargar Google Ads de octubre: 1,1172, verificado en la
  resolución del Banco de España BOE-A-2026-22881 y en los tipos de
  referencia del BCE (api.frankfurter.dev). Octubre ya se descarga también
  en EUR (1 EUR ≈ 1.560 × 1,1172 ARS). Sin entregas nuevas de Paid.

- **Social · octubre 2026** (24/11/2026): LinkedIn de las 9 cuentas (1–31/10
  en los tres exports de cada una) + países de CU Latinoamérica (41 posts:
  ar 11 · br 5 · cl 2 · pe 6 · mx 5 · ec 2 · sin país 10), CU North America
  (15: us 2 · ca 3 · sin país 10) y PS Iberia & Americas (26: ar 2 · br 0 ·
  us 3 · sin país 21). Impresiones y clics de cada cuenta verificados contra
  la hoja Indicadores (coinciden exacto). Ojo: PS Global suma 4.285
  seguidores nuevos en el mes, 4.141 de ellos el 13/10 («seguidores
  generales», ni patrocinados ni invitados): es lo que trae el export.
  Octubre sumado a `MO`/`ML` de `socialSeed.js` (sin eso el mes no aparece
  en el selector) y período por defecto de Social → octubre. Q4 recién
  existe con octubre–diciembre (§16). Carpeta archivada en
  `metricas/social-media/_procesados/2026-10/` (se subió como «Metricas
  2026-10 Social Media»).

- **Conexión con el proyecto SEO-SEM para Paid Media** (17/11/2026): el
  equipo quiere que la sesión de Claude Code de Marcomms-Seo-Sem (Google Ads
  y Meta Ads por API, GSC/GA4) le pase cada mes las métricas de Paid a esta.
  El canal es este repo: aquella sesión deja los CSV en `metricas/paid-media/`
  con el formato que ya lee el tooling (columnas del export en inglés,
  moneda original, mes completo), los valida con `--dry-run` y pushea a
  `main`; acá se procesa como siempre. Contrato en
  `docs/ENTREGA_PAID_DESDE_SEO_SEM.md`. Pendiente: si llegan campañas con la
  nomenclatura nueva (`CU_US_SEARCH_…`), mapearla en `build_detail.py` /
  `build_meta.py` (hoy el tooling corta y avisa).
  - Tarea programada «Paid Media: procesar entrega mensual de SEO-SEM»
    (`trig_01Uqn1CodZhaqYPHL1AqWNJ3`): todos los días a las 8:37 y 14:37
    ART (hasta el 17/11 corría solo del 3 al 10 y la entrega de octubre,
    pusheada el 17/11, quedó esperando), sesión nueva por disparo; si no
    hay entrega ni euro pendiente, termina sin avisar. Procesa y publica si hay entrega; si algo no
    cuadra, no publica y avisa. Se creó sin el repo adjunto ni el conector
    de Vercel (la herramienta no los permite): se agregan desde la
    configuración de la tarea en claude.ai.

- **Email: Newsletter general de Peterson Solutions Argentina** (29/10/2026):
  cuenta nueva `psar` en Email (logo Peterson, entidad 592 de HubSpot; suma
  el pilar Email al cliente Peterson Solutions Americas, como su Paid). Dos
  envíos de octubre: Email 1 (738 enviados, 17,3% de apertura, 0,4% de
  clics) y Email 2 (663, a contactos que ya estaban en el Email 1; 18,7% /
  0,3%). 4 contactos con clic. Uno de ellos (Silvateam) suma 24 de los 28
  clics con 2 aperturas: patrón típico de un escáner de links, se deja como
  vino. Archivado en `metricas/email-marketing/_procesados/2026-10-ps-arg-newsletter/`
  con su `campaña.json`.

- **Social: PS Iberia & Americas por país** (27/10/2026): como CU
  Latinoamérica, la cuenta tiene la vista general de siempre más las vistas
  **Argentina, Brasil y Estados Unidos** (mensual, trimestre y Resumen del
  Año, en la app y en el descargable). Posts por hashtag
  (`#PetersonSolutionsArgentina`, `#PetersonSolutionsUSA` / `#PetersonUSA`,
  `#PetersonSolutionsBrasil`); audiencia por ubicación del export.
  - Cargado **agosto y septiembre 2026**, los únicos meses con exports crudos
    en el repo (`_procesados/2026-08` y `2026-09`). Enero-julio quedan en
    «Sin información suficiente» por país, y por eso también el Q3 por país
    (falta julio), hasta recibir esos exports.
  - Brasil no tiene posteos con marcador en agosto ni septiembre: su vista
    muestra solo la audiencia (2.203 seguidores, 138 visualizaciones de
    página en septiembre).
  - El cliente PS Estados Unidos suma Social (vista Estados Unidos).
  - En inglés, los nombres de país de todas las vistas por país (también CU
    Latinoamérica y North America) se traducen (Brasil → Brazil).

- **Webinar Fueling Conversations — Peterson Solutions Estados Unidos**
  (27/10/2026): webinar en inglés del 16/10 sobre biocombustibles en
  Norteamérica, en cuenta nueva `psus` «Peterson Solutions Estados Unidos»
  (Webinars + Email, logo Peterson, cliente `ps-usa` en Clientes, entidad
  767 de HubSpot).
  - Excel nuevo «por segmentos»: el equipo depuró duplicados (103 registros →
    99 personas; 45 entradas → 41 personas) y segmentó sin score numérico
    (2 hot potenciales · 15 warm · 6 revisar encaje · 5 cold · 58 nurture).
    `build_event.py` lo lee y recalcula todo desde «Base externa».
  - Show rate sobre externos (28/86 = 32,6%), como pide el equipo; el
    embudo arranca en los 86 registrados externos. Bandas de permanencia del
    evento: ≥ 45 min (17) · 20-44 (6) · < 20 (5).
  - Email: 14 envíos (19.370). La atribución de registros usa solo los 12
    previos al evento: 40 de 99 con clic, 45 en la base, 54 por fuera.
  - LinkedIn: 4 capturas de Peterson Solutions (Iberia & Americas), 1.633
    impresiones y 34 clics. Habían llegado a `social-media/`; se archivaron
    con el evento.
  - Archivado en `metricas/webinars/_procesados/2026-10-fueling-conversations/`
    y `metricas/email-marketing/_procesados/2026-10-fueling-conversations/`
    (con su `campaña.json` para Mailchimp).

- **Paid: Vista general en las campañas en paralelo** (26/10/2026): IFPA
  abre en «Vista general» (Google Ads + Meta Ads juntos) y el selector deja
  pasar a Google Ads o Meta Ads. Suma solo lo comparable: inversión en la
  misma moneda (IFPA 561.545,13 ARS), impresiones (13.120), clics de Google
  + clics en el enlace de Meta (270) y conversiones registradas (1, de
  Google; Meta de tráfico no registra). Tiene embudo combinado, aporte por
  plataforma, inversión semanal por plataforma, tabla Google vs. Meta vs.
  total y lectura de performance. Se sacó la «Comparativa de campañas» de
  las campañas en paralelo, y la de los meses ahora dice la moneda real
  (decía «EUR» fijo). Criterios en DECISIONES §22.

- **Paid: semanas del consumo de presupuesto como rango** (26/10/2026): el
  eje del gráfico «Gasto semanal» muestra cada semana de Google Ads como
  rango completo («5/10 al 11/10», «12/10 al 18/10»; EN «10/5 to 10/11») y
  el tooltip dice «Semana
  del …». Antes mostraba solo el lunes de inicio («5/10», «12/10») y se
  leía como días sueltos: en IFPA parecía que faltaba la semana del 12/10,
  que estaba cargada y graficada.

- **Uso externo y monedas de las campañas** (26/10/2026):
  - El **Plan de Acción (Insights)** ya no va en ningún descargable externo,
    en ningún pilar (`InsightsPanel` devuelve null en uso externo).
  - **Paid, solo uso interno**: la nota de campaña en paralelo, la de campaña
    conjunta y la de semanas de Google Ads; en Meta Ads, la ficha de la
    campaña (todas las vistas), la nota de configuración fina, el alcance
    único, el detalle día por día, los resultados por anuncio y el desglose
    por género. El desglose por edad sí va al externo.
  - El **«Detalle por Grupo de Anuncio»** vuelve al externo (revierte el
    cambio del 23/10) y en las campañas en paralelo va al final del reporte.
  - La nota interna de semanas de Google Ads ahora da el rango real: IFPA
    «del 5/10 al 18/10» (las 2 semanas del export semanal; antes listaba
    solo los lunes de inicio y parecía que faltaba una semana).
  - **Las campañas también se bajan en ARS, USD o EUR** (en paralelo y de
    Meta), con el tipo de cambio del cierre de la campaña: IFPA 23/10/2026
    (1 USD = 1.550 ARS, 1 EUR = 1,1193 USD) y Aapresid 07/08/2026 (1.520 ARS,
    1,1535 USD). Las campañas nuevas necesitan su entrada en `fxRates.js`:
    `build_meta.py` / `build_parallel.py` avisan y el test falla si falta.

- **Paid: «Detalle por Grupo de Anuncio» solo interno** (23/10/2026,
  revertido el 26/10/2026: vuelve al externo). El descargable de uso externo
  dejó de traer el detalle por grupo (palabras clave y términos de búsqueda).
  El interno y la web lo seguían mostrando.

- **IFPA también en Control Union México** (23/10/2026): campaña conjunta
  de CU Estados Unidos y CU México (`tambienEn` en `campaña.json`). Nueva
  cuenta de Paid `cumx` «Control Union México», solo con «IFPA · Oct
  2026»; las dos cuentas ven la campaña completa con un aviso de que es
  conjunta y no se reparte por país (los exports no traen ese desglose). El
  cliente CU México suma el pilar Paid en la vista Clientes (3 pilares).
  Criterio en `docs/DECISIONES.md` §22.

- **Paid · IFPA (CU Estados Unidos) en paralelo, Google Ads + Meta Ads**
  (23/10/2026): primera campaña en paralelo (§22), período «IFPA · Oct
  2026» de `cuus`, arriba de los meses, con selector de plataforma (Google
  por defecto). Google («IFPA event», semanas del 5 y 12/10): 1.722
  impresiones, 129 clics, 264.635,17 ARS y 1 conversión; semanal =
  informe de campañas exacto (el informe de campañas llegó como «All time»
  y cuadra con el semanal del 1 al 23/10). Meta (2 campañas, entrega del
  13 al 18/10): 11.398 impresiones, 296.909,96 ARS, 141 clics en el enlace;
  40 anuncios con destino (21 Typeform, 19 web, de
  `destinos-anuncios.csv`); visitas a la página sin dato en Meta. Typeform
  («All time»: 132 vistas, 15 inicios, 2 envíos) y HubSpot (30 días: 66
  vistas, 0 envíos) como contexto aparte. Tooling nuevo:
  `scripts/paid/build_parallel.py`; `build_meta.py` lee el diario en inglés
  y el destino por anuncio; Google acepta UTF-16 con tabuladores. Drop
  archivado en `metricas/paid-media/_procesados/IFPA-2026-10/`; los dos
  informes de Google que faltaban llegaron por la conversación y quedaron
  en la carpeta.

- **La app recuerda dónde estabas + modo oscuro** (21/10/2026): pilar,
  cuenta, período, país, campaña, pestañas e idioma se guardan en el
  navegador y sobreviven a un refresh (`utils/persist.js`); botón de modo
  oscuro en el header, también guardado (DECISIONES §20).

- **Paid: tres monedas en todos los meses** (21/10/2026): tipos de cambio de
  cierre de febrero a septiembre en `src/data/fxRates.js` (dólar BNA
  vendedor + euro/dólar oficial del BCE; el euro en pesos se calcula). Todos
  los reportes mensuales de Paid se descargan en ARS, USD o EUR.

- **Paid: descarga en ARS, USD o EUR** (21/10/2026): el diálogo de descarga
  de Paid deja elegir la moneda; se convierte con el tipo de cambio BNA
  vendedor al cierre de cada mes (`src/data/fxRates.js`: agosto y
  septiembre cargados) y el reporte lo aclara. La app sigue en la moneda
  original. Al procesar cada mes nuevo se carga su tipo de cambio
  (DECISIONES §19).

- **Social · Perú: hashtag correcto** (21/10/2026): la vista de Perú
  (CU Latinoamérica) decía que se atribuía por «#ControlUnionPerú», pero
  Perú publica con #ControlUnionServices + #Peru/#Perú. La medición ya era
  correcta (todos sus posts llevan #Peru/#Perú; verificado en los exports de
  agosto y septiembre, sin cambios en los números). Se corrigió la etiqueta
  y #ControlUnionServices quedó como hashtag de Perú en
  `build_country_seg.py`, por si un post lo usa solo (el equipo confirmó
  que solo lo usa Perú).

- **Paid en inglés con formato en-US** (21/10/2026): los reportes mensuales
  de Paid mostraban los números en formato es-AR también en EN (`2.591`,
  `4,09 %`) y el objetivo en español. Ahora usan `utils/paidFormat.js`
  (es-AR / en-US según el idioma) y el objetivo se traduce
  (`PAID_STR.en.objectives`).

- **Paid: campañas desde el mes en que arrancan** (20/10/2026): las
  campañas en cero que todavía no tuvieron actividad (ej. IFPA en septiembre
  de CU Estados Unidos) no se muestran; desde su primer mes con actividad (o
  su `startedOn`) aparecen siempre. Regla en `paidService.getMonthly`
  (`docs/DECISIONES.md` §18).

- **Email Control Union Estados Unidos · IFPA** (16/10/2026): campaña one
  shot «CU | IFPA» con 3 envíos sobre la misma base (5.968 → 5.840 → 5.800):
  17.608 enviados, 20,7 % de apertura, 2,4 % de clics, 11,6 % de CTOR y 200
  hot leads. Tercera campaña de octubre de `cuus` en la botonera, que ahora
  abre en la última cargada (orden de carga: el export no trae la fecha de
  envío; el `sent_<fecha>` del archivo es la del export y se guarda como
  `exportDate`). Drop archivado en
  `metricas/email-marketing/_procesados/2026-10-ifpa/` (se subió como
  `AAAA-MM-2026-10-IFPA-CAMPAIGN`).

- **Webinars: botón «Base de datos»** (4/12/2026): a la derecha de la
  botonera de vistas, abre en otra pestaña el entregable de la base de datos
  armado en Gemini. Solo webinars nuevos: la URL llega en la descripción
  del commit al subir la carpeta en GitHub («Link al Gemini para BBDD:
  https://…»), o en un `Base de datos.txt` con el link pegado (o el acceso directo del navegador, o el
  `evento.json` anterior) en la carpeta del evento, y `build_event.py` la
  pasa como `bbdd: {url}` (desde el 9/12/2026 no hace falta un .json). Ningún webinar cargado la tiene todavía. Criterios en
  `docs/DECISIONES.md` §25.

- **Links externos de Social Media + portugués** (3/12/2026): 20 links
  `/s/<token>/` (uno por vista: general de cada cuenta y cada país de CU
  Latinoamérica, CU North America y PS Iberia & Americas), uso externo, con
  filtro de período, botonera ES/EN/PT y descarga; se regeneran en cada
  deploy. Idioma por defecto según el país; portugués en dos variantes
  (pt-BR y pt-PT, solo Social). Cada página lleva solo sus datos (bundle
  aparte, sin seed ni tokens). Botón «Copiar link externo» en la app, a la
  izquierda de la botonera de idioma. Lista de links:
  `src/constants/shareLinks.js`; criterios en `docs/DECISIONES.md` §24.
  Límite conocido: la app interna sigue con todos los datos en su JS
  público (no es nuevo).

- **Logos blancos de CU y Peterson en modo oscuro** (1/12/2026): versiones
  blancas oficiales que pasó el equipo, en `public/`; el header las usa con
  el tema oscuro (como el de MarComms). Los descargables siguen en claro,
  con el logo de color.

- **Período por defecto: siempre el más reciente** (1/12/2026): todas las
  vistas abren en el período más reciente con datos de la cuenta, al
  entrar, al cambiar de pilar y al cambiar de cuenta; ya no se recuerda el
  período elegido ni se mueve `defaultPeriod` a mano (se reemplazó por
  `latestFor`). Criterios en `docs/DECISIONES.md` §20. Test:
  `latestPeriodDefault.test.js`.

- **Paid Media · Google Ads octubre 2026** (17/11/2026): primera entrega
  de la sesión de SEO-SEM por API (cuenta 1606422184, ARS, extraída el
  17/11). 43 campañas en las 8 cuentas: 69.537 impresiones, 3.062 clics,
  4.040.805,59 ARS y 3 conversiones (CU España, CU Estados Unidos y CU
  Argentina); semanal = informe de campañas exacto. Campañas parciales
  (`startedOn`): «IFPA event» de CU Estados Unidos desde el 7/10 y «Smeta»
  de CU Argentina (nueva) desde el 27/10. Organic - PrimusGFS no es parcial
  (existe desde el 21/8; en octubre recién tuvo actividad desde la semana
  del 19/10). Tipo de cambio: dólar BNA 1.560 (30/10, 5 fuentes); el
  euro/dólar oficial del BCE del 30/10 no se pudo verificar (sin acceso al
  BOE ni al BCE y las cotizaciones de mercado no coinciden), así que quedó
  `eurPending` (completado el 25/11: 1,1172, ver arriba).
  Archivado en `google-ads/_procesados/2026-10/`. Período por defecto de
  Paid: octubre.

- **Paid Media · Google Ads septiembre 2026** (13/10/2026): primer mes
  ingresado por `metricas/paid-media/` (la carpeta se subió como
  `paid-media-google-ads/2026-09`; se archivó en
  `google-ads/_procesados/2026-09/`). 42 campañas, 40.071 impresiones,
  1.530 clics, 2.645.644,85 ARS y 10 conversiones; semanal = informe de
  campañas exacto y seed = detalle semanal campaña por campaña (0
  diferencias). El export vino **en inglés**: `build_detail.py` lo normaliza
  al español (columnas, números en-US y concordancias). Cuentas nuevas:
  «PCU España» (`pcues`) y «PCU Argentina» (`pcuar`) para las campañas de
  ISO 27001 con marca de grupo, sin logo de cliente; y Google Ads en
  «Control Union Argentina» (`cuar`), que antes solo tenía el GEO de Meta.
  Período por defecto de Paid: septiembre. Criterios en
  `docs/DECISIONES.md` §18.

- **Flujo de Paid Media por carpeta** (13/10/2026): `metricas/paid-media/`
  con dos entradas: `google-ads/AAAA-MM/` (los 3 CSV de un mes, todas las
  campañas → `scripts/paid/build_month.py`) y `meta-ads/AAAA-MM-<campaña>/`
  (exports de Meta de una campaña puntual → `scripts/paid/build_meta.py`).
  El reporte de Meta pasó a ser genérico: cada campaña es un período propio
  (`paidMeta/<id>.js`), con período y entrega efectiva calculados de los
  días; lo propio de Aapresid quedó en su seed (el reporte sale igual).
  Fix: los números del reporte de Meta en EN usan formato en-US y la
  frecuencia en ES usa coma decimal.

- **Social Septiembre 2026 + trimestres** (9/10/2026): septiembre de LinkedIn
  ingresado por `metricas/social-media/` (9 cuentas + países de CU
  Latinoamérica y CU North America). Social suma períodos trimestrales
  (Q1, Q2, Q3 2026 = suma de sus 3 meses) como opciones más del selector y
  de la descarga, con textos que hablan de «trimestre» y comparan contra el
  trimestre anterior (`socialService.getQuarterly`, `utils/periodWording.js`).
  `scripts/linkedin/xls_tolerant.py` abre los .xls de LinkedIn con texto mal
  codificado. Carpeta de entrega al cliente: Website y Social **solo Q3**.

- **Website Q3: conversiones con la definición nueva** (9/10/2026):
  formularios por página de gracias + emails, de los reportes actualizados
  (reemplazan a los anteriores en `metricas/website/_procesados/2026-Q3/`).
  Fix: el «Resumen del Año» de Social respeta el idioma elegido al descargar.

- **HubSpot oculto y Conversiones destacada** (9/10/2026): las cards de
  deals de HubSpot se ocultan en pilares y Clientes (interruptor, sin borrar
  nada). Website y Paid destacan Conversiones (sin desglose). Website y SEO
  muestran los nombres de métricas en castellano en ES (también el glosario).

- **Website Q3: CU Estados Unidos y CU Canadá** (9/10/2026), cada uno con su
  vista, desde el reporte de northamerica.controlunion.com segmentado por
  país. Las keywords sin clics no entran al top.

- **Website Q3 2026** (9/10/2026): GA4 + Search Console de 10 cuentas desde
  los reportes trimestrales en .md (archivados en
  `metricas/website/_procesados/2026-Q3/`), convertidos y validados con
  `scripts/website/md_to_seed.py` (CTR, embudo y suma de conversiones).
  Peterson suma SEO por primera vez. Conversiones con desglose email /
  formulario, top 5 páginas y keywords (títulos «Top N» dinámicos), posición
  promedio con coma decimal en español. Período por defecto: Q3 2026.

- **CU USA: «Contactos generados por BBDD» = 800** (9/10/2026), del Excel
  de seguimiento (base de la Commercial Tool, top 5 estados USDA). El informe
  de CU USA se mantiene como venía; octubre, con el Excel nuevo. Los KPIs
  de performance de CU USA los pasa el equipo a mano.

- **Planes, ajustes del 9/10/2026**: CU Argentina suma 786 contactos por
  BBDD (base GHG); la comunicación del webinar EmpCo de PS Argentina pasa al
  20/8. Pendientes del equipo: KPIs de performance de CU USA y deals/MQLs de
  agosto de PS Argentina. Los planes de Argentina dejan de
  mostrar el objetivo del plan.

- **Planes: KPIs por plan y plan de CU Argentina** (8/10/2026): «Pipeline
  generado» → «Deals generados». CU USA mide en USD y pasa a «Contactos
  generados en el CRM» (dato manual pendiente). PS y CU Argentina miden deals
  y MQLs en cantidad, sin ventas, y toman «Contactos generados por BBDD» del
  Excel. Nuevo plan de Control Union Argentina (septiembre). PS Argentina
  actualizado con el Excel del 8/10.

- **HubSpot en la tira de indicadores clave** (8/10/2026): las cards del CRM
  pasan a la misma fila que los KPIs (cliente y pilares), sin bloques
  debajo, y las que dan cero no se muestran. Plan de PS Argentina: la base
  de difusión del webinar pasa a agosto (2.001 contactos propios) y
  septiembre cuenta 3 reuniones internas.

- **Planes: Peterson Solutions Argentina** (6/10/2026): segundo plan en la
  vista Planes, transcripto de la hoja «PS Argentina» de
  `Seguimiento_Planes_Marketing_v2.xlsx`. La tabla de entregables suma el
  grupo «Pendientes». El **tagline del pie sigue la marca del reporte**:
  Peterson lleva «For the world, for ourselves, for our families» y ya no el
  de Control Union (app, HTML descargado y PDF de Planes).

- **CRM (HubSpot)** (6/10/2026): deals originados por MarComms, desde HubSpot
  (solo lectura). Vista por cliente: bloque «Resultados comerciales —
  HubSpot» con acumulado 2026 o por mes, número principal de los 5 pilares y
  bloque aparte de otros orígenes (STEAL, Database, Commercial Tool, eventos
  presenciales, BDR MarComms). Pilares: card «Deals generados» en Indicadores
  clave (Social, también por país; Paid; Website; Email). MQL = Qualified o
  más avanzado no LOST, en el mes en que llegó; WON por fecha de cierre;
  importes por moneda sin convertir. Archivos: `crmSeed.js`, `crmService.js`,
  `crmI18n.js`, `constants/crm.js`, `ClientCrm.jsx`, `CrmDealsCard.jsx`,
  `scripts/crm/`.

- Auditoría inicial del repo (recuperación de contexto).
- Integración GitHub→Vercel documentada; deploy desde `main`.
- **Supabase descartado** → app seed-only (datos globales para todos los visitantes).
- **Paid Media Junio 2026** completo (4 cuentas, incl. CU Canadá y PS Argentina).
- **Rediseño de reportes** al nivel del dashboard de referencia (embudo, insights,
  diagnóstico, próximos pasos) — primero Paid, luego Social y Website.
- Paid: drill-down por campaña + comparativa (ranking/score/radar).
- Limpieza: baja del andamiaje de import/autoimport y deps sin uso (xlsx,
  papaparse, @supabase/supabase-js); services/hooks seed-only.
- **Paid: Resumen del Año 2026 + Comparativa Multi-Cuenta** (acumulado Google
  Ads por meses con datos; GEO de Meta transparentado aparte, con nota).
- **Descarga multi-período**: el diálogo de descarga lista los períodos con
  datos de la cuenta y permite tildar varios — un HTML por período.
- **Website: Resumen del Año + Comparativa Multi-Cuenta** (acumulado de
  trimestres con datos; Peterson sin Search Console muestra «—» en SEO).
- **Descarga multi-período en UN archivo**: los períodos tildados van en un
  solo HTML con botonera «Período» interna (EmbedApp remonta la vista con el
  snapshot del período elegido).
- **Webinars: primer contenido real — reporte MIXTO por evento** (ISO 14064,
  Jul 2026): Livestorm + Mailchimp + LinkedIn + HubSpot en un solo reporte
  (key insights, embudo, email, social, hot leads con scoring 0-100,
  diagnóstico de madurez, oportunidad comercial POTENCIAL). Inputs manuales
  por evento: ninguno desde el 16/9/2026 (link al pipeline fijo,
  `HUBSPOT_PIPELINE_URL`; el costo de producción ya no se pide ni se muestra;
  la duración sale del export de Teams).
- **Webinar EUDR (Ago 2026)**: segundo evento y el único visible hoy (el de ISO
  quedó oculto a pedido del equipo, con datos intactos). Sumó botonera de vistas
  con glosario por vista, atribución real del canal email (56 registrados con
  clic sobre 295), hero cards para las métricas clave y deals priorizados
  (1 hot + 26 warm).
- **Email Marketing con datos reales**: primera campaña cargada (`cups`, m08 —
  la del webinar EUDR) con `scripts/mailchimp-to-seed.mjs`.
- **Idioma ES/EN en los 5 pilares** con español por defecto, más elección del
  idioma principal al descargar (viaja en el embed; el toggle sigue adentro).
  Diccionarios `*I18n.js` por pilar y glosarios `*En`.
- **Marca MarComms como principal**: logo en el header (donde antes iba el del
  cliente), logo al pie enfrentado al tagline, isotipo como favicon de la app y
  de los descargables. El logo del cliente pasó a segundo plano.
- **Paid Agosto 2026**: 5 cuentas incluyendo la nueva **CU Estados Unidos**;
  detalle por grupo de anuncios de todas; validado contra el semanal.
- **Campañas parciales**: `startedOn` + aviso de días activos, para campañas que
  arrancan a mitad de mes (las dos de USA, creadas el 21/8).
- **Cambio de moneda EUR → ARS** (agosto, por cambio de cuenta de Google Ads):
  el Resumen del Año y la Comparativa cubren el año completo y muestran los
  importes como sumatoria por moneda, sin convertir; cada mes conserva la suya.
- **Fixes del tooling de Paid**: el parseo de miles rompía los números de 4 cifras
  (`5.561` → `5`), `build_detail.py` pisaba los meses ya cargados en vez de
  fusionarlos, y los textos de insights tenían el símbolo `€` fijo.
- **Documentación reordenada antes de mudar el proyecto a otra cuenta de Claude**:
  `CLAUDE.md`, `README.md` y `DEPLOY.md` reescritos sin la arquitectura Supabase;
  se eliminaron `SETUP_SUPABASE.md`, `SETUP_AUTOIMPORT.md` y `supabase/`; se
  sumaron `docs/DECISIONES.md` (criterios y su porqué) y
  `docs/historial-pedidos.md` (registro textual de los pedidos del equipo, para
  que el contexto de las conversaciones no se pierda al cambiar de cuenta).
- **Vista por CLIENTE** (unidad de negocio + país/región): nueva entrada
  «Clientes» en la nav, solo para clientes con más de un pilar con datos.
  Mapa explícito cliente → cuenta por pilar (`constants/clients.js`),
  `clientService` + `clientSummary` (reusa los generadores de insights de cada
  pilar), vista General con hero cards/plan de acción/resumen/diagnóstico/
  próximos pasos por pilar, botonera para entrar a cada pilar con su propio
  período, ES/EN, descarga HTML de la General. `SocialApp` acepta `country`
  para fijar el país de una cuenta segmentada; `HeroCard` pasó a `shared/`.
  Tests: `clientService.test.js`, `clientSummary.test.js`.
- **Social Agosto 2026**: primer mes procesado desde la carpeta `metricas/`
  (9 cuentas, exports del 1 al 31/8, con benchmark de competidores y
  segmentación por país). El tooling de LinkedIn pasó a **fusionar** el mes
  nuevo con los seeds existentes (antes regeneraba todo y exigía los crudos
  de todos los meses) y reconoce los nombres de carpeta del drop («PS
  GLOBAL», «PS IBERIA & AMERICA», «BEL»). Carpeta archivada en
  `metricas/social-media/_procesados/2026-08/`.
- Paid arranca por defecto en **Agosto 2026** (antes quedaba en julio).
- **Webinar Plastic Packaging (9/9/2026) + campaña de email** (15/9/2026):
  primer evento **global en inglés**, cargado en cuentas nuevas `cug`
  «Control Union Global» en Webinars y Email (los LATAM quedan en `cu`,
  renombrada «Control Union Latinoamérica»). Tooling nuevo
  `scripts/webinars/build_event.py` (Excel de lead scoring de Teams + CSVs de
  Mailchimp → JSON del evento) y opción `--no-all-leads` en el de Mailchimp.
  El reporte mixto ahora tolera un evento sin posteos de LinkedIn. Cliente
  nuevo «Control Union Global» (Email + Webinars). Registry: Email y Webinars
  listan solo los períodos con datos de cada cuenta.
- **Plastic Packaging cerrado** (16/9/2026): 4 posteos de LinkedIn de la
  página Control Union España cargados desde capturas del panel de LinkedIn
  (4.886 impresiones, 261 clics); costo de producción 600 USD; el botón
  «Link al pipeline» de **todos** los eventos apunta ahora a la vista general
  de deals de HubSpot (`HUBSPOT_PIPELINE_URL`), sin links custom por evento.
  Capturas archivadas en `metricas/webinars/_procesados/2026-09/linkedin/`.
- **Webinar EmpCo 2026 «¿Tu empresa dice que es sostenible?»** (16/9/2026):
  primer webinar de **Peterson Solutions**, en cuenta nueva `psi` «Peterson
  Solutions Iberoamérica» (Webinars + Email) con logo de Peterson como
  cliente. 202 registrados, 120 asistentes (59,4%), 94 leads priorizados
  (5 hot + 89 warm), 7 envíos de Mailchimp (26.072 enviados) y 2 posteos de
  LinkedIn desde capturas. Cliente nuevo «Peterson Solutions Iberoamérica».
  Tooling: `build_event.py` tolera «Internal / Partner» y usa el dominio del
  email cuando falta la empresa. Drop archivado en
  `metricas/webinars/_procesados/2026-09-empco/` y
  `metricas/email-marketing/_procesados/2026-09-empco/`.
- **Nombres de cuenta unificados** (6/10/2026): todos los filtros usan marca
  completa y país en español (Paid dejó «CU …»/«PS …»; Website dejó «Canada» y
  «United States»; Email y Planes dejaron «Control Union USA»; la cuenta
  conjunta de Email es «Control Union + Peterson Solutions Latinoamérica»).
  Logo del cliente fijado por id. Test de guarda en `accountNames.test.js`.
- **Email Control Union USA · octubre 2026** (6/10/2026): envío único «PCU x
  Fairly Made · Networking Event» (Textile Exchange): 1.350 enviados, 20,6 %
  de apertura, 2,7 % de clics, 36 hot leads. Cuenta nueva `cuus` «Control
  Union USA» (hoy «Control Union Estados Unidos»; marca CU: el 98 % de los contactos los cargó la oficina de
  CU USA; confirmado por el equipo). Se suma al cliente CU Estados Unidos en
  la vista Clientes. El export no trae nombre ni país: la tabla de hot leads
  oculta la columna «Contacto» cuando ningún lead tiene nombre (el reporte de
  Email no tiene columna de país). Drop archivado en
  `metricas/email-marketing/_procesados/2026-10-textile-exchange-event/` (la
  carpeta decía 2026-09, pero el envío es del 6/10).
- **Email Control Union USA · SMETA Campaign 3** (9/10/2026): envío único
  «CU | SMETA | USA | Email 1 | Campaign 3» del 9/10: 253 enviados, 14,6 % de
  apertura, 3,6 % de clics, 24,3 % de CTOR, 9 hot leads (export del mismo día
  del envío). One shot por defecto (pedido del equipo, `metricas/email-marketing/README.md`).
  Como `cuus` ya tenía octubre (Fairly Made), el período pasó a
  `campaigns: [...]` y la vista de Email suma una **botonera de campaña**
  (como los países de Social), que arranca en la más reciente; la descarga
  queda fija en la campaña elegida y la General del cliente nombra la campaña
  que muestra. Criterios en `docs/DECISIONES.md` §15. Drop archivado en
  `metricas/email-marketing/_procesados/2026-10-smeta-campaign-3/` (la
  carpeta se subió como `AAAA-MM-2026-10-SMETA-CAMPAIGN-3`).
- **Descargas en el idioma elegido + logo nítido** (28/9/2026): el nombre
  de archivo y el título de todo descargable (HTML de cualquier pilar, PDF
  de Planes) salen en el idioma elegido en el diálogo (`reportFilename` con
  `lang`, `localizeLabel`, `localizePilarLabel`). El logo de MarComms pasó a
  1920 px para que no se vea pixelado en el PDF.
- **Planes: informe de septiembre 2026 + descarga en PDF** (28/9/2026): el
  informe nuevo del equipo («MarComms Monthly Report · Control Union North
  America · Organic») **reemplazó** al del Mes 1. Estructura punto medio
  entre el documento del equipo y la vista: ficha + resumen del mes, objetivo
  del plan, KPIs en una sola fila de 5 columnas iguales con dos grupos etiquetados
  (operativos en KpiCard: 8 entregables, 9 reuniones, 800 contactos;
  performance destacado en HeroCard azul marino: pipeline generado 848.160 USD
  con nota «20 % proveniente de bases de datos creadas con la Commercial
  Tool», MQLs 40.000 USD (8 MQLs) y ventas 10.000 USD (2 ventas)), entregables completados (8) y en curso (4) en tablas
  numeradas, iniciativas de generación de demanda (5) y botón «Link al
  pipeline» con la vista de deals del plan. El diálogo de descarga de Planes
  ofrece **HTML interactivo o PDF**: el PDF sale de la impresión del navegador
  («Guardar como PDF») con el idioma elegido, los controles ocultos
  (`print:hidden`) y estilos `@media print` en `index.css`. Solo Planes
  ofrece PDF; los pilares siguen con HTML.
- **Vista Planes** (21/9/2026): nueva entrada en la nav, después de Clientes,
  con el informe mensual N.º 1 del plan regional «Control Union USA
  Marketing — Mercado Orgánico» (Mes 1 · 5 ago – 5 sep 2026), transcripto del
  PDF del equipo en ES/EN: ficha, objetivo del mes, 4 indicadores, tabla de
  entregables con estado, próximos pasos del Mes 2 y tracker de acciones con
  prioridad. El párrafo de apertura se reescribió con foco en el objetivo del
  plan. Archivos: `plansSeed.js`, `plansService.js`, `plansI18n.js`,
  `components/plans/PlansApp.jsx`, `PLANS_NAV`/`EXTRA_NAV` en `pilares.js`,
  entrada `plans` en el registry y en `snapshot.js` (descarga con ES/EN).
- **Traducción EN revisada en los 5 pilares** (16/9/2026), con un barrido
  Playwright de 149 vistas en inglés buscando palabras en castellano. Se
  corrigió: el «Tema» de la ficha del webinar (no pasaba por el helper de
  idioma), los nombres de país del gráfico de registrados (`COUNTRY_EN` en
  `webinarsI18n.js`), los rangos del scoring con punto decimal, los deltas de
  Social («vs prev. month» / «No previous data»), las pantallas «Sin
  información suficiente» y sus glosarios en Paid, Social, Website, Email y
  Meta GEO, el resumen de la comparativa de Paid («clicks · conv.»), los
  nombres de envío y de campaña de Email (`emailLabelEn`) y la nota de
  empresas del EUDR. Lo que queda en castellano en EN es dato real: textos de
  posteos de LinkedIn, nombres de empresas y personas, respuestas de los
  formularios de Meta GEO.
- **Modo DEMO temporal** en `/demo` (10/9/2026): cifras visibles enmascaradas
  con «x» para grabar un recorrido del sistema. Se usó para la grabación y
  **se eliminó el mismo día** a pedido del equipo; si hiciera falta de nuevo,
  está en el historial de git (commit «Modo DEMO temporal en /demo»).
