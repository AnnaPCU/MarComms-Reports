# CLAUDE.md — Reportes MarComms

Guía de trabajo para cualquier sesión de Claude Code sobre este repo.

> **Orden de lectura.** Este archivo tiene las reglas permanentes (marca, stack,
> convenciones). Para el **estado actual** del proyecto leer `PROJECT_CONTEXT.md`;
> para el **porqué** de cómo están hechas las cosas, `docs/DECISIONES.md`. Si algo
> se contradice, manda `PROJECT_CONTEXT.md`, que es el que se actualiza en cada
> sesión.

> ⚠️ **Proyecto independiente del MarComms Hub — no integrar todavía.**
> Este dashboard se desarrolla y despliega por separado. No conectar, importar ni
> acoplar con el Hub hasta nueva indicación.

---

## Qué es

Dashboard web multi-pilar de analytics de marketing que produce el equipo de
**MarComms** (agencia interna de marketing digital del grupo PCU) para sus
clientes **Control Union** y **Peterson Solutions**. Muestra reportes por pilar,
por cuenta/región y por período, y permite **descargar cada vista como un HTML
interactivo** que funciona offline.

## Stack

- **React 18 + Vite 5** · **Tailwind 3** · **Recharts** · **lucide-react**.
  Sin Next.js.
- **Sin backend y sin base de datos.** Los datos viven en el seed en código
  (`src/data/*Seed.js`) y viajan en el bundle publicado.
- **Deploy en Vercel**, auto-deploy desde `main`.
- Única variable de entorno: `VITE_SHARED_PASSWORD` (opcional; default
  `marcomms2026`).

> **No reintroducir Supabase, backend ni import por la web** sin pedido explícito:
> se descartaron a propósito (`docs/DECISIONES.md` §9).

## Cómo entran los datos

Export de la plataforma → tooling (`scripts/`) → seed (`src/data/*Seed.js`) →
commit → deploy. No hay import por UI ni base de datos.

| Pilar | Fuentes | Cómo llegan los archivos |
|-------|---------|--------------------------|
| **Social Media** | LinkedIn Analytics | carpeta `metricas/social-media/` |
| **Paid Media** | Google Ads (mes completo), Meta Ads (campaña puntual) | carpeta `metricas/paid-media/` (`google-ads/AAAA-MM/` · `meta-ads/AAAA-MM-<campaña>/`) o adjuntos; también la entrega por API del proyecto SEO-SEM (`docs/ENTREGA_PAID_DESDE_SEO_SEM.md`) |
| **Email Marketing** | Mailchimp, Apollo | carpeta `metricas/email-marketing/` |
| **Webinars** | Livestorm / Teams (+ Mailchimp, LinkedIn, HubSpot) | carpeta `metricas/webinars/` (webinars nuevos: el link a la base de datos en Gemini en la descripción del commit —«Link al Gemini para BBDD: https://…»— o en un `Base de datos.txt` → botón «Base de datos») |
| **Website** | GA4, Search Console | adjuntos en la conversación (reporte trimestral .md → `scripts/website/md_to_seed.py`; se archiva en `metricas/website/_procesados/AAAA-QN/`) |
| **Planes** (vista, no pilar) | Informe mensual del plan regional (PDF del equipo) | adjunto en la conversación |
| **CRM** (deals, MQL, WON) | HubSpot, consultas de solo lectura por el conector | `scripts/crm/build_crm_seed.py` → `src/data/crmSeed.js` |

**Ingesta por carpeta:** ante «procesá las métricas nuevas de \<pilar\>», buscar en
`metricas/<pilar>/` las carpetas `AAAA-MM` que no estén en `_procesados/`, correr
el tooling del pilar, verificar, deployar y mover la carpeta a `_procesados/` en
el mismo commit. Reglas completas en `metricas/README.md`.

**Email: one shot por defecto.** Salvo que el equipo aclare otra cosa, cada
campaña de email que llega es **one shot**: se procesa y publica en el
momento con el export recibido, como campaña propia (no se espera a otros
envíos ni a que cierre el mes, y no se suma a otra campaña). Si la cuenta ya
tiene otra campaña ese mes, se suma como una opción más de la botonera de
campaña (`docs/DECISIONES.md` §15).

---

## Reglas que no se negocian

### 1. Honestidad de los datos

**Si no hay datos reales para (cuenta, período), mostrar "Sin información
suficiente". Nunca inventar, estimar ni rellenar números.**

- La verificación se centraliza en `src/utils/hasData.js`.
- Si una métrica no existe en el export, se dice que no está — no se deduce.
- Una proyección se muestra como proyección, nunca como resultado.
- Nunca convertir monedas ni sumar importes de monedas distintas. Única
  excepción: el descargable de Paid Media se puede bajar en ARS, USD o EUR,
  como importe aproximado de referencia al tipo de cambio BNA de cierre de
  cada mes, o del cierre de la campaña en las campañas en paralelo y de
  Meta (`src/data/fxRates.js`, `docs/DECISIONES.md` §19). La app siempre
  muestra la moneda original.

### 2. Idioma

- **Del código**: UI y comentarios en **español argentino** (vos, cliquear,
  tildar); variables y funciones en inglés.
- **Del reporte**: los 5 pilares tienen botonera **ES/EN**, con español por
  defecto. Cada pilar tiene su diccionario `src/utils/*I18n.js`, y los generadores
  de insights reciben `lang`. Al descargar se elige el idioma principal del
  archivo (viaja en `__REPORT_EMBED__.lang`), y adentro el toggle sigue andando.
- **Todo texto visible nuevo se agrega en los dos idiomas.**
- **Social Media además tiene portugués** en dos variantes, **pt-BR** y
  **pt-PT** (para los links externos de Brasil y Portugal): todo texto
  visible nuevo de Social va en **es, en, pt-BR y pt-PT** (`src/utils/lang.js`:
  `tr(lang)(es, en, br, pt)` y `dictOf`). En la app interna la botonera de
  Social sigue en ES/EN; PT aparece en los links externos y sus descargas.
- Formato numérico: es-AR en español (`1.234,56`), en-US en inglés.

### 3. Marca

**MarComms es la marca principal de los reportes**; el cliente va en segundo
plano.

- Logo MarComms horizontal arriba a la izquierda del header, logo chico al pie
  enfrentado al tagline, e isotipo como favicon (app y descargables).
  Assets en `public/marcomms-*`; originales en `assets/marca/marcomms/`.
- Logo del cliente (Control Union / Peterson): chico, sin etiqueta y con tope de
  ancho, para que no compita.

**Tokens de Control Union** (fuente de verdad: `src/constants/brand.js`):

| Token | Hex | Uso |
|-------|-----|-----|
| CU Cyan | `#3eb2ed` | Acento principal, KPIs, charts, barra superior |
| CU Dark Blue | `#1b1e42` | Texto destacado, paneles, barra inferior |
| CU Grey | `#799495` | Labels, texto secundario |
| CU Dark Grey | `#4f6566` | Texto de cuerpo |
| Fondo | `#f0f4f5` | Background general |
| Bordes | `#d8e2e3` / `#eaf0f1` | Separadores |

Paleta de charts:
`['#3eb2ed','#1b1e42','#799495','#6dc8f2','#2d3a8a','#9ab5b6','#0088cc','#4a5096']`

- **Tipografía**: Ubuntu (sustituto de Sansa Pro), fallback Calibri → sans-serif.
- **Dispositivos gráficos**: barra cyan full-width arriba, barra dark blue
  alineada a la derecha abajo.
- **Tagline** `The Proof to Your Promise`: al pie, **nunca** junto al logo.

### 4. Estructura de un reporte

Orden común en todos los pilares: **Insights (Plan de Acción)** → **KPIs** →
**Embudo** → gráficos y tablas propias → **Lectura de Performance** →
**Próximos Pasos** → **Glosario**.

- Insights, diagnóstico y próximos pasos se **generan de las métricas reales**
  (reglas fijas contra benchmarks, sin IA). No se hardcodean.
- **Próximos Pasos y el Plan de Acción (Insights) no se muestran nunca en
  los reportes de uso externo, en ningún pilar.** En Paid, tampoco: las
  aclaraciones de las campañas en paralelo (nota de paralelo, campaña
  conjunta, semanas de Google Ads) y, en Meta Ads, la ficha de la campaña,
  la nota de configuración fina, el alcance único, el detalle día por día,
  los resultados por anuncio y el desglose por género (el de edad sí va).
  El «Detalle por Grupo de Anuncio» sí va al externo, al final del reporte
  (`docs/DECISIONES.md` §23).
- **Campañas en paralelo (Google Ads + Meta Ads)**: abren en una **Vista
  general** que suma solo lo comparable (inversión solo en la misma moneda,
  impresiones, clics de Google + clics en el enlace de Meta, conversiones
  que registra cada plataforma; nunca formularios ni 0 inventados); Google
  Ads y Meta Ads quedan a un clic con su reporte de siempre
  (`docs/DECISIONES.md` §22).
- **Vista por cliente** («Clientes» en la nav): cruza los pilares para un
  cliente (unidad de negocio + país/región) y **solo existe si el cliente tiene
  más de un pilar con datos**. El mapeo cliente → cuenta por pilar es explícito
  en `src/constants/clients.js`: al sumar una cuenta nueva a un pilar, agregarla
  ahí si pertenece a un cliente. Criterios en `docs/DECISIONES.md` §11.
- **Vista Planes** («Planes» en la nav, después de Clientes): informes
  mensuales de avance de los planes regionales de marketing (objetivo,
  entregables, próximos pasos, tracker). Es información de gestión
  transcripta del informe del equipo (`src/data/plansSeed.js`), no métricas
  de plataforma: no se generan insights y los próximos pasos se muestran
  siempre porque son contenido del informe. Criterios en
  `docs/DECISIONES.md` §12.
- **Datos de CRM (HubSpot)**: número principal = deals de los 5 pilares
  («Deal Source»); STEAL, Database, Commercial Tool, eventos presenciales y
  BDR MarComms van aparte. Importes por moneda, sin convertir. Las cards de
  HubSpot van en la misma tira que los indicadores clave (una sola fila) y
  las que dan cero no se muestran. **Hoy están ocultas** (`CRM_UI_ENABLED`
  en `constants/crm.js`): el indicador destacado es Conversiones. Al sumar una cuenta o
  un cliente, mapear sus entidades de HubSpot (`constants/crm.js`,
  `crmEntities` en `clients.js`). Criterios en `docs/DECISIONES.md` §14.
- **Links externos de Social** (`/s/<token>/`): un link por vista (la
  general de cada cuenta y cada país de las cuentas segmentadas), para
  mandarle al cliente. Uso externo, filtro de período, botonera ES/EN/PT y
  descarga. Se regeneran en cada deploy con los datos vigentes. Cada página
  lleva **solo los datos de su vista** (el bundle del link no trae el seed).
  En la app, «Copiar link externo» va a la izquierda de la botonera de
  idioma. Al sumar una cuenta o un país a Social, agregar su link en
  `src/constants/shareLinks.js` (un test avisa). Criterios en
  `docs/DECISIONES.md` §24.
- Reutilizar los componentes de `src/components/shared/` (KpiCard, ChartCard,
  Funnel, InsightsPanel, PerformancePanels, SectionHeader, Glossary) para que la
  estética se mantenga uniforme entre pilares.

---

## Convenciones de código

- `PascalCase.jsx` componentes · `useCamelCase` hooks · `camelCaseService.js`
  services · `SCREAMING_SNAKE` constantes.
- Alias `@/` para imports internos (resuelve por Vite; en scripts sueltos de Node
  no funciona).
- Capas: **UI → hooks → services → seed**. La UI no lee el seed directo.
- **Modo embed**: `main.jsx` detecta `window.__REPORT_EMBED__` (HTML descargado) y
  monta `EmbedApp` con el snapshot embebido.

## Verificación antes de deployar

```bash
npm run lint      # eslint sobre src/
npx vitest run    # tests de funciones puras
npm run build     # genera dist/ (app + links externos de Social en dist/s/)
npm run preview   # sirve el build para revisarlo en el navegador
```

Además: pasada por el navegador (Playwright headless) del pilar tocado, **en ES y
en EN**, sin errores de consola. Al cargar un mes nuevo de Paid, validar el seed
contra el informe semanal campaña por campaña.

**Flujo de deploy**: commit (en la rama de trabajo local o directo en `main`)
→ merge fast-forward a `main` → **push solo de `main`**. Vercel publica solo.
**No pushear ramas de trabajo a GitHub**: el equipo pidió que en el remoto
exista únicamente `main` (cada rama `claude/...` pusheada les aparece como una
rama extra que después tienen que borrar a mano). La rama local puede usarse
igual; lo que no se hace es `git push` de esa rama.

## Documentación del repo

| Archivo | Para qué |
|---------|----------|
| `PROJECT_CONTEXT.md` | Estado actual: qué hay cargado, qué falta, cómo está armado |
| `docs/DECISIONES.md` | El porqué de los criterios (lo que no se deduce del código) |
| `docs/historial-pedidos.md` | Registro textual de lo que pidió el equipo, por fecha |
| `metricas/README.md` | Cómo se entregan los exports de cada pilar |
| `scripts/paid/README.md` | Tooling de Google Ads (los 3 CSV, validaciones, cuentas) |
| `docs/ENTREGA_PAID_DESDE_SEO_SEM.md` | Contrato de entrega mensual de Paid Media desde la sesión del proyecto SEO-SEM (API de Google Ads y Meta Ads) |
| `scripts/crm/README.md` | Tooling de HubSpot (consultas, validaciones, seed del CRM) |
| `DEPLOY.md` | Integración GitHub → Vercel |
