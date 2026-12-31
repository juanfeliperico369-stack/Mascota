# Publicar
| Canal | Archivo | Falta |
|---|---|---|
| Web | `dist/web/` | Nada: en línea. GitHub la actualiza cada vez que se une algo con `main` |
| Google Play | `app-tienda-release.aab` | Cuenta, ficha, prueba cerrada, productos `todo` (único) y `pieza` (consumible) |
| APK de la página | `app-libre-release.apk` | Nada: ya va en `web/descargas/`. Al cambiar de versión, se reemplaza y se corrige `lista.json` |
| Amazon Appstore | `app-premium-release.apk` | Cuenta y ficha |
| Windows, Mac, Linux | `node tools/pc.mjs premium win` (`mac`, `macintel`, `linux`) | Certificado de Windows y firma de Apple |
| Steam, Epic, Microsoft, GOG, itch.io | Los ZIP premium | Cuentas y fichas |

## Botones de descarga de la página
La página solo muestra lo que está en `web/descargas/lista.json`. Para agregar otro archivo:
```json
[{ "nombre": "Android (APK)", "url": "descargas/Mascot-2.0.0.apk", "mb": 0.4 },
 { "nombre": "Windows", "url": "https://…", "mb": 111 }]
```
Los ZIP de PC pesan más de 100 MB y no caben en GitHub como archivos: súbelos a una **versión (Release)** del repositorio o a itch.io.

## Red de anuncios de terceros
El juego llama a `Puente.anuncio()`; si devuelve `false`, muestra el aviso propio. Ahí se conecta la red. Antes: público objetivo en Play, red certificada para familias, sin personalizar, y `web/privacidad.html` al día.

## Ficha corta
**Título:** Mascot: Ocobo. **Frase:** Una semilla cayó del Árbol Infinito. Cayó en tus manos.
**Permisos en Android:** micrófono (solo al cantarle) y notificaciones (solo si se prende la compañía).
**Seguridad de los datos:** no recoge ni comparte (verdadero mientras no haya red de anuncios).
