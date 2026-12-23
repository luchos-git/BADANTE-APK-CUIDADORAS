// explicación del archivo: estado de los permisos del celular (ubicación, ubicación precisa y notificaciones) y cómo pedirlos.
import { Linking, Platform } from 'react-native';
import * as Location from 'expo-location';
import { permisoAvisos, pedirAvisos } from './recordatorios.js';

// { activo, sePuedePedir }: si ya lo rechazó, Android no deja volver a preguntar y hay que ir a los ajustes.
const leer = (p) => ({ activo: Boolean(p?.granted), sePuedePedir: p?.canAskAgain !== false });

export async function leerPermisos() {
  const [u, avisos, prendida] = await Promise.all([
    Location.getForegroundPermissionsAsync().catch(() => null),
    permisoAvisos().catch(() => null),
    Location.hasServicesEnabledAsync().catch(() => true)
  ]);
  const ubicacion = leer(u);
  return {
    ubicacion,
    // En Android se puede dar solo la ubicación aproximada (unas cuadras de diferencia).
    precisa: { activo: ubicacion.activo && (Platform.OS !== 'android' || u?.android?.accuracy === 'fine'), sePuedePedir: ubicacion.sePuedePedir },
    avisos: leer(avisos),
    ubicacionPrendida: prendida
  };
}

export const abrirAjustes = () => Linking.openSettings().catch(() => {});

export async function pedirUbicacion() {
  const p = await Location.requestForegroundPermissionsAsync();
  return p.granted;
}
export { pedirAvisos };
