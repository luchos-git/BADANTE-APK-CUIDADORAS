// explicación del archivo: toma la ubicación UNA vez, solo al tocar "Llegué" o "Me voy". Nunca hay seguimiento.
import * as Location from 'expo-location';

const conLimite = (promesa, ms) => Promise.race([promesa, new Promise((r) => { setTimeout(() => r(null), ms); })]);

export async function ubicar() {
  const permiso = await Location.getForegroundPermissionsAsync();
  if (!permiso.granted) return { ubicacion: 'sin-permiso' };
  if (!(await Location.hasServicesEnabledAsync())) return { ubicacion: 'apagada' };
  const actual = await conLimite(Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).catch(() => null), 15_000);
  // Adentro de un edificio el GPS puede no responder: sirve la última conocida si es de hace menos de 2 minutos.
  const lugar = actual || await Location.getLastKnownPositionAsync({ maxAge: 120_000 }).catch(() => null);
  if (!lugar) return { ubicacion: 'sin-senial' };
  return {
    ubicacion: 'ok',
    latitud: Number(lugar.coords.latitude.toFixed(6)),
    longitud: Number(lugar.coords.longitude.toFixed(6)),
    precision_m: Number.isFinite(lugar.coords.accuracy) ? Math.round(lugar.coords.accuracy) : null,
    simulada: Boolean(lugar.mocked)
  };
}
