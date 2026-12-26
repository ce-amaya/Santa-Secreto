import { Router } from 'express';
import { randomInt, randomUUID, createHash } from 'node:crypto';
import { cacheStore } from './cacheStore.js';
import { assign } from './draw.js';
import { config } from './config.js';
import messages from './messages.json' with { type: 'json' };

export const router = Router();
const fail = (status, key) => { throw Object.assign(new Error(messages[key]), { status }); };
const key = (id) => `sorteo:${id}`;
const hash = (text) => createHash('sha256').update(text).digest('hex');

function cleanNames(list) {
  const names = Array.isArray(list) ? list.map((n) => String(n).trim()).filter(Boolean) : [];
  const unique = new Set(names.map((n) => n.toLowerCase()));
  if (unique.size !== names.length || names.length < config.minPlayers ||
      names.length > config.maxPlayers || names.some((n) => n.length > 30)) fail(400, 'names');
  return names;
}
// Guarda sin renovar el plazo: la sala vive máximo 7 días desde que se creó.
const save = (room) => cacheStore.set(key(room.id), room, room.expiresAt - Date.now());

async function load(req) {
  const room = await cacheStore.get(key(req.params.id));
  if (!room) fail(404, 'notFound');
  if (req.get('x-room-code')?.toUpperCase() !== room.code) fail(403, 'badCode');
  return room;
}
async function loadAsOwner(req) {
  const room = await load(req);
  if (req.get('x-owner-token') !== room.ownerToken) fail(403, 'notOwner');
  return room;
}
// Lo único público: nunca se envían asignaciones ni PIN.
const view = (room) => ({
  id: room.id, code: room.code, owner: room.owner, expiresAt: room.expiresAt,
  players: room.players.map((name) => ({ name, hasDrawn: Boolean(room.drawn[name]) })),
});
const reset = (room) => Object.assign(room, { assignments: assign(room.players), drawn: {} });

router.post('/', async (req, res) => {
  const owner = String(req.body?.owner ?? '').trim();
  const others = req.body?.participants;
  // El owner también juega, así que entra como participante.
  const players = cleanNames([owner, ...(Array.isArray(others) ? others : [])]);
  if (!owner) fail(400, 'names');
  let id;
  do id = String(randomInt(100000, 1000000)); while (await cacheStore.get(key(id)));
  const code = Array.from({ length: 6 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[randomInt(31)]).join('');
  const room = reset({ id, code, owner, players, ownerToken: randomUUID(), expiresAt: Date.now() + config.ttlMs });
  await save(room);
  res.status(201).json({ ...view(room), ownerToken: room.ownerToken });
});

router.get('/:id', async (req, res) => res.json(view(await load(req))));

router.post('/:id/participantes', async (req, res) => {
  const room = await loadAsOwner(req);
  if (Object.keys(room.drawn).length) fail(409, 'started');
  room.players = cleanNames([...room.players, req.body?.name ?? '']);
  await save(reset(room));
  res.status(201).json(view(room));
});

function identify(room, body) {
  const { name, pin } = body ?? {};
  if (!room.players.includes(name)) fail(404, 'player');
  if (!/^\d{4}$/.test(pin)) fail(400, 'pin');
  return { name, pin };
}

router.post('/:id/sortear', async (req, res) => {
  const room = await load(req);
  const { name, pin } = identify(room, req.body);
  // Bloqueo post-sorteo: un solo uso por persona. El PIN protege su resultado,
  // porque cualquiera en la sala (incluido el owner) puede elegir cualquier nombre.
  if (room.drawn[name]) fail(409, 'drawn');
  room.drawn[name] = { pinHash: hash(pin), fails: 0 };
  await save(room);
  res.json({ name, target: room.assignments[name] });
});

router.post('/:id/resultado', async (req, res) => {
  const room = await load(req);
  const { name, pin } = identify(room, req.body);
  const entry = room.drawn[name];
  if (!entry) fail(409, 'notDrawn');
  if (entry.fails >= config.maxPinAttempts) fail(429, 'locked');
  const ok = entry.pinHash === hash(pin);
  entry.fails = ok ? 0 : entry.fails + 1;
  await save(room);
  if (!ok) fail(403, 'wrongPin');
  res.json({ name, target: room.assignments[name] });
});

// Reinicio (bromas o errores): nuevo reparto y se borran sorteos y PIN.
// Se conservan sala, código, participantes y fecha de vencimiento.
router.post('/:id/reiniciar', async (req, res) => {
  const room = reset(await loadAsOwner(req));
  await save(room);
  res.json(view(room));
});

router.delete('/:id', async (req, res) => {
  const room = await loadAsOwner(req);
  await cacheStore.delete(key(room.id));
  res.status(204).end();
});
