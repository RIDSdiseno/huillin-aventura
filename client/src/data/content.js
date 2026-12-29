// Contenido editable del sitio (textos, fotos y listas). Precios y reglas: /shared/catalog.js

// Menú principal
export const NAV = [
  { to: '/#incluye', label: 'El parque' },
  { to: '/#nosotros', label: 'Nosotros' },
  { to: '/#experiencias', label: 'Experiencias' },
  { to: '/#galeria', label: 'Galería' },
  { to: '/empresas', label: 'Empresas' },
  { to: '/giftcard', label: 'Giftcards' },
  { to: '/#llegar', label: 'Cómo llegar' }
];

// Portada: fotos que rotan
export const HERO_SLIDES = [
  { img: '/img/hero-puente.webp', tab: 'Puente colgante', alt: 'Puente colgante del sendero del Huillín entre el bosque' },
  { img: '/img/galeria/laguna-kayak-sup.webp', tab: 'Laguna', alt: 'Kayak y stand up paddle en la laguna del parque' },
  { img: '/img/tinaja.webp', tab: 'Tinaja', alt: 'Tinaja caliente a orillas del río Maullín' },
  { img: '/img/parque-jardin.webp', tab: 'Jardines', alt: 'Jardín del parque con rododendros en flor' }
];

// Cinta animada bajo la portada
export const MARQUEE = ['Trekking', 'Kayak', 'Stand up paddle', 'Tinaja caliente', 'Cabalgata', 'Tirolesa', 'Boulder', 'Picnic', 'Río Maullín'];

// Riel de actividades (chip: texto de la etiqueta; sin precios, van dentro de los packs)
export const ACTIVITIES = [
  { img: '/img/kayak-laguna.webp', title: 'Kayak en la laguna', text: 'Rema entre bosque nativo en aguas tranquilas.', chip: 'Incluido en packs' },
  { img: '/img/sup.webp', title: 'Stand up paddle', text: 'Equilibrio y risas para todas las edades.', chip: 'Incluido en packs' },
  { img: '/img/hero-puente.webp', title: 'Sendero del Huillín', text: '1,8 km junto al río, miradores y puente colgante.', chip: 'Incluido en la entrada' },
  { img: '/img/tinaja.webp', title: 'Tinaja caliente', text: 'Agua caliente a leña, frente al río. Hasta 6 personas.', chip: 'Incluida en packs Wellness' },
  { img: '/img/cabalgata.webp', title: 'Paseo a caballo', text: 'Paseo guiado para niñas y niños.', chip: 'Incluido en la entrada' },
  { img: '/img/boulder.webp', title: 'Boulder y tirolesa', text: 'Zona de juegos con slackline y muro de escalada.', chip: 'Incluido en la entrada' },
  { img: '/img/rio.webp', title: 'Chapuzón en el río', text: 'Zona de baño segura a orillas del Maullín.', chip: 'Incluido en la entrada' }
];

// "Tu entrada incluye"
export const INCLUDES = [
  { title: 'Sendero del Huillín', text: 'Trekking de 1,8 km orillando el río Maullín, con miradores y un puente colgante.', img: '/img/hero-puente.webp', icon: '/img/ilus/ico-trekking.webp' },
  { title: 'Zona de juegos', text: 'Tirolesa, muro de boulder, slackline y más, para todas las edades.', img: '/img/boulder.webp', icon: '/img/ilus/ico-tirolesa.webp' },
  { title: 'Paseo a caballo', text: 'Paseo guiado a caballo para niñas y niños.', img: '/img/caballo.webp', icon: '/img/ilus/ico-caballo.webp' },
  { title: 'Zona de baño', text: 'Un lugar seguro para el chapuzón en el río.', img: '/img/rio.webp', icon: '/img/ilus/ico-bano.webp' },
  { title: 'Picnic', text: 'Zonas habilitadas con mesones bajo los árboles (sin fuego).', img: '/img/picnic.webp', icon: '/img/ilus/ico-picnic.webp' },
  { title: 'Cafetería', text: 'Productos locales dulces y salados.', img: '/img/cafeteria-interior.webp', icon: '/img/ilus/ico-cafeteria.webp' }
];

// Nosotros (lead visible + párrafos tras "Leer más")
export const NOSOTROS = [
  {
    t: 'Nuestro propósito',
    lead: 'Conectar personas con la naturaleza para transformar su manera de vivir, aprender y relacionarse con el entorno.',
    more: [
      'Creemos que la naturaleza es un espacio único de encuentro, bienestar y aprendizaje. Existimos para generar experiencias que acerquen a las personas al patrimonio natural, promoviendo una vida activa, consciente y respetuosa con el medio ambiente.',
      'A través del turismo sustentable, el deporte, la educación ambiental y la aventura, buscamos despertar el interés por conservar nuestros ecosistemas y construir una relación más equilibrada entre las personas y la naturaleza.'
    ]
  },
  {
    t: 'Nuestra misión',
    lead: 'Desarrollar experiencias de turismo rural sustentable que integren naturaleza, deporte, recreación, educación ambiental y bienestar, poniendo en valor el patrimonio natural y cultural de nuestro territorio.',
    more: [
      'En Parque Huillín Aventura trabajamos para ofrecer actividades inclusivas y significativas para familias, comunidades, instituciones educativas, empresas y visitantes, fomentando el aprendizaje al aire libre, los hábitos de vida activa y el respeto por la biodiversidad.',
      'Nos comprometemos con el cuidado del entorno, la economía local y el desarrollo de un turismo responsable que contribuya a la conservación de los ecosistemas y al desarrollo sostenible de nuestra región.'
    ]
  },
  {
    t: 'Nuestra visión',
    lead: 'Ser un referente nacional e internacional en turismo rural sustentable en la Patagonia chilena, reconocido por ofrecer experiencias wellness que conecten a las personas con la naturaleza a través del deporte, la aventura, la educación ambiental y el bienestar.',
    more: []
  },
  {
    t: 'Nuestra historia',
    sub: 'Un sueño que comenzó con los niños y creció junto a la naturaleza.',
    lead: 'Todo comienza el 2018, cuando Constanza Zuccone, psicopedagoga y emprendedora, decidió dar vida a una idea: crear espacios donde los niños pudieran encontrar instancias para hacer deporte jugando y conectarse con la naturaleza.',
    more: [
      'Así nació Maullín Kids, un proyecto impulsado gracias al fondo Capital Abeja de Sercotec, enfocado inicialmente en salidas pedagógicas y campamentos de verano, combinando recreación, aprendizaje y experiencias al aire libre.',
      'En 2020 abrimos nuestras puertas al público, dando un nuevo paso en el desarrollo del emprendimiento y ampliando las oportunidades para recibir a familias y visitantes.',
      'Con el tiempo, el proyecto fue creciendo y transformándose. Las ganas de hacer algo más, junto con la riqueza natural de nuestro entorno, dieron origen a Parque Huillín Aventura, una propuesta que amplió su mirada hacia el turismo rural sustentable, el deporte, la aventura, la educación ambiental y el bienestar.',
      'Durante este camino hemos contado con el apoyo de distintas iniciativas de desarrollo, como los fondos Crece y Digitaliza tu Pyme de Sercotec, programas de Reactivación del Turismo y Mujeres y Bosques de CONAF, que han contribuido al fortalecimiento y crecimiento del proyecto.',
      'Seguimos soñando y creciendo, con la mirada puesta en el turismo de naturaleza, el desarrollo de programas wellness y la proyección de nuestro territorio hacia visitantes de Chile y el mundo.'
    ]
  }
];

// Experiencias Wellness (portada)
export const WELLNESS_TEMAS = ['Bienestar laboral', 'Team Building', 'Salud mental', 'Conexión con la naturaleza', 'Jornadas fuera de oficina'];
export const WELLNESS_INCLUYE = [
  'Uso exclusivo de instalaciones',
  'Alimentación y coffee break',
  'Actividades guiadas con guías y monitores',
  'Dinámicas de Team Building',
  'Senderismo',
  'Kayak y stand up paddle',
  'Fogón y espacios de encuentro',
  'Programas media jornada o jornada completa'
];
export const WELLNESS_WA_MSG = 'Hola, quiero cotizar una jornada corporativa / team building en Parque Huillín Aventura.';

// Programas con fecha (portada)
export const PROGRAMAS = [
  { id: 'campamento', title: 'Campamentos de invierno y verano', img: '/img/kayak-grupo.webp', text: 'Programa semanal para niños y jóvenes: kayak, stand up paddle, slackline, pesca con mosca, cabalgata y talleres de invernadero, reciclaje, yoga, nudos, primeros auxilios y tai chi.' },
  { id: 'colegio', title: 'Salidas pedagógicas', img: '/img/mapa-ninos.webp', text: 'Alumnos y docentes exploran con sus sentidos la flora y fauna del sendero del Huillín, con prácticas en terreno.' },
  { id: 'evento', title: 'Arriendo y celebraciones', img: '/img/matrimonio.webp', text: 'Eventos corporativos, cumpleaños, matrimonios o días de campo usando las instalaciones del parque.' }
];

// Galería (carrusel, grilla y lightbox). Cada archivo necesita su miniatura (640 px) con el
// mismo nombre en /img/galeria/mini/. En los videos, `src` es la portada.
export const GALERIA = [
  { src: '/img/galeria/laguna-kayak-sup.webp', alt: 'Kayak y stand up paddle en la laguna, rodeada de eucaliptos y pinos' },
  { src: '/img/galeria/tinaja-rio.webp', alt: 'Tinaja de madera techada junto al río' },
  { src: '/img/galeria/columpio-rio.webp', alt: 'Columpio bajo el árbol a orillas del río Maullín, con rayos de sol' },
  { src: '/img/galeria/puente-grupo.webp', alt: 'Grupo de visitantes en el puente colgante entre el bosque' },
  { src: '/img/galeria/fogata.webp', alt: 'Grupo alrededor de una fogata de noche en el parque' },
  { src: '/img/galeria/kayaks-laguna.webp', alt: 'Kayaks y tablas recorriendo la laguna' },
  { src: '/img/galeria/sup-reflejo.webp', alt: 'Stand up paddle con el cielo reflejado en la laguna' },
  { src: '/img/galeria/rio-fauna.webp', video: '/img/galeria/rio-fauna.mp4', alt: 'Video: fauna silvestre nadando junto a la orilla del río' },
  { src: '/img/galeria/cafeteria-rio.webp', alt: 'Cafetería de madera con ventanales hacia el río' },
  { src: '/img/galeria/caballo-trenzas.webp', alt: 'Caballo con crines trenzadas, listo para la cabalgata' },
  { src: '/img/galeria/mirador-huillin.webp', alt: 'Mirador de madera con un huillín tallado frente al río' },
  { src: '/img/galeria/fiesta-baile.webp', alt: 'Público en el prado durante una presentación de baile' },
  { src: '/img/galeria/familia-kayak.webp', alt: 'Familia con chalecos salvavidas lista para el kayak' },
  { src: '/img/galeria/paseo-balsa.webp', alt: 'Grupo con chalecos salvavidas en un paseo en balsa por el río' },
  { src: '/img/galeria/columpio-amigas.webp', alt: 'Dos amigas abrazadas en el columpio frente al río' },
  { src: '/img/galeria/cafeteria-ventanal.webp', alt: 'Interior de la cafetería con vista al río' },
  { src: '/img/galeria/ronda-rio.webp', alt: 'Niñas y niños en ronda sobre el pasto junto al río' },
  { src: '/img/galeria/grupo-bosque.webp', alt: 'Grupo de visitantes en el sendero del bosque' },
  { src: '/img/galeria/kayak-helechos.webp', alt: 'Kayaks rojos en la laguna vistos entre helechos' },
  { src: '/img/galeria/dia-parque.webp', video: '/img/galeria/dia-parque.mp4', alt: 'Video: un día en el parque con asado, juegos y celebración' },
  { src: '/img/galeria/ajedrez.webp', alt: 'Partida de ajedrez junto a la ventana de la cafetería' },
  { src: '/img/galeria/puente-arrayanes.webp', alt: 'Puente colgante de madera entre arrayanes' },
  { src: '/img/galeria/picnic-familias.webp', alt: 'Familias de picnic en el prado con juegos al fondo' },
  { src: '/img/galeria/mesas-picnic.webp', alt: 'Familias en las mesas de picnic bajo los árboles' },
  { src: '/img/galeria/bosque-arrayan.webp', alt: 'Fotografiando de cerca el bosque de arrayanes del sendero' },
  { src: '/img/galeria/tablas-sup.webp', alt: 'Tablas de stand up paddle y kayaks a la orilla del agua' },
  { src: '/img/galeria/picnic-rio.webp', alt: 'Picnic bajo un quitasol a orillas del río' },
  { src: '/img/galeria/lectura-rio.webp', alt: 'Pareja leyendo sobre el pasto a la orilla del río' },
  { src: '/img/galeria/columpio-pino.webp', alt: 'Columpio colgado de un gran pino junto al agua' },
  { src: '/img/galeria/letrero-entrada.webp', alt: 'Letrero de Parque Huillín Aventura en la entrada' },
  { src: '/img/galeria/galpon.webp', alt: 'Quincho y salón para eventos entre araucarias' },
  { src: '/img/galeria/charla-mapa.webp', alt: 'Visitantes en la charla de bienvenida frente al mapa' },
  { src: '/img/galeria/sendero-grupo.webp', alt: 'Grupo recorriendo el sendero del Huillín entre el bosque' },
  { src: '/img/galeria/atardecer-carpa.webp', alt: 'Atardecer sobre la carpa de eventos' },
  { src: '/img/galeria/picnic-toldo.webp', alt: 'Mesa de picnic bajo un toldo entre árboles' },
  { src: '/img/galeria/puente-caminata.webp', alt: 'Cruzando el puente colgante sobre el bosque' },
  { src: '/img/galeria/juegos-arbol.webp', alt: 'Zona de juegos con columpio de cuerda y casa en el árbol' },
  { src: '/img/galeria/caballo-prado.webp', alt: 'Caballo a la sombra de un árbol en el prado' },
  { src: '/img/galeria/mapa-reserva.webp', alt: 'Charla junto al mapa de la Reserva Saltos del Maullín' },
  { src: '/img/galeria/siesta-arbol.webp', alt: 'Descanso bajo un árbol después del picnic' },
  { src: '/img/galeria/araucaria.webp', alt: 'Araucaria y bosque junto a la carpa para eventos' },
  { src: '/img/galeria/cafeteria-flores.webp', alt: 'Flores frescas en una mesa de la cafetería' },
  { src: '/img/galeria/grupo-sendero.webp', alt: 'Grupo reunido en un claro del bosque' }
];

// Fotos de respaldo para la grilla de Instagram (si no hay token conectado)
export const IG_FALLBACK = [
  { src: '/img/sup.webp', alt: 'Stand up paddle en la laguna' },
  { src: '/img/arbol.webp', alt: 'Jóvenes sobre un árbol nativo' },
  { src: '/img/tinaja.webp', alt: 'Tinaja caliente junto al río' },
  { src: '/img/slackline.webp', alt: 'Slackline entre árboles' },
  { src: '/img/columpio.webp', alt: 'Columpio frente a la cabaña' },
  { src: '/img/sendero.webp', alt: 'Pasarela del sendero del Huillín' },
  { src: '/img/cabalgata.webp', alt: 'Cabalgata en el parque' },
  { src: '/img/baile.webp', alt: 'Celebración en el prado' }
];

// Preguntas frecuentes
export const FAQ = [
  { q: '¿Necesito reservar?', a: 'Sí, recomendamos reservar con anticipación: los cupos diarios son limitados. En temporada baja (marzo a octubre) las visitas son solo en base a reserva.' },
  { q: '¿Qué horarios tiene el parque?', a: 'Temporada alta (noviembre a febrero): jueves a domingo de 11:00 a 19:00 hrs. Temporada baja (marzo a octubre): 10:00 a 18:00 hrs., en base a reserva.' },
  { q: '¿Los niños pagan?', a: 'Los menores de 3 años entran gratis. Desde los 3 años pagan entrada general.' },
  { q: '¿Puedo hacer asado?', a: 'Las zonas de picnic no contemplan fuego. Consulta valores adicionales para asados, cocina, fogón o sitio con electricidad.' },
  { q: '¿Tienen descuentos para grupos?', a: 'Sí, para grupos sobre 30 personas, colegios y scouts. Escríbenos desde la sección Empresas y grupos.' },
  { q: '¿Cómo funciona la giftcard?', a: 'Eliges una experiencia o un monto, la personalizas y la recibes con un código. Se usa como saldo al reservar o en el parque, y es válida por 12 meses.' }
];

// Empresas
export const EMPRESAS_PROGRAMAS = [
  {
    id: 'bienestar',
    tag: 'Con SENCE · franquicia tributaria',
    title: 'Bienestar laboral & salud mental',
    img: '/img/parque-jardin.webp',
    items: ['Charla de bienestar y autocuidado', 'Terapia de bosque en el sendero', 'Tinajas calientes', 'Desayuno, meriendas, almuerzo y once', 'Clase de pesca con mosca', 'Paseo en bote por el río Maullín', 'Kayak y stand up paddle'],
    note: 'Programa de un día completo en colaboración con Saltos del Maullín y OTEC Vitrain.'
  },
  {
    id: 'teambuilding',
    tag: 'Equipos de 10 a 200+',
    title: 'Team building al aire libre',
    img: '/img/kayak-grupo.webp',
    items: ['Desafíos en kayak y stand up paddle', 'Trekking guiado por el sendero', 'Slackline, boulder y tirolesa', 'Cierre con fogón o cafetería'],
    note: 'Diseñamos la jornada según los objetivos de tu equipo.'
  },
  {
    id: 'evento',
    tag: 'Día de campo privado',
    title: 'Eventos corporativos',
    img: '/img/grupo.webp',
    items: ['Aniversarios y fiestas de fin de año', 'Celebraciones con familias', 'Carpa, mesones y zonas exclusivas', 'Alojamiento en Saltos del Maullín'],
    note: 'A 5 minutos del aeropuerto: ideal para equipos que vienen de fuera.'
  },
  {
    id: 'regalos',
    tag: 'Giftcards por volumen',
    title: 'Regalos corporativos',
    img: '/img/tinaja.webp',
    items: ['Giftcards con el nombre de cada colaborador', 'Montos o experiencias a elección', 'Entrega digital programada', 'Factura a la empresa'],
    note: 'Fiestas patrias, navidad, aniversarios o premios por desempeño.'
  }
];

export const EMPRESAS_DATOS = [
  { k: '70 ha', v: 'de isla y bosque nativo a orillas del río Maullín' },
  { k: '5 min', v: 'del aeropuerto El Tepual; 24 km de Puerto Montt' },
  { k: 'SENCE', v: 'programa de bienestar con franquicia tributaria vía OTEC' },
  { k: '1 lugar', v: 'actividades, alimentación y alojamiento coordinados' }
];

// Tipos de solicitud del formulario de empresas (el servidor valida con esta misma lista)
export const LEAD_KINDS = [
  ['bienestar', 'Bienestar laboral (SENCE)'],
  ['teambuilding', 'Team building'],
  ['evento', 'Evento corporativo'],
  ['regalos', 'Regalos corporativos (giftcards)'],
  ['colegio', 'Colegio o scout'],
  ['campamento', 'Campamento'],
  ['otro', 'Otro']
];

// Derechos Ley 21.719
export const RIGHTS = [
  ['acceso', 'Acceso'],
  ['rectificacion', 'Rectificación'],
  ['supresion', 'Supresión'],
  ['oposicion', 'Oposición'],
  ['portabilidad', 'Portabilidad'],
  ['bloqueo', 'Bloqueo temporal']
];

// Presentación de venta de RiDs (botón "Propuesta"; se oculta con VITE_PROPUESTA=0)
export const PROPUESTA = [
  {
    eyebrow: 'Propuesta RiDs · Huillín Aventura',
    title: 'De una web informativa a una web que vende.',
    items: ['Reservas online con cupos y temporadas reales', 'Giftcards personalizadas con saldo y canje', 'Página para empresas: bienestar laboral SENCE, team building, eventos y regalos', 'Instagram @huillinaventura integrado y panel de administración']
  },
  {
    eyebrow: 'Diagnóstico del sitio actual',
    title: 'Hoy todo termina en un WhatsApp o un correo.',
    items: ['No se puede reservar ni pagar en línea: cada visita requiere coordinación manual', 'No hay forma de regalar el parque (fechas clave: navidad, día de la madre, cumpleaños)', 'El programa para empresas (con SENCE) solo aparece como imagen', 'WordPress + Elementor con muchos plugins: más lento y más mantención', 'Sin aviso de cookies ni política de privacidad']
  },
  {
    eyebrow: 'Riesgo legal',
    title: 'Ley 21.719 de datos personales.',
    items: ['Vigencia prevista: 1 de diciembre de 2026 (hay un proyecto en trámite que podría postergarla)', 'Exige base de licitud, consentimiento informado y canal para ejercer derechos', 'El nuevo sitio queda preparado: consentimiento sin marcar, cookies opcionales, /privacidad, /derechos con ticket, datos cifrados y purga automática', 'La política debe revisarla un abogado antes de publicar']
  },
  {
    eyebrow: 'Propuesta',
    title: 'Un sitio rápido, propio y medible.',
    items: ['React + Node/Express: sin plugins, carga rápida, seguro por diseño', 'Reserva en 2 minutos desde el celular con barra de acciones', 'Giftcards con código, saldo y canje desde el panel', 'Formulario corporativo que llega como solicitud ordenada', 'Panel /admin: reservas, giftcards, solicitudes y derechos']
  },
  {
    eyebrow: 'Plan',
    title: 'En marcha antes de la temporada alta.',
    items: ['Semana 1: contenidos, fotos y tarifas finales', 'Semana 2: pagos (Webpay/Flow), correos y dominio', 'Semana 3: pruebas con el equipo y publicación', 'Después: campañas de giftcards y empresas']
  },
  {
    eyebrow: 'Siguiente paso',
    title: '¿Partimos?',
    items: ['Validar tarifas, cupos diarios y valores de giftcards', 'Definir medio de pago y correo del parque', 'Conectar la cuenta profesional de Instagram', 'Enviar fotos recientes en alta resolución']
  }
];
