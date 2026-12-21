// Portada.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SEASONS, GIFT_PACKS } from '@shared/catalog.js';
import { SITE, waLink } from '../config/site.js';
import {
  HERO_SLIDES, MARQUEE, ACTIVITIES, INCLUDES, NOSOTROS, WELLNESS_TEMAS, WELLNESS_INCLUYE, WELLNESS_WA_MSG, PROGRAMAS, FAQ
} from '../data/content.js';
import { clp, hoyISO } from '../lib/format.js';
import { Reveal, ReadMore } from '../components/ui.jsx';
import { River, Birds, Butterflies } from '../components/Fauna.jsx';
import Gallery from '../components/Gallery.jsx';
import GiftCardPreview from '../components/GiftCardPreview.jsx';
import { MapBox, InstagramGrid } from '../components/MapAndInstagram.jsx';
import { ArrowLeft, ArrowRight, IconWhatsapp } from '../components/Icons.jsx';

export default function Home() {
  const navigate = useNavigate();
  const [date, setDate] = useState('');
  const [adults, setAdults] = useState(2);
  const [kids, setKids] = useState(0);
  const [slide, setSlide] = useState(0);
  const rail = useRef(null);

  // Rotación de la portada cada 7 s (sin animación si el usuario pidió movimiento reducido).
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = setTimeout(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 7000);
    return () => clearTimeout(t);
  }, [slide]);

  const buscar = (e) => {
    e.preventDefault();
    const q = new URLSearchParams({ ...(date ? { date } : {}), adults, kids });
    navigate(`/reservar?${q}`);
  };
  const scrollRail = (dir) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: 'smooth' });

  return (
    <>
      <section className="hero" aria-label="Parque Huillín Aventura">
        {HERO_SLIDES.map((s, i) => (
          <div className={`hero-slide ${i === slide ? 'on' : ''}`} aria-hidden={i !== slide} key={s.img}>
            <img src={s.img} alt={s.alt} fetchpriority={i === 0 ? 'high' : 'auto'} />
          </div>
        ))}
        <div className="wrap hero-in">
          <div className="hero-head">
            <h1 className="h1 hero-name">
              Parque Huillín <em>Aventura</em>
            </h1>
            <p className="hero-tag">Naturaleza que inspira. Aventura que transforma.</p>
            <p className="hero-pilares">Turismo rural sustentable · Deporte · Educación ambiental · Bienestar</p>
            <p className="live">
              <i aria-hidden="true" /> En el Santuario de la Naturaleza Río Maullín · Región de Los Lagos · Puerto Varas, Chile
            </p>
          </div>
          <form className="finder" onSubmit={buscar} aria-label="Buscar disponibilidad">
            <label>
              <span>Fecha</span>
              <input type="date" min={hoyISO()} value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label>
              <span>Adultos</span>
              <select value={adults} onChange={(e) => setAdults(Number(e.target.value))}>
                {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label>
              <span>Niños desde 3</span>
              <select value={kids} onChange={(e) => setKids(Number(e.target.value))}>
                {Array.from({ length: 21 }, (_, i) => i).map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <button className="btn btn-accent" type="submit">
              Ver disponibilidad <span className="arrow" aria-hidden="true">→</span>
            </button>
          </form>
          <div className="hero-meta">
            <div className="slide-tabs" role="group" aria-label="Escenas del parque">
              {HERO_SLIDES.map((s, i) => (
                <button type="button" aria-pressed={i === slide} onClick={() => setSlide(i)} key={s.tab}>
                  {s.tab}
                </button>
              ))}
            </div>
            <span className="muted" style={{ fontSize: 14 }}>
              Desde {clp(SEASONS.baja.price)} por persona · menores de 3 años gratis
            </span>
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((w, i) => (
            <span key={i}>{w}</span>
          ))}
        </div>
      </div>
      <River />

      <section className="wrap" style={{ paddingTop: 'clamp(64px, 9vw, 110px)' }}>
        <Reveal className="stats">
          <div className="stat">
            <strong>70<small>ha</small></strong>
            <span>de isla y bosque nativo en la reserva Saltos del Maullín</span>
          </div>
          <div className="stat">
            <strong>1,8<small>km</small></strong>
            <span>de sendero junto al río, con miradores y puente colgante</span>
          </div>
          <div className="stat">
            <strong>5<small>min</small></strong>
            <span>del aeropuerto El Tepual · 24 km de Puerto Montt</span>
          </div>
          <div className="stat">
            <strong>{'<500'}</strong>
            <span>huillines quedan en Chile. Protegerlos es parte de nuestra misión</span>
          </div>
        </Reveal>
      </section>

      <section id="incluye" className="section" style={{ paddingBottom: 40 }}>
        <div className="wrap">
          <Reveal className="head-row">
            <div style={{ maxWidth: 720 }}>
              <p className="eyebrow">Actividades</p>
              <h2 className="h2">
                Agua, bosque y adrenalina en <em>un solo lugar.</em>
              </h2>
            </div>
            <div className="rail-nav">
              <button className="round" type="button" aria-label="Ver anteriores" onClick={() => scrollRail(-1)}>
                <ArrowLeft />
              </button>
              <button className="round" type="button" aria-label="Ver siguientes" onClick={() => scrollRail(1)}>
                <ArrowRight />
              </button>
            </div>
          </Reveal>
          <div className="rail" ref={rail}>
            {ACTIVITIES.map((a) => (
              <Link to="/reservar" className="xp" key={a.title}>
                <img src={a.img} alt="" loading="lazy" />
                <span className="chip-glass">
                  {a.chip[0]}
                  {a.chip[1] != null && (
                    <>
                      {' '}
                      <b>{clp(a.chip[1])}</b>
                    </>
                  )}
                </span>
                <div className="xp-in">
                  <strong>{a.title}</strong>
                  <p>{a.text}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section" style={{ paddingTop: 80 }}>
        <Reveal className="head-row">
          <div>
            <p className="eyebrow">Elige tu aventura</p>
            <h2 className="h2">¿Cómo quieres vivir el parque?</h2>
          </div>
        </Reveal>
        <div className="bento">
          <Link className="door" to="/reservar">
            <img src="/img/kayak-grupo.webp" alt="" loading="lazy" />
            <span className="go" aria-hidden="true">→</span>
            <div>
              <small>Familias y amigos</small>
              <strong>Ven por el día y quédate hasta el atardecer</strong>
              <span>Reserva tu entrada en 2 minutos</span>
            </div>
          </Link>
          <Link className="door" to="/empresas">
            <img src="/img/grupo.webp" alt="" loading="lazy" />
            <span className="go" aria-hidden="true">→</span>
            <div>
              <small>Empresas · SENCE</small>
              <strong>Bienestar para tu equipo</strong>
            </div>
          </Link>
          <Link className="door" to="/giftcard">
            <img src="/img/tinaja.webp" alt="" loading="lazy" />
            <span className="go" aria-hidden="true">→</span>
            <div>
              <small>Giftcards</small>
              <strong>Regala un día de río</strong>
            </div>
          </Link>
        </div>
      </section>

      <section className="dark has-fauna">
        <Birds />
        <div className="wrap section">
          <Reveal className="head-row">
            <div style={{ maxWidth: 640 }}>
              <p className="eyebrow">Tu entrada incluye</p>
              <h2 className="h2">Todo el parque, para todas las edades.</h2>
            </div>
            <p className="lead" style={{ maxWidth: 420 }}>
              Los cupos diarios son limitados. Reserva con anticipación y llega temprano para aprovechar el día completo.
            </p>
          </Reveal>
          <div className="grid-cards grid-3">
            {INCLUDES.map((c) => (
              <Reveal as="article" className="card" key={c.title}>
                <img src={c.img} alt="" loading="lazy" />
                <div className="card-body">
                  <span className="ico">
                    <img src={c.icon} alt="" />
                  </span>
                  <h3 className="h3">{c.title}</h3>
                  <p>{c.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal className="motto" style={{ paddingTop: 90 }}>
            <img src="/img/ilus/chilco.webp" alt="" width="96" loading="lazy" />
            <p>
              El mundo es para los que hacen de cualquier momento <em>la mejor aventura.</em>
            </p>
            <img src="/img/ilus/flor-hojas.webp" alt="" width="130" loading="lazy" />
          </Reveal>
        </div>
      </section>

      <section id="nosotros" className="wrap section has-fauna">
        <Butterflies />
        <div className="split nos" style={{ alignItems: 'flex-start' }}>
          <Reveal className="nos-side">
            <p className="eyebrow" style={{ margin: 0 }}>
              Nosotros
            </p>
            <h2 className="h2">
              Conectamos personas con <em>la naturaleza.</em>
            </h2>
            <div className="nos-foto">
              <img src="/img/staff.webp" alt="Equipo de Huillín Aventura guiando a un grupo" loading="lazy" />
              <div className="nos-badge">
                <img src="/img/huillin.webp" alt="Ilustración de un huillín" width="80" />
                <span>Quedan menos de 500 huillines en Chile. Protegerlos es parte de nuestra misión.</span>
              </div>
            </div>
          </Reveal>
          <Reveal className="nos-list">
            {NOSOTROS.map((n) => (
              <ReadMore {...n} key={n.t} />
            ))}
          </Reveal>
        </div>
      </section>

      <section id="experiencias" className="wrap">
        <Reveal className="panel night on-dark">
          <div className="txt">
            <span className="pill">Experiencias Wellness</span>
            <h2 className="h2" style={{ fontSize: 'clamp(28px, 3.6vw, 48px)' }}>
              Eventos corporativos y <em>Team Building.</em>
            </h2>
            <div className="xp-temas">
              {WELLNESS_TEMAS.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <p style={{ margin: 0, color: 'var(--on-dark-muted)' }}>
              Diseñamos jornadas corporativas que fortalecen la colaboración, la comunicación y el bienestar de los equipos de trabajo. Nuestros programas se desarrollan en un entorno natural privilegiado, combinando recreación, aprendizaje y conexión humana.
            </p>
            <h3 className="h3" style={{ margin: '6px 0 0' }}>
              Qué incluye
            </h3>
            <ul className="checks checks-2">
              {WELLNESS_INCLUYE.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <a className="btn btn-wa btn-lg" href={waLink(WELLNESS_WA_MSG)} target="_blank" rel="noopener noreferrer">
                <IconWhatsapp />
                Cotizar por WhatsApp
              </a>
              <Link className="btn btn-ghost btn-lg" to="/empresas">
                Programas para empresas
              </Link>
            </div>
          </div>
          <div className="pic">
            <img src="/img/grupo.webp" alt="Grupo compartiendo una jornada al aire libre en el parque" loading="lazy" />
          </div>
        </Reveal>
      </section>

      <section className="wrap section split">
        <Reveal style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <p className="eyebrow" style={{ margin: 0 }}>
            Giftcards
          </p>
          <h2 className="h2">
            El regalo que se recuerda: <em>un día en el río.</em>
          </h2>
          <p className="lead">Elige una experiencia o un monto, escribe tu mensaje y envíala en la fecha que quieras. Se usa como saldo al reservar.</p>
          <div className="pack-list">
            {GIFT_PACKS.map((g) => (
              <div className="pack-row" key={g.id}>
                <div>
                  <strong>{g.name}</strong>
                  <div className="muted" style={{ fontSize: 14 }}>
                    {g.includes.join(' + ')}
                  </div>
                </div>
                <span className="amt">
                  {g.perPerson ? (
                    <>
                      {clp(g.perPerson)}
                      <small> p/p</small>
                    </>
                  ) : (
                    clp(g.amount)
                  )}
                </span>
              </div>
            ))}
          </div>
          <Link className="btn btn-dark btn-lg" style={{ alignSelf: 'flex-start' }} to="/giftcard">
            Crear giftcard <span className="arrow" aria-hidden="true">→</span>
          </Link>
        </Reveal>
        <Reveal style={{ position: 'relative', display: 'flex', justifyContent: 'center', padding: '50px 0' }}>
          <img className="deco" src="/img/ilus/flor-arrayan.webp" alt="" style={{ right: 0, top: -10, width: 130 }} loading="lazy" />
          <div className="tilt" style={{ width: '100%', maxWidth: 520 }}>
            <GiftCardPreview packName="Pack Familiar" amount={clp(60000)} to="Sofía" from="Camila" message="Un día de río y bosque para celebrar tus 40." code="GC-7KQ2MW9PXA" design="rio" />
          </div>
        </Reveal>
      </section>

      <section className="wrap section">
        <Reveal className="split" style={{ marginBottom: 48 }}>
          <div>
            <p className="eyebrow">Vive la experiencia</p>
            <h2 className="h2" style={{ marginBottom: 18 }}>
              Programas con fecha y reserva
            </h2>
            <p className="lead">Campamentos, salidas pedagógicas y celebraciones. Escríbenos y armamos la tuya.</p>
          </div>
          <img
            src="/img/ilus/escena-huillin.webp"
            alt="Ilustración: un huillín entre chilcos y flores del parque"
            style={{ maxWidth: 400, borderRadius: 28, flex: '0 1 400px', border: '1px solid var(--line)' }}
            loading="lazy"
          />
        </Reveal>
        <div className="grid-cards grid-3">
          {PROGRAMAS.map((p) => (
            <Reveal as="article" className="card" key={p.id}>
              <img src={p.img} alt="" loading="lazy" style={{ height: 260 }} />
              <div className="card-body" style={{ paddingTop: 22, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <h3 className="h3">{p.title}</h3>
                <p>{p.text}</p>
                <Link to={`/empresas?tipo=${p.id}#cotizar`} style={{ fontWeight: 700, color: 'var(--accent)', textDecoration: 'none' }}>
                  Consultar fechas →
                </Link>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section id="galeria" className="wrap section">
        <Reveal className="head-row">
          <div style={{ maxWidth: 640 }}>
            <p className="eyebrow">Galería</p>
            <h2 className="h2">
              Así se vive un día en <em>el parque.</em>
            </h2>
          </div>
          <p className="lead" style={{ maxWidth: 420 }}>
            Fotos reales de familias, colegios y grupos en el río, la laguna y el bosque. Toca una para verla en grande.
          </p>
        </Reveal>
        <Gallery />
      </section>

      <section className="dark">
        <div className="wrap section">
          <div className="head-row" style={{ marginBottom: 32 }}>
            <div>
              <p className="eyebrow">En vivo desde el parque</p>
              <h2 className="h2">{SITE.social.instagramHandle}</h2>
            </div>
            <a className="btn btn-ghost" href={SITE.social.instagram} target="_blank" rel="noopener noreferrer">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" />
              </svg>
              Seguir en Instagram
            </a>
          </div>
          <InstagramGrid />
        </div>
      </section>

      <section id="llegar" className="wrap section">
        <div className="split" style={{ alignItems: 'stretch', gap: 18 }}>
          <div className="box" style={{ display: 'flex', flexDirection: 'column', gap: 18, borderRadius: 30, padding: 'clamp(28px, 4vw, 44px)' }}>
            <p className="eyebrow" style={{ margin: 0 }}>
              Cómo llegar
            </p>
            <h2 className="h2" style={{ fontSize: 'clamp(28px, 3.4vw, 42px)' }}>
              A minutos de Puerto Varas y Puerto Montt
            </h2>
            <p className="muted" style={{ margin: 0 }}>
              {SITE.address}. Una isla de 70 hectáreas a orillas del río Maullín.
            </p>
            <div className="chips">
              {SITE.distances.map((d) => (
                <span className="chip" key={d}>
                  {d}
                </span>
              ))}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 'auto' }}>
              <a className="btn btn-dark" href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer">
                Abrir en Google Maps
              </a>
              <a className="btn btn-ghost" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
                WhatsApp {SITE.whatsappDisplay}
              </a>
            </div>
            <a href={SITE.recommendationsPdf} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600, fontSize: 14 }}>
              Recomendaciones para tu visita (PDF)
            </a>
          </div>
          <MapBox />
        </div>
        <div style={{ marginTop: 100, display: 'flex', flexWrap: 'wrap', gap: 40 }}>
          <div style={{ flex: '1 1 300px' }}>
            <p className="eyebrow">Preguntas frecuentes</p>
            <h2 className="h2" style={{ fontSize: 'clamp(28px, 3.4vw, 42px)' }}>
              Antes de venir
            </h2>
          </div>
          <div style={{ flex: '2 1 520px', minWidth: 0 }}>
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-final">
        <img src="/img/sup.webp" alt="" loading="lazy" />
        <div className="wrap section" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <p className="eyebrow" style={{ margin: 0 }}>
            Tu próxima aventura
          </p>
          <h2 className="h1" style={{ fontSize: 'clamp(36px, 6vw, 84px)', maxWidth: 980 }}>
            El río te está <em>esperando.</em>
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            <Link className="btn btn-accent btn-lg" to="/reservar">
              Reservar mi día <span className="arrow" aria-hidden="true">→</span>
            </Link>
            <Link className="btn btn-ghost btn-lg" to="/giftcard">
              Regalar una giftcard
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
