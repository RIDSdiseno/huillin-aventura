// Base de datos en un archivo JSON cifrado con AES-256-GCM (datos personales cifrados en reposo).
// Llave: variable DATA_KEY (64 caracteres hex) o, si no existe, se genera en data/.key (permisos 600).
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const EMPTY = () => ({ reservations: [], giftcards: [], leads: [], rights: [], audit: [], meta: {} });

export function createStore(dataDir) {
  fs.mkdirSync(dataDir, { recursive: true, mode: 0o700 });
  const file = path.join(dataDir, 'db.enc');
  const keyFile = path.join(dataDir, '.key');

  let key;
  if (process.env.DATA_KEY && /^[0-9a-f]{64}$/i.test(process.env.DATA_KEY)) {
    key = Buffer.from(process.env.DATA_KEY, 'hex');
  } else if (fs.existsSync(keyFile)) {
    key = Buffer.from(fs.readFileSync(keyFile, 'utf8').trim(), 'hex');
  } else {
    key = crypto.randomBytes(32);
    fs.writeFileSync(keyFile, key.toString('hex'), { mode: 0o600 });
  }

  const encrypt = (obj) => {
    const iv = crypto.randomBytes(12);
    const c = crypto.createCipheriv('aes-256-gcm', key, iv);
    const body = Buffer.concat([c.update(JSON.stringify(obj), 'utf8'), c.final()]);
    return Buffer.concat([iv, c.getAuthTag(), body]);
  };
  const decrypt = (buf) => {
    const d = crypto.createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12));
    d.setAuthTag(buf.subarray(12, 28));
    return JSON.parse(Buffer.concat([d.update(buf.subarray(28)), d.final()]).toString('utf8'));
  };

  let db = EMPTY();
  if (fs.existsSync(file)) {
    try {
      db = { ...EMPTY(), ...decrypt(fs.readFileSync(file)) };
    } catch {
      throw new Error('No se pudo descifrar data/db.enc: la llave (DATA_KEY o data/.key) no corresponde.');
    }
  }

  // Escritura atómica: archivo temporal + rename.
  const save = () => {
    const tmp = file + '.tmp';
    fs.writeFileSync(tmp, encrypt(db), { mode: 0o600 });
    fs.renameSync(tmp, file);
  };

  return {
    get db() {
      return db;
    },
    save,
    /** Registro de auditoría (acciones del panel). No guarda datos personales, solo qué y cuándo. */
    audit(action, detail = '') {
      db.audit.push({ at: new Date().toISOString(), action, detail });
      if (db.audit.length > 5000) db.audit.splice(0, db.audit.length - 5000);
      save();
    }
  };
}
