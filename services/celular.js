// explicación del archivo: identifica el celular ante el servidor. En Android usa el ANDROID_ID: no cambia al reinstalar la APK,
// pero sí al resetear de fábrica o si la APK se firma con otra clave (por eso en Expo Go es distinto que en la APK).
import * as Application from 'expo-application';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

const leerId = async () => {
  if (Platform.OS === 'android') return Application.getAndroidId();
  if (Platform.OS === 'ios') return Application.getIosIdForVendorAsync();
  // Navegador (solo para probar en la compu)
  let id = localStorage.getItem('cuidadoras-celular');
  if (!id) { id = `web-${Date.now()}-${Math.random().toString(36).slice(2)}`; localStorage.setItem('cuidadoras-celular', id); }
  return id;
};

let celular = null;
export async function esteCelular() {
  if (!celular) {
    const id = await leerId();
    if (!id) throw new Error('No se pudo identificar el celular');
    // Solo letras y números en el modelo: lo que manda la app no tiene que parecerse a un ataque.
    const modelo = [Device.manufacturer, Device.modelName].filter(Boolean).join(' ').replace(/[^\p{L}\p{N} .+()-]/gu, '').slice(0, 80);
    celular = { id, modelo: modelo || 'Celular' };
  }
  return celular;
}

// Celular con "root" (sin las protecciones de Android). Solo se avisa: no bloquea a nadie.
export async function tieneRoot() {
  if (Platform.OS !== 'android') return false;
  try { return await Device.isRootedExperimentalAsync(); } catch { return false; }
}
