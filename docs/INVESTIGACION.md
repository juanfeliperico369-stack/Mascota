# Investigación y hallazgos (para compartir)
Consultado en diciembre de 2026. Lo marcado con ⚠️ viene de una sola fuente o de un vendedor y sirve solo como orden de magnitud.

## Mercado y futuro
- Los informes no se ponen de acuerdo porque cada uno mide otra cosa. ⚠️ Mascotas virtuales: US$0,68 mil millones en 2026 y 2,46 en 2034 (GII Research, smrc2037560). ⚠️ Aplicaciones simuladoras de mascota: US$473 millones en 2026, creciendo 10 % al año (GII Research, ires1939923). ⚠️ Definición amplia: US$5,06 mil millones en 2025 (Wise Guy Reports).
- *My Talking Tom Friends* pasó de 60 millones de descargas en dos semanas (PocketGamer.biz): el público existe, pero esa marca lleva años y mucha pauta.
- ⚠️ *Finch*, mascota de autocuidado: cerca de US$1 millón al mes y 600.000 descargas al mes (adapty.io). Indica que el cariño y la calma también venden, no solo el ruido.
- No encontré cifras confiables de *Pou*.

**Lectura propia:** el hueco no es «otra mascota que repite la voz». Es una con historia que termina, sin castigos, que funciona sin internet y no recoge datos.

## Anuncios
- ⚠️ Intersticial: US$12–25 por mil en EE. UU. y Canadá; US$3–8 en Latinoamérica, con piso de 1,5–4 (Monetizemore, Playio).
- ⚠️ En Android bajó 11 % entre 2024 y 2025 (TopOn).
- Con público infantil los anuncios no se personalizan y pagan menos. Por eso la simulación usa US$0,5–4.

## Normas
- **Google Play, familias:** si hay público mixto se pide edad de forma neutral, solo se usan redes certificadas y no se envía el identificador publicitario (support.google.com/googleplay/android-developer/answer/9893335).
- **COPPA (EE. UU.):** la regla nueva obliga por completo desde el 22‑abr‑2026 y pide un permiso aparte para compartir datos de menores con terceros ([Federal Register](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule), [Finnegan](https://www.finnegan.com/en/insights/articles/coppas-amended-rule-is-now-in-full-effect-what-operators-need-to-know.html)). El juego hoy no recoge nada.
- **Tarifa de Play:** 15 % sobre el primer millón al año. Desde junio de 2026 hay un esquema nuevo y opcional que empieza en EE. UU., Reino Unido y Europa ([Google](https://support.google.com/googleplay/android-developer/answer/16954621)). Revisar cuál rige en Colombia al publicar.

## Código abierto mirado (solo ideas; no se copió código)
Tamagotchi Classic (MIT), Termagotchi (MIT), Petto (GPLv3), pet‑caring‑game (Apache‑2.0), tamagotchi de feliperdamaceno (MIT), Dynpet (GPLv2). Aprendizaje: casi todos se quedan en barras que bajan; falta motivo para volver.

## Naturaleza
La alianza entre el yarumo y las hormigas *Azteca* está documentada (PMC3105098, PMC6299286). La «red de hongos» que comunica árboles se exagera a menudo: por eso Don Líquen dice «hay quien exagera con esto».

## Hallazgos técnicos útiles para los otros proyectos
- Contorno de tinta barato: dibujar la malla dos veces, la segunda inflada y al revés.
- Un cuerpo suave sale de una función de distancia convertida en malla una sola vez, al abrir.
- `Object.hasOwn` al validar partidas: `tabla[clave]` acepta `__proto__`. Lo encontró una prueba de este juego.
- La política de contenido con el resumen del propio código bloquea cualquier otro guion.
- Mover con `1 - e^(-k·dt)` se siente igual a 30 y a 120 cuadros por segundo.
