import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import t from '../config/texts.json';
import s from '../styles/App.module.css';
import DrawForm from './DrawForm.jsx';
import OwnerPanel from './OwnerPanel.jsx';

export default function Room({ session, onExit }) {
  const [room, setRoom] = useState(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0); // al reiniciar, limpia resultados en pantalla

  const refresh = useCallback(() => api(`/${session.id}`, { session })
    .then((data) => { setRoom(data); setError(''); })
    .catch((e) => setError(e.message)), [session]);
  useEffect(() => { refresh(); }, [refresh]);

  return (<>
    {error && <p className={s.error} role="alert">{error}</p>}
    {room && (<>
      <DrawForm key={version} room={room} session={session} onChange={refresh} />
      {session.ownerToken && <OwnerPanel room={room} session={session} onExit={onExit}
        onChange={() => { setVersion((v) => v + 1); refresh(); }} />}
    </>)}
    <div>
      <button className={s.link} onClick={refresh}>{t.refresh}</button>
      <button className={s.link} onClick={onExit}>{t.exit}</button>
    </div>
  </>);
}
