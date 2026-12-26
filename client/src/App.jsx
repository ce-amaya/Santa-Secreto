import { useState } from 'react';
import Layout from './components/Layout.jsx';
import RoomAccess from './components/RoomAccess.jsx';
import Room from './components/Room.jsx';

const read = () => { try { return JSON.parse(localStorage.getItem('santa')); } catch { return null; } };

export default function App() {
  const [session, setSession] = useState(read);
  const enter = (next) => {
    // El token del owner se recuerda por sala para que no lo pierda al salir.
    if (next?.ownerToken) localStorage.setItem(`owner:${next.id}`, next.ownerToken);
    else if (next) next.ownerToken = localStorage.getItem(`owner:${next.id}`) ?? undefined;
    localStorage.setItem('santa', JSON.stringify(next));
    setSession(next);
  };
  return (
    <Layout>
      {session ? <Room session={session} onExit={() => enter(null)} /> : <RoomAccess onEnter={enter} />}
    </Layout>
  );
}
