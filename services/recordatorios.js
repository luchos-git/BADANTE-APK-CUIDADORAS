// explicación del archivo: recordatorio en el celular una hora antes de cada guardia. Los programa el propio celular (no hace falta internet).
// El texto no nombra al paciente ni la dirección, porque se puede leer con la pantalla bloqueada.
import { Platform } from 'react-native';
import { aFecha, horaDe } from './calculos.js';

const ANTES = 3_600_000;
const MAXIMO = 20;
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
    const proximas = guardias.map((g) => aFecha(g.ingreso)).filter((f) => f && f.getTime() - ANTES > Date.now()).sort((a, b) => a - b).slice(0, MAXIMO);
    for (const ingreso of proximas) {
      await N.scheduleNotificationAsync({
        content: { title: `Tenés una guardia a las ${horaDe(ingreso)}`, body: 'Cuando llegues, abrí la app y tocá «Llegué».' },
        trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: new Date(ingreso.getTime() - ANTES), channelId: 'guardias' }
      });
    }
  }).catch(() => {});
  return turno;
};
export const quitarRecordatorios = () => programarRecordatorios([]);
