// Estructura común: encabezado, menú, pie con crédito RIDS, barra móvil y elementos flotantes.
import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { SITE, SHOW_PROPUESTA } from '../config/site.js';
import { NAV } from '../data/content.js';
import { IconInstagram } from './Icons.jsx';
import { OtterPeek } from './Fauna.jsx';
import FloatContact from './FloatContact.jsx';
import Invita from './Invita.jsx';
import CookieBanner from './CookieBanner.jsx';
import Propuesta from './Propuesta.jsx';

export default function Layout() {
  const [menu, setMenu] = useState(false);
  const { pathname, hash } = useLocation();
  const { setCookieOpen } = useApp();
  const [scrolled, setScrolled] = useState(false);

  // Al cambiar de página: cerrar menú e ir al ancla (#seccion) o al inicio.
  useEffect(() => {
    setMenu(false);
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        setTimeout(() => el.scrollIntoView(), 30);
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isHome = pathname === '/';
  const solid = !isHome || scrolled || menu;

  return (
    <div className={isHome ? 'home' : ''}>
      <a
        href="#contenido"
        className="sr-only"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('contenido')?.focus();
        }}
      >
        Saltar al contenido
      </a>
      <header className={`header ${solid ? 'solid' : ''}`}>
        <div className="wrap header-in">
          <Link to="/" className="logo" aria-label="Parque Huillín Aventura, inicio">
            <img src="/img/logo-claro.png" alt="Parque Huillín Aventura" width="158" height="42" />
          </Link>
          <nav className="nav" aria-label="Principal">
            {NAV.map((n) =>
              n.to.includes('#') ? (
                <Link to={n.to} key={n.to}>
                  {n.label}
                </Link>
              ) : (
                <NavLink to={n.to} key={n.to}>
                  {n.label}
                </NavLink>
              )
            )}
          </nav>
          <div className="header-cta">
            <a className="ig-link" href={SITE.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram @huillinaventura (abre en otra pestaña)">
              <IconInstagram />
            </a>
            <Link className="btn btn-ghost" to="/giftcard">
              Regalar
            </Link>
            <Link className="btn btn-accent" to="/reservar">
              Reservar
            </Link>
          </div>
          <button className="burger" aria-expanded={menu} aria-controls="menu-movil" aria-label={menu ? 'Cerrar menú' : 'Abrir menú'} onClick={() => setMenu(!menu)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {menu ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
        <nav id="menu-movil" className={`mobile-menu ${menu ? 'open' : ''}`} aria-label="Menú móvil">
          {NAV.map((n) => (
            <Link to={n.to} key={n.to}>
              {n.label}
            </Link>
          ))}
          <Link to="/reservar">Reservar</Link>
          <a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer">
            Instagram {SITE.social.instagramHandle}
          </a>
        </nav>
      </header>

      <main id="contenido" tabIndex={-1}>
        <Outlet />
      </main>

      <div className="illu-band" aria-hidden="true">
        <img src="/img/ilus/banda-huillin.webp" alt="" loading="lazy" />
      </div>

      <footer className="footer">
        <div className="wrap footer-top">
          <div>
            <span className="brand">Parque Huillín Aventura</span>
            <span>{SITE.address}.</span>
            <span>Temporada alta (nov–feb): jueves a domingo, 11:00 a 19:00. Temporada baja (mar–oct): 10:00 a 18:00, en base a reserva.</span>
          </div>
          <nav aria-label="Pie">
            <Link to="/reservar">Reservar</Link>
            <Link to="/giftcard">Giftcards</Link>
            <Link to="/giftcard/consultar">Consultar saldo de giftcard</Link>
            <Link to="/empresas">Empresas y grupos</Link>
            <a href={SITE.lodging} target="_blank" rel="noopener noreferrer">
              Alojamiento Saltos del Maullín
            </a>
          </nav>
          <div>
            <a href={SITE.phoneHref}>{SITE.phone}</a>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <a href={SITE.social.instagram} target="_blank" rel="noopener noreferrer">
              Instagram {SITE.social.instagramHandle}
            </a>
            <a href={SITE.social.facebook} target="_blank" rel="noopener noreferrer">
              Facebook
            </a>
            <a href={SITE.social.youtube} target="_blank" rel="noopener noreferrer">
              YouTube
            </a>
          </div>
        </div>
        <div className="wrap footer-bottom">
          <span>© {new Date().getFullYear()} Huillín Aventura</span>
          <Link to="/privacidad">Política de privacidad</Link>
          <Link to="/derechos">Ejercer mis derechos</Link>
          <button type="button" onClick={() => setCookieOpen(true)}>
            Configurar cookies
          </button>
          <a className="rids-credit" href="https://rids.cl" target="_blank" rel="noopener noreferrer" aria-label="Sitio creado por RIDS, Soluciones Tecnológicas e Informáticas (abre rids.cl)">
            <span>Sitio creado por</span>
            <img src="/img/rids-logo.png" alt="RIDS" width="120" height="42" loading="lazy" decoding="async" />
          </a>
        </div>
      </footer>

      <nav className="mobile-bar" aria-label="Acciones rápidas">
        <a href={SITE.phoneHref}>Llamar</a>
        <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer">
          Cómo llegar
        </a>
        <Link className="cta" to="/reservar">
          Reservar
        </Link>
      </nav>

      <OtterPeek />
      <FloatContact />
      <Invita />
      <CookieBanner />
      {SHOW_PROPUESTA && <Propuesta />}
    </div>
  );
}
