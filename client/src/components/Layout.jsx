import texts from '../config/texts.json';
import s from '../styles/App.module.css';

const flakes = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 41) % 100}%`, top: `${(i * 67) % 100}%`, fontSize: 10 + (i % 4) * 4 }));

export default function Layout({ children }) {
  return (
    <main className={s.page}>
      <div className={s.snow} aria-hidden="true">
        {flakes.map((style, i) => <span key={i} style={style}>{i % 6 ? '❄' : '✦'}</span>)}
      </div>
      <section className={s.card}>
        <h1>🎅 {texts.title} 🎁</h1>
        <h2>{texts.subtitle}</h2>
        {children}
      </section>
    </main>
  );
}
