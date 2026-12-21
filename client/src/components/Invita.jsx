// Globo "¡Ven a conocernos!" con el huillín dando vueltas. Aparece a los 15 s, dura 24 s y vuelve cada 75 s.
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import OtterSwim from './OtterSwim.jsx';
import { abrirAsistente } from './Asistente.jsx';

const KEY = 'huillin-invita';

export default function Invita() {
  const { pathname } = useLocation();
  const [visible, setVisible] = useState(false);
  const [closed, setClosed] = useState(() => {
    try {
      return sessionStorage.getItem(KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    if (closed || pathname.startsWith('/reservar') || pathname.startsWith('/admin')) {
      setVisible(false);
      return;
    }
    let showT;
    let hideT;
    const cycle = (wait) => {
      showT = setTimeout(() => {
        setVisible(true);
        hideT = setTimeout(() => {
          setVisible(false);
          cycle(75000);
        }, 24000);
      }, wait);
    };
    cycle(15000);
    return () => {
      clearTimeout(showT);
      clearTimeout(hideT);
    };
  }, [closed, pathname]);

  const close = () => {
    setVisible(false);
    setClosed(true);
    try {
      sessionStorage.setItem(KEY, '1');
    } catch {
      /* */
    }
  };

  if (closed) return null;
  const tab = visible ? 0 : -1;
  return (
    <div className={`invita ${visible ? 'on' : ''}`} aria-hidden={!visible}>
      <div className="invita-bubble" role="status">
        {visible && (
          <div className="invita-orbit">
            <OtterSwim mode="orbita" scale={0.55} />
          </div>
        )}
        <button type="button" className="invita-x" aria-label="Cerrar mensaje del huillín" onClick={close} tabIndex={tab}>
          ×
        </button>
        <strong>¡Ven a conocernos!</strong>
        <span>Un día de río, bosque y aventura te espera.</span>
        <div className="invita-acts">
          <Link className="btn btn-accent invita-btn" to="/reservar" onClick={() => setVisible(false)} tabIndex={tab}>
            Reserva tu día →
          </Link>
          <button type="button" className="invita-help" onClick={() => { setVisible(false); abrirAsistente(); }} tabIndex={tab}>
            Ayúdame a elegir
          </button>
        </div>
      </div>
    </div>
  );
}
