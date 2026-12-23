// explicación del archivo: avisos en el celular: una hora antes de cada guardia y cuando termina (con el pago pendiente). Los programa el propio celular (no hace falta internet).
// El texto no nombra al paciente ni la dirección, porque se puede leer con la pantalla bloqueada.
import { Platform } from 'react-native';
import { avisosDe } from './calculos.js';

// Se carga recién cuando hace falta: en Expo Go algunas partes de este módulo no están.
const modulo = () => {
  if (Platform.OS === 'web') return null;
  // eslint-disable-next-line global-require
  try { return require('expo-notifications'); } catch { return null; }
};

export const permisoAvisos = async () => modulo()?.getPermissionsAsync() ?? null;
export const pedirAvisos = async () => {
  const N = modulo();
  if (!N) return false;
  await prepararCanal(N);
  return (await N.requestPermissionsAsync()).granted;
};
// En Android 13 o más, el canal tiene que existir antes de pedir el permiso.
const prepararCanal = async (N) => {
  if (Platform.OS === 'android') await N.setNotificationChannelAsync('guardias', { name: 'Recordatorio de guardias', importance: N.AndroidImportance.HIGH });
};

let turno = Promise.resolve();
export const programarRecordatorios = (guardias) => {
  turno = turno.then(async () => {
    const N = modulo();
    if (!N || !(await N.getPermissionsAsync()).granted) return;
    await prepararCanal(N);
    await N.cancelAllScheduledNotificationsAsync();
    for (const { date, ...content } of avisosDe(guardias)) {
      await N.scheduleNotificationAsync({ content, trigger: { type: N.SchedulableTriggerInputTypes.DATE, date, channelId: 'guardias' } });
    }
  }).catch(() => {});
  return turno;
};
export const quitarRecordatorios = () => programarRecordatorios([]);
