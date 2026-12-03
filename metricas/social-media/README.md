# Social Media — drops de LinkedIn

Carpeta de ingesta para los exports mensuales de **LinkedIn Analytics**
(las 9 cuentas). El tooling que los procesa es `scripts/linkedin/`.

## Estructura esperada

```
social-media/
└── 2026-08/                        ← una carpeta por mes (AAAA-MM)
    ├── CU Latinoamerica/           ← una subcarpeta por cuenta
    │   ├── *_content_*.xls
    │   ├── *_followers_*.xls
    │   ├── *_visitors_*.xls
    │   └── *competitor*.xlsx
    ├── CU North America/
    │   └── …
    └── … (resto de las cuentas)
```

- **No renombrar los archivos**: se suben tal cual los exporta LinkedIn.
  El nombre de la **subcarpeta** es lo que identifica la cuenta.
- Exportar desde cada página: **Analytics → Exportar** los 3 archivos del
  mes (contenido, seguidores, visitantes) + el de competidores.
- Rango del export: **del día 1 al último día del mes**.

## Cuentas (los nombres de subcarpeta deben reconocerse)

| Cuenta | id interno |
|--------|-----------|
| CU Latinoamérica | `cul` |
| CU España | `cue` |
| CU Portugal | `cup` |
| CU Norte | `cun` |
| CU North America | `cuna` |
| Peterson Solutions | `ps` |
| Peterson Iberia+AM | `pia` |
| TLR Perú | `tlr` |
| Biomass Energy Lab | `bel` |

## Qué hace Claude al procesar

1. `build_monthly.py` → regenera `src/data/socialMonthly.js` (KPIs + top posts
   por cuenta).
2. `build_country_seg.py acc=cul`, `acc=cuna` y `acc=pia` → regenera la
   segmentación por país de CU Latinoamérica, CU North America y PS Iberia &
   Americas (Argentina, Brasil, Estados Unidos).
3. Suma el mes a `MO` y `ML` de `src/data/socialSeed.js` (si no, el mes no
   aparece en el selector aunque esté cargado). La vista abre sola en el
   mes más reciente con datos.
4. Verifica los reportes en el navegador, deploya a producción y mueve la
   carpeta del mes a `_procesados/`. Los links externos de los clientes
   (`/s/<token>/`) se regeneran solos en ese deploy con el mes nuevo. Si se
   suma una cuenta o un país, agregar su link en `src/constants/shareLinks.js`.

Pedido típico: **«Procesá las métricas nuevas de Social Media»**.
