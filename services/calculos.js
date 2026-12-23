// explicación del archivo: fechas, horas, importes y reglas del fichaje. No usa React ni Expo: se prueba con "npm test".
export const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const HORA = 3_600_000;
const dos = (n) => String(n).padStart(2, '0');

// 'AAAA-MM-DD HH:MM' -> Date (hora del celular, que está en Argentina)
export const aFecha = (texto) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(String(texto || ''));
  return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0)) : null;
};
export const aDia = (f) => `${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}`;
export const sumarDias = (f, n) => new Date(f.getFullYear(), f.getMonth(), f.getDate() + n);
export const horaDe = (f) => `${dos(f.getHours())}:${dos(f.getMinutes())}`;
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);

// "Hoy", "Mañana" o "Viernes 25 de diciembre"
export const diaLargo = (f, ahora = new Date()) => {
  if (aDia(f) === aDia(ahora)) return 'Hoy';
  if (aDia(f) === aDia(sumarDias(ahora, 1))) return 'Mañana';
  return mayuscula(`${DIAS[f.getDay()]} ${f.getDate()} de ${MESES[f.getMonth()]}`);
};
export const fechaCorta = (texto) => { const f = aFecha(texto); return f ? `${dos(f.getDate())}/${dos(f.getMonth() + 1)}/${f.getFullYear()}` : ''; };
// "08:00 a 20:00", y si termina otro día "20:00 a 08:00 del sábado 26"
export const horario = (g) => {
  const a = aFecha(g.ingreso);
  const b = aFecha(g.salida);
  if (!a) return '';
  if (!b) return `Desde las ${horaDe(a)}`;
  return `${horaDe(a)} a ${horaDe(b)}${aDia(a) === aDia(b) ? '' : ` del ${DIAS[b.getDay()]} ${b.getDate()}`}`;
};

const redondear = (n) => Math.round((Number(n) || 0) * 100) / 100;
export const dinero = (n) => {
  const [entero, decimal] = Math.abs(redondear(n)).toFixed(2).split('.');
  return `${Number(n) < 0 ? '-' : ''}$${entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.')}${decimal === '00' ? '' : `,${decimal}`}`;
};
export const horasTexto = (h) => `${String(redondear(h)).replace('.', ',')} h`;

export const horasDe = (g) => {
  if (g.horas !== null && g.horas !== undefined) return Number(g.horas);
  const a = aFecha(g.ingreso);
  const b = aFecha(g.salida);
  return a && b && b > a ? redondear((b - a) / HORA) : 0;
};
// Lo que cobra: horas trabajadas más otra vez las que cayeron en feriado (x2).
export const importeDe = (g) => redondear((horasDe(g) + Number(g.horas_dobles || 0)) * Number(g.valor_hora || 0));

export const estadoGuardia = (g, ahora = new Date()) => {
  if (g.estado === 'inconclusa' || g.estado === 'finalizada') return g.estado;
  const a = aFecha(g.ingreso);
  const b = aFecha(g.salida);
  if (a && a > ahora) return 'proxima';
  return !b || b > ahora ? 'activa' : 'finalizada';
};

// Semana de pago: de lunes a domingo.
export const semanaDe = (ahora = new Date()) => {
  const lunes = sumarDias(ahora, -((ahora.getDay() + 6) % 7));
  return { desde: aDia(lunes), hasta: aDia(sumarDias(lunes, 6)) };
};
export const resumenSemana = (guardias, ahora = new Date()) => {
  const { desde, hasta } = semanaDe(ahora);
  const hechas = guardias.filter((g) => {
    const dia = String(g.ingreso).slice(0, 10);
    return dia >= desde && dia <= hasta && estadoGuardia(g, ahora) === 'finalizada';
  });
  return { cantidad: hechas.length, horas: redondear(hechas.reduce((t, g) => t + horasDe(g), 0)), importe: redondear(hechas.reduce((t, g) => t + importeDe(g), 0)) };
};

// ---------- fichaje ----------
const ANTES = 3 * HORA;      // se puede marcar la llegada desde 3 horas antes
const DESPUES = 12 * HORA;   // y la salida hasta 12 horas después de lo previsto (el relevo se puede atrasar)

// Qué botón corresponde en esta guardia: 'entrada' | 'salida' | null. "fichajes" son los guardados en el celular.
// El servidor puede mandar entrada_real y salida_real: así, si reinstala a mitad de la guardia, no tiene que marcar de nuevo.
export function queFichar(g, fichajes, ahora = new Date()) {
  if (!g || g.estado === 'inconclusa') return null;
  const hecho = (tipo) => g[`${tipo}_real`] || fichajes.some((f) => f.id_guardia === g.id && f.tipo === tipo && f.estado !== 'rechazado');
  const ingreso = aFecha(g.ingreso);
  const salida = aFecha(g.salida) || new Date(ingreso.getTime() + 24 * HORA);
  if (hecho('salida')) return null;
  if (hecho('entrada')) return ahora - salida <= DESPUES ? 'salida' : null;
  return ingreso - ahora <= ANTES && ahora < salida ? 'entrada' : null;
}

// La guardia que va destacada en el Inicio: primero la que ya empezó a fichar, después la más cercana.
export function guardiaDelMomento(guardias, fichajes, ahora = new Date()) {
  const posibles = guardias.map((g) => ({ g, accion: queFichar(g, fichajes, ahora) })).filter((x) => x.accion)
    .sort((a, b) => String(a.g.ingreso).localeCompare(String(b.g.ingreso)));
  const elegida = posibles.find((x) => x.accion === 'salida') || posibles[0];
  return elegida ? { guardia: elegida.g, accion: elegida.accion } : null;
}
