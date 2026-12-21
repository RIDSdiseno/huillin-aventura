// Consultar saldo de una giftcard por código (también /giftcard/:code para ver e imprimir).
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api.js';
import { clp } from '../lib/format.js';
import GiftCardPreview from '../components/GiftCardPreview.jsx';

const STATUS = { activa: 'Activa', pendiente_pago: 'Pendiente de pago', anulada: 'Anulada', vencida: 'Vencida' };

export default function GiftcardConsultar() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(code || '');
  const [card, setCard] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!code) return;
    setError('');
    setCard(null);
    api(`/giftcards/${encodeURIComponent(code)}`)
      .then(setCard)
      .catch((e) => setError(e.message));
  }, [code]);

  return (
    <section className="wrap section">
      <div className="split" style={{ alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <p className="eyebrow" style={{ margin: 0 }}>
            Giftcard
          </p>
          <h1 className="h2">Consulta tu saldo</h1>
          <form
            className="no-print"
            onSubmit={(e) => {
              e.preventDefault();
              if (input.trim()) navigate(`/giftcard/${input.trim().toUpperCase()}`);
            }}
            style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}
          >
            <label className="field" style={{ flex: '1 1 240px' }}>
              Código
              <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="GC-XXXXXXXXXX" />
            </label>
            <button className="btn btn-dark" style={{ alignSelf: 'flex-end', minHeight: 50 }}>
              Consultar
            </button>
          </form>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          {card && (
            <div className="ok-box" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <p style={{ margin: 0 }}>
                <strong>Estado:</strong> {STATUS[card.status] || card.status}
              </p>
              <p style={{ margin: 0 }}>
                <strong>Saldo:</strong> {clp(card.balance)} de {clp(card.amount)}
              </p>
              <p style={{ margin: 0 }}>
                <strong>Válida hasta:</strong> {card.expires}
              </p>
              {card.includes?.length > 0 && (
                <p style={{ margin: 0 }} className="muted">
                  Incluye: {card.includes.join(', ')}
                </p>
              )}
              <div className="no-print" style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 10 }}>
                <button className="btn btn-ghost" onClick={() => window.print()}>
                  Imprimir
                </button>
                {card.status === 'activa' && card.balance > 0 && (
                  <Link className="btn btn-accent" to="/reservar">
                    Usar en una reserva
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
        {card && <GiftCardPreview packName={card.packName} amount={clp(card.amount)} to={card.to} from={card.from} message={card.message} code={card.code} design={card.design} />}
      </div>
    </section>
  );
}
