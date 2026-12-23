// explicación del archivo: reemplazo de llavero.js para probar en el navegador. No va en la APK.
const P = 'cuidadoras-llavero.';
export const llavero = {
  leer: async (n) => localStorage.getItem(P + n),
  guardar: async (n, valor) => localStorage.setItem(P + n, valor),
  borrar: async (n) => localStorage.removeItem(P + n)
};
