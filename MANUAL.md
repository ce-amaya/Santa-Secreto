# Manual de instrucciones

## 1. Instalación
1. Instala Node.js 20.10+ (`node -v` para comprobar).
2. Backend: `cd server`, copia `.env.example` como `.env`, `npm install`, `npm run dev` (puerto 4000).
3. Frontend, en otra terminal: `cd client`, copia `.env.example` como `.env`, `npm install`, `npm run dev` (puerto 5173).

Si cambias un puerto, actualiza `CORS_ORIGIN` (servidor) y `VITE_API_URL` (cliente) y reinicia.

## 2. Uso
1. Organizador: "Crear una sala nueva", escribe su nombre y los demás.
2. Comparte el # de sorteo y el código.
3. Cada persona entra, elige su nombre, crea un PIN y sortea. Para volver a ver el resultado usa el mismo PIN.
4. PIN olvidado o bloqueado (5 fallos): solo se resuelve reiniciando, y eso cambia todos los resultados.

El organizador se reconoce por un token guardado en su navegador: si borra los datos o cambia de equipo, pierde el panel.

## 3. Mapa de archivos
| Archivo | Qué hace / qué editar |
|---|---|
| server/src/index.js | Arranque, CORS, errores |
| server/src/config.js | Puerto, TTL, mínimo y máximo de jugadores, intentos de PIN |
| server/src/routes.js | Endpoints y reglas |
| server/src/draw.js | Algoritmo de asignación |
| server/src/cacheStore.js | Almacenamiento (cambiar aquí a Redis) |
| server/src/messages.json | Mensajes de error |
| client/src/config/texts.json | Textos de la interfaz |
| client/src/styles/theme.css | Colores y fuente |
| client/src/styles/App.module.css | Diseño de la tarjeta, botones y nieve |
| client/src/api.js | Llamadas a la API y URL base |
| client/src/App.jsx | Sesión y cambio de pantalla |
| client/src/components/ | Layout, RoomAccess (acceso), Room, DrawForm (sorteo y resultado), OwnerPanel |

## 4. Endpoints (base `/api/sorteos`)
Salvo al crear, envía el header `x-room-code`. "Owner" requiere además `x-owner-token`.

| Método y ruta | Cuerpo | Respuesta | Errores |
|---|---|---|---|
| POST / | `{"owner":"Ana","participants":["Luis","Sara"]}` | 201 sala + ownerToken | 400 |
| GET /:id | — | 200 sala | 403, 404 |
| POST /:id/participantes (owner) | `{"name":"Leo"}` | 201 sala | 400, 403, 404, 409 |
| POST /:id/sortear | `{"name":"Ana","pin":"1234"}` | 200 `{"name":"Ana","target":"Luis"}` | 400, 403, 404, 409 |
| POST /:id/resultado | igual a sortear | 200 igual a sortear | 400, 403, 404, 409, 429 |
| POST /:id/reiniciar (owner) | — | 200 sala | 403, 404 |
| DELETE /:id (owner) | — | 204 | 403, 404 |

Sala: `{"id":"483920","code":"K7MPQ2","owner":"Ana","expiresAt":1799000000000,"players":[{"name":"Ana","hasDrawn":false}]}`
Error: `{"error":"El código de sala no es correcto."}`

```bash
curl -X POST http://localhost:4000/api/sorteos -H "Content-Type: application/json" -d '{"owner":"Ana","participants":["Luis","Sara"]}'
```

## 5. Ciclo de vida en caché
- La sala vence 7 días después de crearse (`TTL_DAYS` permite menos, nunca más). Usarla o reiniciarla no alarga el plazo.
- Reiniciar: nuevo reparto, se borran sorteos y PIN; se conservan participantes y código.
- "Cerrar sala" la elimina de inmediato. No se borra sola cuando todos sortean, para que puedan consultar su resultado.
- **La caché está en memoria: si el servidor se reinicia (también con `npm run dev` al guardar un archivo), se pierden todas las salas.**
- Usa una sola instancia. Para Redis, reemplaza `cacheStore.js`; con varias instancias añade además bloqueo o transacciones para evitar escrituras simultáneas.
- Antes de publicarlo en internet: HTTPS y límite de peticiones.
