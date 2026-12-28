# Llaves, claves y secretos
**Este documento nunca lleva valores.** Dice qué existe, para qué sirve y dónde se guarda.

| Qué | Para qué | Dónde está | Si se pierde |
|---|---|---|---|
| `mascota.keystore` (alias `mascota`) | Firmar Android | Solo en el paquete privado del autor | Con Play App Signing se pide cambiar la llave de subida. Sin él, no se puede actualizar la app instalada |
| `clave.txt` | Abrir la llave | El mismo paquete; pásala a un gestor de contraseñas | La llave queda inservible |
| Cuenta de Play Console | Publicar, vender y crear productos | No existe todavía para este juego | Recuperación de Google |
| Red de anuncios | Avisos de terceros | No existe todavía | — |
| Certificado de Windows y cuenta de Apple | Quitar los avisos de seguridad | No existen | — |
| Donación | Recibir aportes | Enlace público en `publico.json` | No es secreto |

Huella pública del certificado (SHA‑256): `c3e21e50b296c438f653a1b8e13daabd26949c1c1ce410c30e386bac4ed052e1`. Sirve para comprobar que un APK es legítimo.

## Uso
```bash
export MASCOTA_LLAVE=/ruta/privada/mascota.keystore
export MASCOTA_CLAVE='…'        # nunca en un archivo del repositorio
npm run construir && gradle -p android assembleRelease bundleTiendaRelease
```
## Reglas
1. Nada de esto entra al repositorio, ni siquiera cuando sea privado. `.gitignore` ya lo bloquea.
2. Dos copias en lugares distintos: gestor de contraseñas y memoria cifrada.
3. Si una llave se filtra, se cambia. Borrarla del historial no basta.
4. GitHub compila sin firma; la firma se hace en un equipo del autor.
