// Único archivo que sabe DÓNDE se guardan los datos. La interfaz es asíncrona
// para poder cambiarlo por Redis (SET con PX, GET, DEL) sin tocar la lógica.
const items = new Map();

export const cacheStore = {
  async get(key) {
    const item = items.get(key);
    if (!item) return null;
    if (Date.now() >= item.expiresAt) { items.delete(key); return null; }
    return structuredClone(item.value);
  },
  async set(key, value, ttlMs) {
    items.set(key, { value: structuredClone(value), expiresAt: Date.now() + ttlMs });
  },
  async delete(key) { items.delete(key); },
};

// Libera las salas vencidas que nadie volvió a consultar.
setInterval(() => {
  for (const [key, item] of items) if (Date.now() >= item.expiresAt) items.delete(key);
}, 3_600_000).unref();
