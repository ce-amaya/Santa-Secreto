import express from 'express';
import cors from 'cors';
import { config } from './config.js';
import { router } from './routes.js';
import { fileURLToPath } from 'node:url';
import messages from './messages.json' with { type: 'json' };


const app = express();
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '10kb' }));
app.use('/api/sorteos', router);
app.use(express.static(fileURLToPath(new URL('../../client/dist', import.meta.url))));
app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({ error: status === 500 ? messages.server : err.message });
});
app.listen(config.port, () => console.log(`API en http://localhost:${config.port}`));
