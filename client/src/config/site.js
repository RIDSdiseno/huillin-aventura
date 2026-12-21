// Datos del negocio. Editar aquí cambia todo el sitio.
// OJO: hay dos números. "phone" se usa en Llamar, pie y Google (JSON-LD en index.html);
// "whatsapp" en los botones de WhatsApp. Confirmar con el parque si ambos son correctos.
export const SITE = {
  phone: '+56 9 5305 2280',
  phoneHref: 'tel:+56953052280',
  whatsapp: 'https://wa.me/56990772835',
  whatsappDisplay: '+56 9 9077 2835',
  whatsappMsg: 'Hola, quiero información sobre Parque Huillín Aventura.',
  email: 'reserva@huillinaventura.cl',
  address: 'Reserva Saltos del Maullín, Las Quemas, El Tepual, Región de Los Lagos',
  distances: ['21 km de Puerto Varas', '24 km de Puerto Montt', '5 min del aeropuerto El Tepual'],
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Huillin+Aventura',
  mapsEmbed:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2993.1840675915687!2d-73.17623847568093!3d-41.39180881547649!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x961819505afd4ae3%3A0x1f348b4c538ee3f0!2sHuillin%20Aventura!5e0!3m2!1ses-419!2scl!4v1692195391558!5m2!1ses-419!2scl',
  lodging: 'https://saltosdelmaullin.cl',
  recommendationsPdf: 'https://huillinaventura.cl/wp-content/uploads/2023/08/Recomendaciones_Huillin_aventura_2023.pdf',
  social: {
    instagram: 'https://www.instagram.com/huillinaventura/',
    instagramHandle: '@huillinaventura',
    facebook: 'https://web.facebook.com/huillinaventura/',
    youtube: 'https://www.youtube.com/@huillinaventura2210'
  }
};

export const waLink = (msg = SITE.whatsappMsg) => `${SITE.whatsapp}?text=${encodeURIComponent(msg)}`;

// Versión de la política de privacidad que se registra con cada consentimiento.
export const PRIVACY_VERSION = '2026-11';

// VITE_PROPUESTA=0 oculta el botón "Propuesta" (presentación de venta de RiDs).
export const SHOW_PROPUESTA = import.meta.env.VITE_PROPUESTA !== '0';
