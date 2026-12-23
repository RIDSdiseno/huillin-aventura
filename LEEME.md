# Parque Huillín Aventura · Sitio web (React + Node/Express)

Sitio de **huillin-aventura1.netlify.app** con todo su código fuente. Fue reconstruido el 21-12-2026 a partir del deploy publicado en Netlify el 5-12-2026 (`6b13e9a59ac7ed327ce343d4`), porque el código original (`huillin-aventura.zip`) no estaba en ningún lado.
Hecho por **RIDS** · https://rids.cl

## Cómo iniciarlo

Necesitas Node 20 o superior.

```bash
npm run install:all   # instala todo (usa --include=dev porque tu Mac tiene NODE_ENV=production)
cp .env.example .env  # y completa lo que necesites
npm run dev           # desarrollo: sitio en http://localhost:5173 (API en :3001)
```

Producción (un solo servidor que entrega el sitio y la API):

```bash
npm run build
npm start             # http://localhost:3001
npm run movil         # igual, pero abierto a tu red local para probar desde el celular
```

Panel del parque: **/admin**. La clave inicial sale de `ADMIN_PASSWORD` en `.env`. Si la dejas vacía, se genera una y se muestra **una sola vez** en la consola. Puedes cambiarla en Ajustes.

## Estructura

```
shared/      catálogo de precios y el asistente (los usan cliente, servidor y Netlify)
  catalog.js       ← TARIFAS, extras, cupos, giftcards (editar aquí)
  asistente.js     ← conocimiento del "Huillín" y respuestas rápidas
  asistente-ia.js  ← conexión con Claude (si hay ANTHROPIC_API_KEY)
client/      React 18 + Vite
  src/config/site.js   ← teléfono, WhatsApp, correo, dirección, redes
  src/data/content.js  ← textos, fotos, galería, FAQ, programas de empresas
  src/views/           ← páginas: Home, Reservar, Giftcard, Empresas, Admin, Legal
  src/components/      ← Layout, asistente, galería, huillín animado, cookies…
  src/styles/global.css
  public/img/          ← todas las fotos e ilustraciones
server/      Node + Express 4
  src/routes/          ← public (reservas, giftcards, empresas, derechos), admin, asistente
  src/lib/             ← base cifrada, login, correos, validación, Instagram, purga
  test/api.test.js     ← 16 pruebas de la API (npm test)
netlify/     función del asistente para la versión estática
```

## Dos versiones

| | Completa (Express) | Estática (Netlify) |
|---|---|---|
| Comando | `npm run build && npm start` | `npm run build:netlify` (Netlify lo corre solo) |
| Reservas, giftcards y solicitudes | Se guardan cifradas en el servidor y llegan al panel y por correo | **Solo quedan en el navegador de quien prueba: no le llegan al parque** |
| Panel /admin | Clave real (scrypt), sesión segura | Clave de demo `huillin-demo-2026`, visible en el código |
| Uso | **Producción** | Mostrar la propuesta |

Hoy huillin-aventura1.netlify.app tiene la **versión completa** conectada al backend en Railway. Para recibir reservas reales se requiere configurar las variables de entorno en Railway (ver más abajo).

## Seguridad y Ley 21.719 (preparado para, no "cumple")

- Validación con zod en cada formulario (lista blanca de campos). El **total lo recalcula el servidor**: no se confía en el precio que manda el navegador.
- Helmet con CSP estricta, límite de solicitudes, campo trampa anti-spam y header anti-CSRF (`X-Requested-With`).
- Base cifrada con AES-256-GCM (`server/data/db.enc`). La llave está en `DATA_KEY` o en `server/data/.key`. **Respáldala: sin ella no se pueden leer los datos.**
- Login del panel con scrypt, cookie HttpOnly SameSite=Strict, expiración tras 30 minutos sin uso y bloqueo después de 5 intentos fallidos. Las acciones del panel quedan en un registro de auditoría.
- Consentimiento sin marcar y guardado con fecha, versión de la política e IP con hash. Marketing como casilla aparte.
- Retención: las solicitudes se borran a los 12 meses y las reservas se anonimizan 12 meses después de la visita.
- `/privacidad` es un **borrador**: debe revisarlo un abogado.

## Variables de entorno en Railway

| Variable | Valor |
|---|---|
| `TRUST_PROXY` | `1` |
| `HTTPS` | `1` |
| `ADMIN_PASSWORD` | clave fuerte |
| `DATA_KEY` | 64 caracteres hex aleatorios |
| `ALLOWED_ORIGINS` | `https://huillin-aventura1.netlify.app` |
| `DATA_DIR` | `/app/data` |
| `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` | datos del correo |
| `MAIL_FROM` / `MAIL_PARQUE` | remitente y destinatario |
| `DATOS_PAGO` | texto con instrucciones de transferencia |

Railway Volume: montar en `/app/data` para que los datos persistan entre redeploys.

## Cambios respecto del sitio publicado

1. **Corregido:** el formulario "Ejercer mis derechos" siempre fallaba, porque pedía aceptar la política y no tenía esa casilla.
2. **Corregido:** las imágenes usaban rutas relativas (`img/...`), que fallan al entrar directo a `/giftcard/CODIGO`. Ahora son absolutas (`/img/...`).
3. Crédito del pie: "Sitio **creado** por RIDS", abajo a la derecha (antes decía "realizado").
4. El service worker (PWA) ahora se registra. Antes estaba el archivo, pero no se activaba.
5. Todo lo demás (diseño, textos, precios, animaciones, asistente) es igual al publicado.

## Pendientes del parque

- **Dos teléfonos distintos:** WhatsApp +56 9 9077 2835, y el botón "Llamar" + Google +56 9 5305 2280. Confirmar cuál corresponde a cada uso (en `client/src/config/site.js` y `client/index.html`).
- Giftcard "Campamento de verano": describir días, edades y qué incluye (en `shared/catalog.js`).
- Pagos en línea (Webpay/Flow): todavía no están integrados. Hoy la reserva queda pendiente hasta que se confirma la transferencia.
- SMTP: sin configurarlo no se envían correos.
- Mapa: igual que en el sitio publicado, se muestra una foto con un enlace a Google Maps y no el mapa incrustado.
