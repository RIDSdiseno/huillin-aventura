// Comprar una giftcard: experiencia o monto libre, diseño, dedicatoria y datos de quien compra.
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GIFT_PACKS, GIFT_DESIGNS, GIFT_MIN, GIFT_MAX, GIFT_VALID_MONTHS } from '@shared/catalog.js';
import { api } from '../lib/api.js';
import { clp, hoyISO } from '../lib/format.js';
import { Honeypot } from '../components/ui.jsx';
import GiftCardPreview, { designImage } from '../components/GiftCardPreview.jsx';

const fieldset = { border: 0, padding: 0, margin: 0 };

export default function Giftcard() {
  const [pack, setPack] = useState('familia');
  const [amount, setAmount] = useState(30000);
  const [design, setDesign] = useState('rio');
  const [form, setForm] = useState({
    to: '', from: '', message: '', sendDate: '', recipientEmail: '', buyerName: '', buyerEmail: '', buyerPhone: '', consent: false, marketing: false, website: ''
  });
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(null);
  const bind = (k) => (e) => setForm({ ...form, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const selected = GIFT_PACKS.find((g) => g.id === pack);
  const total = selected ? selected.amount : Number(amount) || 0;
  const packName = selected ? selected.name : 'Monto libre';

  async function submit(e) {
    e.preventDefault();
    setError('');
    if (!form.consent) return setError('Debes aceptar la política de privacidad.');
    setSending(true);
    try {
      const r = await api('/giftcards', { method: 'POST', body: { pack, amount: selected ? undefined : Number(amount), design, ...form } });
      setDone(r);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <section className="wrap section split">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p className="eyebrow" style={{ margin: 0 }}>
            Giftcard creada
          </p>
          <h1 className="h2">¡Listo! Tu regalo está en camino.</h1>
          <p className="lead">
            Código <strong style={{ color: 'var(--ink)' }}>{done.code}</strong> por {clp(done.amount)}, válida hasta el {done.expires}. Queda <strong>pendiente de pago</strong>: te enviamos los datos a tu correo y, al confirmarse, la activamos y la enviamos
            {form.recipientEmail ? ` a ${form.recipientEmail}` : ''}.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link className="btn btn-dark btn-lg" to={`/giftcard/${done.code}`}>
              Ver e imprimir
            </Link>
            <Link className="btn btn-ghost btn-lg" to="/">
              Volver al inicio
            </Link>
          </div>
        </div>
        <GiftCardPreview packName={packName} amount={clp(done.amount)} to={form.to} from={form.from} message={form.message} code={done.code} design={design} />
      </section>
    );
  }

  return (
    <section className="wrap" style={{ padding: '56px 24px 96px' }}>
      <form className="booking" onSubmit={submit} noValidate>
        <div className="main">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 20, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <div>
              <p className="eyebrow">Giftcard Huillín</p>
              <h1 className="h2">Regala un día de río y bosque.</h1>
            </div>
            <Link to="/empresas?tipo=regalos#cotizar" style={{ fontWeight: 800 }}>
              ¿Para tu empresa? Cotiza por volumen →
            </Link>
          </div>

          <fieldset style={fieldset}>
            <legend className="eyebrow" style={{ color: 'var(--muted)' }}>
              1 · Experiencia
            </legend>
            <div className="choices">
              {GIFT_PACKS.map((g) => (
                <button type="button" className="choice" aria-pressed={pack === g.id} onClick={() => setPack(g.id)} key={g.id}>
                  <span className="t">{g.name}</span>
                  <span className="d">{g.includes.join(' + ')}</span>
                  <span className="p">
                    {g.perPerson ? (
                      <>
                        {clp(g.perPerson)}{' '}
                        <small>
                          p/p · {g.people} personas = {clp(g.amount)}
                        </small>
                      </>
                    ) : (
                      clp(g.amount)
                    )}
                  </span>
                </button>
              ))}
              <button type="button" className="choice" aria-pressed={pack === 'libre'} onClick={() => setPack('libre')}>
                <span className="t">Monto libre</span>
                <span className="d">Desde {clp(GIFT_MIN)}, para usar como quieran</span>
                <span className="p">{clp(amount)}</span>
              </button>
            </div>
            {pack === 'libre' && (
              <label className="field" style={{ marginTop: 14, maxWidth: 320 }}>
                Monto (CLP)
                <input type="number" inputMode="numeric" min={GIFT_MIN} max={GIFT_MAX} step="1000" value={amount} onChange={(e) => setAmount(e.target.value)} />
              </label>
            )}
            <p className="muted" style={{ fontSize: 13, margin: '10px 0 0' }}>
              Los packs Wellness tienen precio por persona y son para 4 personas. Se usa como saldo, válida {GIFT_VALID_MONTHS} meses.
            </p>
          </fieldset>

          <fieldset style={fieldset}>
            <legend className="eyebrow" style={{ color: 'var(--muted)' }}>
              2 · Diseño
            </legend>
            <div className="designs">
              {GIFT_DESIGNS.map((d) => (
                <button type="button" className="design" aria-pressed={design === d.id} onClick={() => setDesign(d.id)} key={d.id}>
                  <img src={designImage(d.id)} alt="" />
                  {d.name}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset style={fieldset}>
            <legend className="eyebrow" style={{ color: 'var(--muted)' }}>
              3 · Dedicatoria y envío
            </legend>
            <div className="form">
              <label className="field">
                Para
                <input required maxLength={60} value={form.to} onChange={bind('to')} placeholder="Nombre de quien recibe" />
              </label>
              <label className="field">
                De
                <input required maxLength={60} value={form.from} onChange={bind('from')} placeholder="Tu nombre" />
              </label>
              <label className="field full">
                Mensaje (opcional)
                <textarea maxLength={240} rows="3" value={form.message} onChange={bind('message')} />
                <span className="hint">{form.message.length}/240</span>
              </label>
              <label className="field">
                Enviar el día (opcional)
                <input type="date" min={hoyISO()} value={form.sendDate} onChange={bind('sendDate')} />
              </label>
              <label className="field">
                Correo de quien la recibe (opcional)
                <input type="email" value={form.recipientEmail} onChange={bind('recipientEmail')} />
              </label>
            </div>
          </fieldset>

          <fieldset style={fieldset}>
            <legend className="eyebrow" style={{ color: 'var(--muted)' }}>
              4 · Tus datos
            </legend>
            <div className="form">
              <label className="field full">
                Nombre y apellido
                <input required autoComplete="name" value={form.buyerName} onChange={bind('buyerName')} />
              </label>
              <label className="field">
                Correo
                <input type="email" required autoComplete="email" value={form.buyerEmail} onChange={bind('buyerEmail')} />
              </label>
              <label className="field">
                Teléfono
                <input type="tel" required autoComplete="tel" placeholder="+56 9 ..." value={form.buyerPhone} onChange={bind('buyerPhone')} />
              </label>
            </div>
          </fieldset>
        </div>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
          <GiftCardPreview packName={packName} amount={clp(total)} to={form.to || 'Sofía'} from={form.from} message={form.message} design={design} />
          <div className="box" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="total" style={{ borderTop: 0, paddingTop: 0 }}>
              <strong style={{ fontFamily: 'var(--body)', fontSize: 17, fontWeight: 800 }}>Total</strong>
              <strong>{clp(total)}</strong>
            </div>
            <Honeypot value={form.website} onChange={(v) => setForm({ ...form, website: v })} />
            <label className="check">
              <input type="checkbox" checked={form.consent} onChange={bind('consent')} />
              <span>
                Acepto la <Link to="/privacidad">política de privacidad</Link> y los términos de la giftcard.
              </span>
            </label>
            <label className="check">
              <input type="checkbox" checked={form.marketing} onChange={bind('marketing')} />
              <span>Quiero recibir novedades (opcional).</span>
            </label>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <button className="btn btn-dark btn-lg btn-block" disabled={sending}>
              {sending ? 'Creando…' : 'Comprar giftcard'}
            </button>
            <ul className="muted" style={{ margin: 0, paddingLeft: 18, fontSize: 14 }}>
              <li>Se usa como saldo al reservar online o en el parque.</li>
              <li>Llega por correo en la fecha que elijas, lista para imprimir.</li>
              <li>
                <Link to="/giftcard/consultar">Consulta el saldo</Link> con tu código cuando quieras.
              </li>
            </ul>
          </div>
        </aside>
      </form>
    </section>
  );
}
