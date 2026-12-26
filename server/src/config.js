import 'dotenv/config';

export const config = {
  port: Number(process.env.PORT) || 4000,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  // El máximo es 7 días aunque el .env pida más: los datos de una sala son temporales.
  ttlMs: Math.min(Number(process.env.TTL_DAYS) || 7, 7) * 86_400_000,
  minPlayers: 3, // con 2 personas no hay secreto
  maxPlayers: 50,
  maxPinAttempts: 5,
};
