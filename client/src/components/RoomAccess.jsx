import { useState } from 'react';
import { api } from '../api.js';
import t from '../config/texts.json';
import s from '../styles/App.module.css';

export default function RoomAccess({ onEnter }) {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    const f = Object.fromEntries(new FormData(event.target));
    try {
      if (creating) {
        const room = await api('', { method: 'POST', body: { owner: f.owner, participants: f.others.split('\n').filter((n) => n.trim()) } });
        onEnter({ id: room.id, code: room.code, ownerToken: room.ownerToken });
      } else {
        const session = { id: f.id.trim(), code: f.code.trim().toUpperCase() };
        await api(`/${encodeURIComponent(session.id)}`, { session });
        onEnter(session);
      }
    } catch (e) { setError(e.message); }
  }

  return (
    <form onSubmit={submit} key={String(creating)}>
      {creating ? (<>
        <label>{t.owner}<input name="owner" required maxLength="30" /></label>
        <label>{t.others}<textarea name="others" rows="5" required /></label>
      </>) : (<>
        <label>{t.id}<input name="id" required inputMode="numeric" /></label>
        <label>{t.code}<input name="code" required /></label>
      </>)}
      {error && <p className={s.error} role="alert">{error}</p>}
      <button>{creating ? t.createBtn : t.enter}</button>
      <div><button type="button" className={s.link} onClick={() => { setCreating(!creating); setError(''); }}>
        {creating ? t.back : t.create}</button></div>
    </form>
  );
}
