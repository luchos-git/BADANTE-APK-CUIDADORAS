// explicación del archivo: el "llavero" seguro del celular (Android Keystore). Guarda la llave de la sesión y la contraseña
// de la base. Borrar el caché no lo toca, por eso la cuidadora entra una sola vez. El PIN no se guarda en ningún lado.
import * as SecureStore from 'expo-secure-store';

const nombre = (n) => `cuidadoras.${n}`;
export const llavero = {
  leer: (n) => SecureStore.getItemAsync(nombre(n)),
  guardar: (n, valor) => SecureStore.setItemAsync(nombre(n), valor),
  borrar: (n) => SecureStore.deleteItemAsync(nombre(n))
};
