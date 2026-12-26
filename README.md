# 🎅 Santa Secreto 🎁
React + Vite (`client/`) y Node + Express (`server/`). Requiere Node 20.10 o superior.

```bash
cd server && cp .env.example .env && npm install && npm run dev   # terminal 1
cd client && cp .env.example .env && npm install && npm run dev   # terminal 2
```
Abre http://localhost:5173. Guía completa en [MANUAL.md](MANUAL.md).



 
Aplicación web para organizar sorteos de amigo secreto entre amigos, sin papelitos y sin que el organizador sepa los resultados desde la app.
 
## 💡 ¿Por qué existe?
En un sorteo con papelitos alguien puede sacarse a sí mismo, hay que estar todos reunidos y repetirlo es un lío. Aquí cada persona sortea desde la app y solo ve su resultado.
 
## ✨ ¿Qué hace?
| Función | Detalle |
|---|---|
| 🏠 Salas | Cada sorteo tiene un número y un código |
| 🎲 Sorteo | Nadie se saca a sí mismo y todos reciben un regalo |
| 🔐 PIN personal | Cada jugador inventa 4 números para proteger su resultado |
| 👑 Organizador | Juega, agrega personas, reinicia o cierra la sala |
| ⏳ Temporal | Las salas duran máximo 7 días |
 
## 📸 Evidencias
<!-- Guarda tus capturas en docs/evidencias/ con estos nombres -->
| Entrar o crear sala | Sorteo |
|---|---|
| ![Acceso a la sala](docs/evidencias/acceso.png) | ![Pantalla de sorteo](docs/evidencias/sorteo.png) |
 
| Resultado | Panel del organizador |
|---|---|
| ![Resultado](docs/evidencias/resultado.png) | ![Panel](docs/evidencias/panel.png) |
 
## 📝 Instructivo de uso
**Organizador**
1. Pulsa **Crear una sala nueva**.
2. Escribe tu nombre y los demás participantes (mínimo 3 personas contándote).
3. Comparte el **# de sorteo** y el **código de sala**.
 
**Participantes**
1. Entra con el número y el código.
2. Elige tu nombre e inventa un PIN de 4 números.
3. Pulsa **Realizar sorteo**.
4. Para volver a verlo, elige tu nombre y escribe el mismo PIN.
 
> Si olvidas el PIN, el organizador debe reiniciar el sorteo y cambian todos los resultados.
 
## ⚙️ ¿Cómo funciona?
```mermaid
flowchart LR
  A[React] -->|API REST| B[Express]
  B --> C[(Caché temporal)]
```
Al crear la sala, el servidor mezcla los nombres en una sola cadena (algoritmo de Sattolo) y cada persona descubre solo su parte. Por eso dos personas nunca se regalan mutuamente.
 
**Tecnologías:** React, Vite, CSS Modules, Node.js y Express.
 
## 🚀 Ejecutar en local
Requiere Node.js 20.10 o superior. Usa dos terminales:
```bash
cd server && cp .env.example .env && npm install && npm run dev
cd client && cp .env.example .env && npm install && npm run dev
```
Abre http://localhost:5173. Más detalles en el [manual](MANUAL.md).
 
## ⚠️ Limitaciones
- Las salas se guardan en memoria: se pierden si el servidor se reinicia.
- El organizador se reconoce desde el navegador donde creó la sala.
- Quien controle el servidor podría ver las asignaciones.
- Cualquiera con el código puede sortear con un nombre que aún no ha sorteado (y ver ese resultado). Si ocurre, reinicia el sorteo.
