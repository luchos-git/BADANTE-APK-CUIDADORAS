// explicación del archivo: reemplazo de almacen.js para probar en el navegador (npx expo start --web). No va en la APK.
const P = 'cuidadoras.';
export const almacen = {
  async leer(clave) { const t = localStorage.getItem(P + clave); return t ? JSON.parse(t) : null; },
  async guardar(clave, valor) { localStorage.setItem(P + clave, JSON.stringify(valor)); },
  async borrar(clave) { localStorage.removeItem(P + clave); },
  async listar(prefijo) {
    return Object.keys(localStorage).filter((c) => c.startsWith(P + prefijo)).map((c) => JSON.parse(localStorage.getItem(c)));
  }
};
