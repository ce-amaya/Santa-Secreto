import { randomInt } from 'node:crypto';

// Algoritmo de Sattolo: mezcla los nombres en UN solo ciclo.
// Así nadie se saca a sí mismo (asignado !== participante), todos dan y reciben
// exactamente un regalo y el último en sortear nunca queda bloqueado.
// Por eso el reparto completo se calcula antes y cada persona solo lo "revela".
export function assign(players) {
  const targets = [...players];
  for (let i = targets.length - 1; i > 0; i--) {
    const j = randomInt(i); // siempre j < i: esa es la clave
    [targets[i], targets[j]] = [targets[j], targets[i]];
  }
  return Object.fromEntries(players.map((name, i) => [name, targets[i]]));
}
