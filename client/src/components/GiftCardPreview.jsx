// Vista de la tarjeta de regalo (se usa al crearla, al consultarla y en la portada).
const DESIGN_IMG = {
  rio: '/img/kayak-aereo.webp',
  bosque: '/img/sendero.webp',
  huillin: '/img/tinaja.webp'
};
export const designImage = (id) => DESIGN_IMG[id] || DESIGN_IMG.rio;

export default function GiftCardPreview({ packName, amount, to, from, message, code, design = 'rio' }) {
  return (
    <div className="gift">
      <img src={designImage(design)} alt="" />
      <div className="gift-in">
        <div className="gift-top">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <small>Huillín · {packName}</small>
            <span className="gift-chip" aria-hidden="true" />
          </div>
          <strong>{amount}</strong>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span className="gift-name">Para {to || '…'}</span>
          {message && (
            <span className="gift-msg">
              “{message}”{from ? ` — ${from}` : ''}
            </span>
          )}
          {!message && from && <span className="gift-msg">De {from}</span>}
          <span className="gift-code">{code || 'GC-XXXXXXXXXX'} · válida 12 meses</span>
        </div>
      </div>
    </div>
  );
}
