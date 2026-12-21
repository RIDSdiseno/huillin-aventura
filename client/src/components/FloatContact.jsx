// Botones flotantes: asistente, sonido del bosque, Instagram y WhatsApp.
import Asistente from './Asistente.jsx';
import SoundToggle from './SoundToggle.jsx';
import { SITE, waLink } from '../config/site.js';
import { IconInstagram } from './Icons.jsx';

export default function FloatContact() {
  return (
    <div className="float-contact">
      <Asistente />
      <SoundToggle />
      <a className="fc fc-ig" href={SITE.social.instagram} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${SITE.social.instagramHandle} (abre en otra pestaña)`}>
        <IconInstagram size={26} />
      </a>
      <a className="fc fc-wa" href={waLink()} target="_blank" rel="noopener noreferrer" aria-label={`Escríbenos por WhatsApp al ${SITE.whatsappDisplay} (abre en otra pestaña)`}>
        <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
          <path
            fill="currentColor"
            d="M16 3C8.8 3 3 8.7 3 15.8c0 2.5.7 4.9 2 7L3 29l6.4-2c2 1.1 4.3 1.7 6.6 1.7 7.2 0 13-5.7 13-12.8S23.2 3 16 3zm0 23.4c-2.1 0-4.1-.6-5.9-1.6l-.4-.3-3.8 1.2 1.2-3.7-.3-.4c-1.2-1.8-1.8-3.8-1.8-5.9C5 9.9 9.9 5.2 16 5.2s11 4.7 11 10.6-4.9 10.6-11 10.6zm6-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7.1a9 9 0 0 1-4.5-3.9c-.3-.6.3-.5 1-1.8.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.7s1.2 3.2 1.4 3.4c.2.2 2.4 3.6 5.8 5 2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4z"
          />
        </svg>
        <span>WhatsApp</span>
      </a>
    </div>
  );
}

