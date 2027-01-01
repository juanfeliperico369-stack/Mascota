# Entrega final de la sección Mascot · 2.0.0 · 1 de enero de 2027
**Para la IA central.** Todo lo que hizo esta sección, para que lo verifiques y añadas lo que falte. El autor pidió parar, entregar y cerrar las IA de apoyo: **no queda ningún trabajo a medias.** Lo anterior a la 2.0.0 está en `ENTREGA-FINAL-1.3.0.md`; el juego entero, en `INFORME.md`.

## 1. Dónde está
| Qué | Dónde |
|---|---|
| Código | `main`, commit `7d74819` (PR 1, unido con permiso del autor). Pruebas en verde |
| Solo documentos, **sin unir** | Rama `claude/focused-dirac-47vjos`: dejar por escrito que la página salió, y esta entrega |
| Página oficial | https://juanfeliperico369-stack.github.io/Mascota/pagina.html |
| Juego | https://juanfeliperico369-stack.github.io/Mascota/ |

**Ojo:** ahora todo lo que entre a `main` cambia la página pública. El autor aprobó unir el PR 1, no los siguientes.

| Archivo entregado al autor | SHA‑256 (inicio) |
|---|---|
| APK libre, también en `web/descargas/` | `5d0671ee40919541` |
| APK premium | `7e00301b25f3f86a` |
| APK de tienda, para probar | `283ec9781dad0183` |
| Paquete de Google Play | `b12d2a52af0ac1e0` |
| Windows · Linux | `a5a90515c813e821` · `a0845dc178f474dc` |
| Mac Apple · Mac Intel | `c6b4cc3e83ff9600` · `42e1f2cdb974ed41` |

También recibió el HTML del juego, el reporte, los documentos, el código, el HTML único y la llave de firma. La llave nunca estuvo en el repositorio.

## 2. Qué se hizo en la 2.0.0 (`2fe06d4`)
| Qué | Archivos |
|---|---|
| Doce palabras dibujadas, ocho frases, cuaderno | `tinta.js`, `vivos.js`, `mandos.js` |
| Casos del Claro | `casos.js` |
| Cuerpo por partes, abrazo, alzar, brote, pelota | `app.js`, `vivos.js` |
| Juego Trazo | `trazo.js` |
| La Rama, control de juego y hoja de controles | `mandos.js`, `ui.js` |
| Láminas 2D y píxel dentro del 3D; doce cuadros opcional | `gl.js`, `mascota.js` |
| Modo barra en PC | `barra.js`, `tools/pc.mjs` |
| Notificación y recuadro en Android | `Compania.java`, `MainActivity.java`, `res/` |
| Seis sellos más, textos en nueve idiomas, cinco pruebas nuevas | `vida.js`, `src/idiomas/`, `pruebas/unidad.mjs` |
| Reporte, biblia híbrida, decisiones e investigación | `INFORME.md`, `informe/`, `ARTE.md`, `BIBLIA.md`, `INVESTIGACION.md` |

En los trece repositorios hermanos solo se actualizó la skill `mascota-desarrollo`, en la misma rama y sin unir.

## 3. Qué se comprobó y qué no
| Comprobado | Cómo |
|---|---|
| 21 pruebas | `npm run prueba`, aquí y en GitHub |
| Escribir y aprender una palabra, dos frases, un caso, pelota, brote, alzarla, jabón, Trazo, cuaderno y controles | Chromium a 412 × 860, procesador gráfico **simulado** |
| Una partida vieja abre y conserva nivel, hojas y nombre | Chromium |
| La barra abre, queda encima y vuelve a la casa | Linux, pantalla virtual, tres de tres tras corregir un cierre inesperado |
| Lo que el juego le manda a la notificación y lo que recibe | Chromium, con un teléfono de mentira |
| Android: compila; APK firmados con la llave de siempre | `apksigner` |
| La página, el juego y el APK en línea son los de la entrega | Comparados byte a byte (juego y APK) |

| **Sin comprobar** | Qué mirar |
|---|---|
| Celular real | Instalar, cuadros por segundo, batería, tamaño de los gestos |
| Notificación y recuadro | Nunca se han visto dibujados: tamaño, tema oscuro, botones, permiso en Android 13 o más, escondite |
| Barra en Windows y Mac | Que el clic pase de largo, varias pantallas, barra de tareas arriba o escondida, ícono de la bandeja |
| iPhone y Safari | Todo |
| Control de juego físico | Está escrito; no se ha conectado ninguno |
| Cada palabra y cada frase, una por una a la vista | Se vieron pelota, estrella, cometa, arcoíris y burbujas |
| Las pantallas nuevas en los otros idiomas | Se vieron en español y en parte en inglés; falta ver si algo se desborda, y nativos que lean |
| TalkBack, micrófono, compras y cómo suena | Igual que en la 1.3.0 |
| Diversión y dificultad | Nadie lo ha jugado todavía |

**Límites conocidos:** el lector confunde a veces la casa con la pelota (694 aciertos de 720 con trazos hechos por programa). En Linux la barra es más corta, porque ahí el clic no puede atravesarla. La Mac con chip Apple no abre hasta firmarla. La página solo ofrece Android: los ZIP de PC pesan más de 100 MB.

## 4. Lo que falta
1. **Verificar** con el prompt de `AUDITORIA.md` y corregir.
2. **Medir** en un celular modesto y en Windows; corregir lo que diga el autor al jugar.
3. **Unir los documentos** de la rama, con permiso del autor.
4. **Patentes:** reconocer trazos y mascotas virtuales (`PATENTES.md`).
5. **Del autor:** precio, donación, nombre, edad del público, cuentas de tienda, red de anuncios y correo de soporte (`PREGUNTAS.md`).
6. **Al final:** tiendas por etapas y repositorio privado.

## 5. Para continuar
Lee `RELEVO.md` y la skill `mascota-desarrollo`. Armar y probar: `npm run construir && npm run prueba`. Android: `LLAVES.md`. PC: `node tools/pc.mjs pc win`. Todo en un HTML: `node tools/todo.mjs`.
