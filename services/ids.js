// explicación del archivo: genera los identificadores (UUID) de cada fichaje en el propio celular
// Así un fichaje hecho sin conexión tiene su número único y, si se manda dos veces, el servidor lo cuenta una sola.
let generador = null;

export function nuevoId() {
  if (!generador) {
    if (typeof globalThis.crypto?.randomUUID === 'function') {
      generador = () => globalThis.crypto.randomUUID();
    } else {
      // expo-crypto en el celular
      // eslint-disable-next-line global-require
      const Crypto = require('expo-crypto');
      generador = () => Crypto.randomUUID();
    }
  }
  return generador().toLowerCase();
}
