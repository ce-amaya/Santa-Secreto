import { useState } from 'react';
import { api } from '../api.js';
import t from '../config/texts.json';
import s from '../styles/App.module.css';

export default function OwnerPanel({ room, session, onChange, onExit }) {
  const [name, setName] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  async function run(path, method, body, after = onChange) {
    try {
      await api(`/${session.id}${path}`, { method, body, session });
      setError(''); setName(''); setConfirm(''); after();
    } catch (e) { setError(e.message); }
  }
  // Doble pulsación para evitar borrados accidentales.
  const twice = (action, fn) => () => (confirm === action ? fn() : setConfirm(action));

  return (
    <div className={s.panel}>
      <h2>{t.panel}</h2>
      <p>{t.share}<br />{t.id}: <b>{room.id}</b><br />{t.code}: <b>{room.code}</b></p>
      <ul className={s.list}>{room.players.map((p) => <li key={p.name}>{p.hasDrawn ? '✅' : '⏳'} {p.name}</li>)}</ul>
      <label>{t.newName}<input value={name} maxLength="30" onChange={(e) => setName(e.target.value)} /></label>
      <button disabled={!name.trim()} onClick={() => run('/participantes', 'POST', { name })}>{t.add}</button>
      {error && <p className={s.error} role="alert">{error}</p>}
      <div><button className={s.link} onClick={twice('reset', () => run('/reiniciar', 'POST'))}>
        {confirm === 'reset' ? t.confirmReset : t.reset}</button></div>
      <div><button className={s.link} onClick={twice('close', () => run('', 'DELETE', undefined, onExit))}>
        {confirm === 'close' ? t.confirmClose : t.close}</button></div>
    </div>
  );
}
