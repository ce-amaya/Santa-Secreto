import { useState } from 'react';
import { api } from '../api.js';
import t from '../config/texts.json';
import s from '../styles/App.module.css';

export default function DrawForm({ room, session, onChange }) {
  const [name, setName] = useState('');
  const [pin, setPin] = useState('');
  const [target, setTarget] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const hasDrawn = room.players.find((p) => p.name === name)?.hasDrawn;

  const clear = () => { setPin(''); setTarget(''); setError(''); };

  async function send() {
    setBusy(true); setError('');
    try {
      const data = await api(`/${session.id}/${hasDrawn ? 'resultado' : 'sortear'}`, { method: 'POST', session, body: { name, pin } });
      setTarget(data.target); setPin('');
    } catch (e) { setError(e.message); }
    await onChange();
    setBusy(false);
  }

  return (<>
    <div className={s.gift}>🎁</div>
    <label>{t.select}
      <select value={name} onChange={(e) => { setName(e.target.value); clear(); }}>
        <option value="">{t.choose}</option>
        {room.players.map((p) => <option key={p.name} value={p.name}>{p.name}{p.hasDrawn ? ` (${t.done})` : ''}</option>)}
      </select>
    </label>
    {target ? (
      <div className={s.result}>{t.result}<strong>{target}</strong>
        <button className={s.link} onClick={() => { setName(''); clear(); }}>{t.hide}</button></div>
    ) : (<>
      <label>{t.pin}<input type="password" inputMode="numeric" maxLength="4" value={pin}
        onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} /></label>
      {!hasDrawn && <p className={s.note}>{t.once}</p>}
      {error && <p className={s.error} role="alert">{error}</p>}
      <button disabled={busy || !name || pin.length !== 4} onClick={send}>{hasDrawn ? t.see : t.draw}</button>
    </>)}
  </>);
}
