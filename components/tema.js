// explicación del archivo: colores y tamaño de letra de toda la app.
// Hay dos modos (claro y oscuro) y cuatro tamaños de letra. Se eligen en Configuración y quedan
// guardados en el celular; al cambiarlos la app se vuelve a abrir sola para aplicarlos en todas las pantallas.
import { Platform } from 'react-native';

// Modo claro: celestes y azules pálidos (misma onda que la app de las directoras).
const CLARO = {
  encabezado: '#2B5777',   // barra superior
  fondo: '#BFD7E8',        // fondo de las pantallas (celeste pálido)
  tarjeta: '#DFECF5',      // tarjetas y formularios (celeste muy suave)
  oscuro: '#2B5777',       // botones principales, líneas y chips
  acento: '#234F73',       // letras azules sobre tarjetas o casillas
  texto: '#152635',        // letra común
  blanco: '#FFFFFF',       // casillas para escribir y recuadros
  sobreOscuro: '#FFFFFF',  // letra sobre los botones y la barra superior
  rojo: '#C0392B',
  azul: '#2F63C4',
  gris: '#51616E',
  borde: '#2B5777',
  linea: '#8FB3CC',        // separadores de listas
  aviso: '#FFF4C2',
  rojoSuave: '#F6D5D1',
  placeholder: '#6B7A86',  // texto de ayuda dentro de una casilla vacía
  soloLectura: '#EDF3F7',
  estadoActiva: '#1F6FA8'
};

// Modo oscuro: fondo casi negro azulado y letra clara.
const OSCURO = {
  encabezado: '#152430',
  fondo: '#0F1A22',
  tarjeta: '#1B2A36',
  oscuro: '#36668A',
  acento: '#9CC8E6',
  texto: '#E2EBF2',
  blanco: '#263746',
  sobreOscuro: '#F2F7FA',
  rojo: '#C9544A',
  azul: '#4A78C9',
  gris: '#A3B2BE',
  borde: '#36668A',
  linea: '#375064',
  aviso: '#3B3519',
  rojoSuave: '#4A2622',
  placeholder: '#8A99A5',
  soloLectura: '#2A3A47',
  estadoActiva: '#86BFE6'
};

// Tamaños de letra: el número multiplica todos los tamaños de la app.
export const TAMANIOS = [
  { valor: 'normal', texto: 'Normal', escala: 1 },
  { valor: 'grande', texto: 'Grande (recomendado)', escala: 1.2 },
  { valor: 'muy-grande', texto: 'Muy grande', escala: 1.4 },
  { valor: 'enorme', texto: 'Enorme', escala: 1.6 }
];
export const MODOS = [
  { valor: 'claro', texto: 'Claro (fondo celeste)' },
  { valor: 'oscuro', texto: 'Oscuro (fondo negro, cansa menos de noche)' }
];
export const AYUDAS = [{ valor: 'si', texto: 'Mostrar' }, { valor: 'no', texto: 'Ocultar' }];
const POR_DEFECTO = { tamanio: 'grande', modo: 'claro', ayudas: 'si' };
const CLAVE = 'cuidadoras.vista';

// Guardado en el celular (en la web, en el navegador). Se lee al abrir la app, antes de dibujar nada.
function almacen() {
  try {
    if (Platform.OS === 'web') return typeof localStorage === 'undefined' ? null : localStorage;
    // eslint-disable-next-line global-require
    const Storage = require('expo-sqlite/kv-store').default;
    return { getItem: (c) => Storage.getItemSync(c), setItem: (c, v) => Storage.setItemSync(c, v) };
  } catch {
    return null;
  }
}

function leerPreferencias() {
  try {
    const guardado = almacen()?.getItem(CLAVE);
    const p = guardado ? JSON.parse(guardado) : {};
    return {
      tamanio: TAMANIOS.some((t) => t.valor === p.tamanio) ? p.tamanio : POR_DEFECTO.tamanio,
      modo: MODOS.some((m) => m.valor === p.modo) ? p.modo : POR_DEFECTO.modo,
      ayudas: p.ayudas === 'no' ? 'no' : 'si'
    };
  } catch {
    return { ...POR_DEFECTO };
  }
}

export const preferencias = leerPreferencias();
export const escala = TAMANIOS.find((t) => t.valor === preferencias.tamanio).escala;
export const modoOscuro = preferencias.modo === 'oscuro';
export const colores = modoOscuro ? OSCURO : CLARO;

// letra(15) = tamaño de letra 15 agrandado según lo elegido. Los títulos grandes crecen un poco menos,
// para que entren en la pantalla.
export function letra(n, s = escala) {
  return Math.round(n * (n >= 20 ? 1 + (s - 1) * 0.6 : s));
}

// espacio(10) = separación entre cosas, que crece un poco con la letra para que nada quede pegado.
export function espacio(n, s = escala) {
  return Math.round(n * (1 + (s - 1) * 0.6));
}

// Guarda la elección y vuelve a abrir la app para que se vea en todas las pantallas.
export async function guardarPreferencias(cambios) {
  const nuevas = { ...preferencias, ...cambios };
  try { almacen()?.setItem(CLAVE, JSON.stringify(nuevas)); } catch { /* si no se puede guardar, queda como estaba */ }
  if (Platform.OS === 'web') {
    window.location.reload();
    return;
  }
  try {
    // eslint-disable-next-line global-require
    const Updates = require('expo-updates');
    await Updates.reloadAsync();
  } catch {
    try {
      // eslint-disable-next-line global-require
      require('react-native').DevSettings.reload();
    } catch { /* se aplica la próxima vez que se abra la app */ }
  }
}

export const fuenteTitulo = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });

// Colores de cada estado de guardia, igual que en el diseño.
export const estilosEstado = {
  activa: { fondo: colores.blanco, texto: colores.estadoActiva, etiqueta: 'Activa' },
  finalizada: { fondo: colores.oscuro, texto: colores.sobreOscuro, etiqueta: 'Finalizada' },
  inconclusa: { fondo: colores.blanco, texto: colores.rojo, etiqueta: 'Inconclusa' },
  disponible: { fondo: colores.blanco, texto: colores.texto, etiqueta: 'Disponible' }
};
