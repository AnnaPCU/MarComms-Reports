# Meta Ads · PS - ARG

- Cuenta: Peterson - Argentina (act_1691926654833918). Moneda: USD, sin convertir.
- Rango: 2026-11-24 a 2026-11-27 (primer y último día con gasto del vuelo).
- Extraído: 2026-12-03 17:30 (hora de Argentina) por Marketing API con `proyecto/scripts/entrega_paid.py`.
- Campañas del vuelo:
  - PS - ARG - Tecnomani - Campaña GEO (OUTCOME_LEADS, 2026-11-24 a 2026-11-27)
- Destinos: deducidos de la URL o el CTA de cada creativo (typeform / hsform / whatsapp / phone / web); revisarlos si un anuncio lleva a otro lado.
- Hora del día: no se extrae (opcional).
- Si el mismo evento tuvo campaña en Google Ads, es una campaña en paralelo (DECISIONES §22): reubicar la carpeta al procesar.
- `campaña.json`: cuenta `psar`, deducida del prefijo del nombre con los guiones normalizados (el nombre tal cual no calza con ACC_PREFIX de build_meta.py).
