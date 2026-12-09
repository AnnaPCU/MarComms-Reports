# Webinars — drops por evento (Teams / Livestorm + Mailchimp)

Carpeta de ingesta de los exports de cada webinar. El tooling es
`scripts/webinars/build_event.py`.

## Qué subir por evento (formato real, validado con EUDR y Plastic Packaging)

1. **Excel de lead scoring** que arma el equipo por evento, con las hojas
   `Dashboard · Priority Leads · Lead Scoring · Registrations Raw ·
   Attendance Raw · Q&A Raw · Scoring Model` (registros y asistencia de
   Microsoft Teams ya cruzados, score por persona y modelo de puntaje).
2. Los **exports de destinatarios de Mailchimp** de la campaña del webinar
   (uno por envío) — van en `email-marketing/` (ver su README): el tooling los
   cruza con los registrados para la atribución del canal email.
3. **LinkedIn** (opcional pero recomendado): las métricas de los posteos del
   evento como **capturas** del panel «Rendimiento del anuncio» de cada post,
   en la subcarpeta `linkedin/` del evento, una imagen por post
   (`post-1.png`, `post-2.png`…). La captura tiene que mostrar el encabezado
   del post (página que lo publicó y primeras líneas del texto) y el panel
   completo de rendimiento (impresiones, interacciones, clics, reacciones,
   comentarios, compartidos). Las cifras se transcriben tal cual. Si no
   vienen, el reporte lo dice («Sin exports de LinkedIn para este evento») y
   no inventa nada.

4. **El link a la base de datos** (webinars nuevos, desde dic 2026): el
   entregable final de la base de datos del evento, armado en Gemini. Alcanza
   con una de estas formas:

   - **En la descripción al subir los archivos a GitHub (lo más rápido).**
     Al subir la carpeta del evento con *Add file → Upload files*, abajo, en
     *Add an optional extended description*, escribir:

     ```
     Link al Gemini para BBDD: https://gemini.google.com/share/…
     ```

     y *Commit changes*. La línea tiene que decir «BBDD», «base de datos» o
     «Gemini» y traer el link completo.
   - **Un archivo de texto llamado `Base de datos.txt` con el link pegado
     adentro** (lo más simple). Desde GitHub: en la carpeta del evento,
     *Add file → Create new file*, nombre `Base de datos.txt`, pegar el link
     y *Commit changes*. Desde la compu: Bloc de notas (Windows) o TextEdit
     (Mac), pegar el link y guardar con ese nombre.
   - **El acceso directo del navegador**: arrastrar el link desde la barra de
     direcciones a la carpeta y renombrarlo `Base de datos`.

   Vale cualquier nombre que diga «base», «bbdd» o «database». El link tiene
   que ser completo (empieza con `https://`) y estar compartido en Gemini como
   «cualquiera con el link». Con eso, el reporte suma el botón **«Base de
   datos»** a la derecha de la botonera de vistas (General · Webinar · Email
   Marketing · Social Media · Base de datos), que abre el link en otra
   pestaña. Si no viene, no hay botón. Los webinars anteriores (ISO 14064,
   EUDR, Plastic Packaging, EmpCo, Fueling Conversations) no lo tienen y no
   se les agrega. (También se acepta `evento.json` con `{"bbdd_url": "…"}`,
   la forma anterior.)

Si Livestorm reemplaza a Teams, subir sus exports crudos: el parser se ajusta
con el primer drop real de esa plataforma.

**Formato «por segmentos»** (Fueling Conversations, oct 2026): un Excel con
las hojas `Resumen · HubSpot · Base externa · Excluidos · Registro original ·
Asistencia original`, ya depurado por el equipo (un registro por persona,
internos y speakers en «Excluidos») y con segmentos en vez de score. El
tooling lo detecta solo.

Las capturas de LinkedIn de un webinar van con el evento
(`webinars/<evento>/linkedin/`), no en `social-media/`: si llegan ahí, Claude
las archiva igual con el evento.

## Estructura esperada

```
webinars/
└── 2026-09-empco/                    ← una carpeta por evento: `AAAA-MM-<evento>`
    ├── <Webinar X> Leads.xlsx        ← Excel de lead scoring (Teams)
    ├── Base de datos.txt             ← el link de Gemini pegado adentro (webinars nuevos)
    └── linkedin/                     ← capturas de los posteos (post-1.png, post-2.png…)
```

Sin dos puntos ni barras en los nombres de archivo (`10:09:2026 …` rompe un
checkout en Windows): usar `2026-09-10` o el nombre del evento.

## Qué hace Claude al procesar

1. `python3 scripts/webinars/build_event.py "<leads.xlsx>" <carpeta email>` →
   JSON con todos los números del evento (registros, asistencia, países,
   empresas, engagement, leads priorizados, envíos y atribución del email).
   Tolera la columna «Internal / Partner» (EmpCo) además de «Internal»
   (Plastic). Si un lead no trae «Organization», usa el dominio del email
   corporativo (genéricos → «—»). Si la carpeta trae el link de la base de
   datos, el JSON sale con `bbdd: {url}` y se copia tal cual al evento en el
   seed (botón «Base de datos»); si no, avisa que el reporte va sin ese
   botón. Lee el link de la descripción de los commits que subieron la
   carpeta y de los archivos de la carpeta. Corta si hay dos links distintos
   o si un archivo «Base de datos» no tiene un link https.
2. Redacta sobre esos números los textos del reporte mixto (hallazgo, lecturas,
   plan de acción) y carga el evento en `src/data/webinarsSeed.js`, en la
   cuenta que corresponda (CU Latinoamérica en español · CU Global en inglés
   · Peterson Solutions Iberoamérica en español, con logo de Peterson).
3. Verifica en el navegador, deploya y archiva la carpeta.

**No hay inputs manuales por evento.** El link al pipeline es fijo (el botón
apunta a la vista general de deals de HubSpot, `HUBSPOT_PIPELINE_URL` en
`src/data/webinarsSeed.js`) y el costo de producción no se pide ni se
muestra (decisión del 16/9/2026). La duración del evento sale del export de
asistencia de Teams (ventana del organizador y entradas/salidas de los
asistentes).

Pedido típico: **«Procesá las métricas nuevas de Webinars»**.
