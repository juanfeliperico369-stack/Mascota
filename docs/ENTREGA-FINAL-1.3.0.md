# Entrega final de la sección Mascot · 29 de diciembre de 2026
**Para la IA central.** Aquí está todo lo que hizo esta sección, para que lo verifiques y añadas lo que falte. El autor pidió parar, entregar y cerrar las IA de apoyo: **esta sección no deja trabajos en curso.**

## 1. Dónde está
| Qué | Dónde |
|---|---|
| Código y documentos | Rama `claude/focused-dirac-47vjos`. El juego quedó en el commit `2ee5aab`; después solo entró esta entrega |
| Unión | PR 1, abierto y sin conflictos. `main` solo tiene el commit inicial |
| Prueba automática en GitHub | `comprobar` en verde sobre `2ee5aab` |
| APK libre 1.3.0, firmado | `web/descargas/Mascot-1.3.0.apk` · SHA‑256 `2533df0ef80caf550b4e72d9aed8d9f6deaf1b027f98da84da4efe7269131ff3` |

**Ojo:** unir con `main` publica la página web. El autor no lo ha autorizado expresamente; confírmalo con él.

## 2. Qué se hizo
| Versión | Commit | Contenido |
|---|---|---|
| 1.0.0 | `311e253` a `e6aad58` | Juego completo: Ocobo en 3D, ocho lugares, cien capítulos, diez decisiones, cuatro finales, cien regalos, seis juegos, diez estilos, nueve idiomas, Android, PC, página, documentos y skill |
| Arranque | `5b298e6` | El cuerpo se arma 2,6 veces más rápido |
| 1.1.0 | `43ab92a` | Dieciséis encuentros en total, cinco gestos, sonido de ambiente, cinco marcos de foto |
| 1.2.0 | `31b4f75` | Luz y materiales (tabla en `ARTE.md`), con ajuste para apagarlos |
| 1.3.0 | `2ee5aab` | Olla con doce recetas, visitas, quince recuerdos, 24 sellos, Constelación y Parejas |

Cada pedido del autor, con su estado: `PEDIDOS.md`. Las fases: `PLAN.md`.

**En otros repositorios**, en la misma rama y sin unir, solo se tocó la skill `mascota-desarrollo`: motorcity, BicicletasUno, Libros, Like-Music, MetroZero, RobloxPower, Run-City, RunRunZero, Todo, Trivia-H, Turno-Cero, doczero y unonexus. En los que tienen `docs/SKILLS-ECOSISTEMA.md` también se anotó ahí, y en motorcity, además, en `herramientas/kit-ecosistema`.

## 3. Qué se comprobó y qué no
| Comprobado | Cómo |
|---|---|
| Dieciséis pruebas de reglas, partidas dañadas, idiomas, recetas, visitas y acertijos | `npm run prueba` |
| Lo nuevo de la 1.3.0, en español e hindi, a 412 y 1280 px | Chromium con procesador gráfico **simulado** |
| Una partida sin los datos nuevos abre bien | Chromium |
| Firma de los APK libre y premium | `apksigner` |

| **Sin comprobar** | Por qué |
|---|---|
| Instalar en un celular, y cuántos cuadros da | No hubo equipo. Es lo primero que falta |
| Windows y Mac; iPhone y Safari | No hubo equipo. En Linux se abrió una versión anterior, no la 1.3.0 |
| Los otros siete idiomas en las pantallas nuevas, y todas las traducciones con nativos | Solo se validó que no falte ningún texto |
| TalkBack y personas con discapacidad | No se hizo |
| Micrófono, compras y cómo suena | Sin micrófono, sin productos creados y sin escucharlo |
| Ritmo de las visitas (siete minutos) y dificultad de los juegos | Nadie lo ha jugado todavía |
| Patentes | No se consultó Google Patents (`PATENTES.md`) |

## 4. Lo que falta
1. **Verificar:** auditoría con el prompt de `AUDITORIA.md` y corrección de lo que salga (fase 10).
2. **Medir** en un celular modesto (fase 8) y corregir lo que diga el autor al jugar (fase 5).
3. **Re‑imaginar** el juego entero (fase 9): no se empezó.
4. **Del autor:** precio, enlace de donación, nombre final, edad del público, cuentas de tienda, red de anuncios y correo de soporte (`PREGUNTAS.md`).
5. **Al final:** publicar por etapas y pasar el repositorio a privado.

## 5. Para continuar
| Para | Comando |
|---|---|
| Armar y probar | `npm run construir && npm run prueba` |
| Android | `gradle -p android assembleRelease bundleTiendaRelease` |
| PC | `node tools/pc.mjs pc win` (o `linux`, `mac`) |
| Todo en un HTML | `node tools/todo.mjs` |

- **Lo que no está en el repositorio:** el APK premium, el paquete de Google Play y el HTML único se le enviaron al autor. Los ZIP de PC no se enviaron, por peso: se rehacen con el comando de arriba.
- **Llave de firma:** la tiene el autor, fuera del repositorio. Sin ella no se puede actualizar la aplicación ya instalada (`LLAVES.md`).
- **Lee primero:** `RELEVO.md` y la skill `mascota-desarrollo`.
